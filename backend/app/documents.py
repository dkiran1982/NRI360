"""Storage and validation for client documents.

Files are checked (type, size, signature), encrypted with Fernet (AES-128-CBC + HMAC) and written under random names
in a private directory. They are only ever served through authenticated endpoints, as downloads, never rendered inline.
"""
import base64
import hashlib
import io
import os
import re
import uuid
import zipfile
from pathlib import Path

from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from fastapi import HTTPException

from .config import get_settings

MAX_BYTES = 10 * 1024 * 1024
MAX_FILES_PER_SERVICE = 20
MAX_UPLOADS_PER_10_MIN = 15

# extension -> content type served back. The file's own leading bytes must match (see signature_ok).
ALLOWED = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".heic": "image/heic",
    ".heif": "image/heif",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".doc": "application/msword",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".ppt": "application/vnd.ms-powerpoint",
    ".txt": "text/plain",
}
ALLOWED_LABEL = "PDF, photo (JPG, PNG, WebP, HEIC), Word, PowerPoint or text file"
OLE_MAGIC = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"  # legacy .doc / .ppt container
MAX_UNZIPPED = 100 * 1024 * 1024  # guards against zip bombs in .docx / .pptx


def _office_zip_ok(data: bytes, marker: str) -> bool:
    """A real .docx/.pptx is a zip whose parts include word/document.xml or ppt/presentation.xml."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            infos = z.infolist()
            if len(infos) > 5000 or sum(i.file_size for i in infos) > MAX_UNZIPPED:
                return False
            return marker in {i.filename for i in infos}
    except (zipfile.BadZipFile, RuntimeError, OSError):
        return False


def _plain_text_ok(data: bytes) -> bool:
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):  # UTF-16 byte order mark
        return True
    if b"\x00" in data:
        return False
    try:
        data.decode("utf-8")
        return True
    except UnicodeDecodeError:
        try:
            data.decode("cp1252")
            return True
        except UnicodeDecodeError:
            return False


def signature_ok(ext: str, data: bytes) -> bool:
    if ext == ".pdf":
        return data.startswith(b"%PDF-")
    if ext in (".jpg", ".jpeg"):
        return data.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if ext == ".webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    if ext in (".heic", ".heif"):  # ISO base media file: size, "ftyp", then a HEIF brand
        return data[4:8] == b"ftyp" and data[8:12] in (b"heic", b"heix", b"hevc", b"hevx", b"heim", b"heis", b"mif1", b"msf1")
    if ext == ".docx":
        return _office_zip_ok(data, "word/document.xml")
    if ext == ".pptx":
        return _office_zip_ok(data, "ppt/presentation.xml")
    if ext in (".doc", ".ppt"):
        return data.startswith(OLE_MAGIC)
    if ext == ".txt":
        return _plain_text_ok(data)
    return False


def clean_filename(raw: str) -> str:
    name = os.path.basename(raw.replace("\\", "/")).strip()
    name = re.sub(r"[\x00-\x1f\x7f\"<>|:*?]", "", name)
    name = re.sub(r"\s+", " ", name).strip(". ")
    return name[:150]


def validate(filename: str, data: bytes) -> tuple[str, str]:
    """Return (clean name, content type) or raise a client-friendly HTTPException."""
    name = clean_filename(filename)
    ext = os.path.splitext(name)[1].lower()
    if not name or ext not in ALLOWED:
        raise HTTPException(415, f"This file type is not allowed. Upload a {ALLOWED_LABEL} file.")
    if not data:
        raise HTTPException(422, "The file is empty.")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, f"The file is too large. The limit is {MAX_BYTES // (1024 * 1024)} MB.")
    content_type = ALLOWED[ext]
    if not signature_ok(ext, data):
        raise HTTPException(415, "The file content does not match its type. Upload a real " + ALLOWED_LABEL + " file.")
    return name, content_type


def _fernet() -> Fernet:
    s = get_settings()
    secret = (s.document_encryption_key or s.client_auth_secret or "").encode()
    if len(secret) < 16:
        raise HTTPException(503, "Document storage is not configured yet.")
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=b"nri360-client-documents").derive(secret)
    return Fernet(base64.urlsafe_b64encode(key))


def _path(storage_name: str) -> Path:
    if not re.fullmatch(r"[0-9a-f]{32}", storage_name):
        raise HTTPException(404, "Document not found")
    return Path(get_settings().upload_dir) / storage_name[:2] / f"{storage_name}.bin"


def store(data: bytes) -> tuple[str, str]:
    """Encrypt and write the file. Returns (storage_name, sha256 of the original bytes)."""
    storage_name = uuid.uuid4().hex
    target = _path(storage_name)
    target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    tmp = target.with_suffix(".tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "wb") as fh:
        fh.write(_fernet().encrypt(data))
    os.replace(tmp, target)
    return storage_name, hashlib.sha256(data).hexdigest()


def load(storage_name: str) -> bytes:
    try:
        return _fernet().decrypt(_path(storage_name).read_bytes())
    except (FileNotFoundError, InvalidToken):
        raise HTTPException(404, "Document not found") from None


def remove(storage_name: str) -> None:
    try:
        _path(storage_name).unlink()
    except FileNotFoundError:
        pass
