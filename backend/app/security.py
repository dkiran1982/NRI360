import hashlib
import hmac
import time
from collections import defaultdict, deque

from fastapi import Header, HTTPException, Request, status

from .config import get_settings


def client_ip(request: Request) -> str:
    # The Next.js server forwards the visitor IP in X-Client-IP; fall back to the socket address.
    fwd = request.headers.get("x-client-ip") or request.headers.get("x-forwarded-for", "")
    ip = fwd.split(",")[0].strip()
    return ip or (request.client.host if request.client else "unknown")


def hash_ip(ip: str) -> str:
    salt = get_settings().ip_hash_salt.encode()
    return hmac.new(salt, ip.encode(), hashlib.sha256).hexdigest()


async def require_internal_token(x_internal_token: str = Header(default="")) -> None:
    expected = get_settings().internal_token
    if expected and not hmac.compare_digest(x_internal_token, expected):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unauthorized")


async def require_admin(x_api_key: str = Header(default="")) -> None:
    expected_keys = [key.strip() for key in get_settings().admin_api_key.split(",") if key.strip()]
    if not expected_keys:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found")
    if not any(hmac.compare_digest(x_api_key, key) for key in expected_keys):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unauthorized")


class RateLimiter:
    """In-memory sliding window per key. Fine for one API container; use Redis when you scale out."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        s = get_settings()
        now = time.monotonic()
        q = self._hits[key]
        while q and now - q[0] > s.rate_limit_window_seconds:
            q.popleft()
        if len(q) >= s.rate_limit_per_window:
            return False
        q.append(now)
        return True

    def reset(self) -> None:
        self._hits.clear()


limiter = RateLimiter()
