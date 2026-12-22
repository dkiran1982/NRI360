// Client-side checks for document uploads. The API enforces the same rules; these just give instant feedback.
export const MAX_BYTES = 10 * 1024 * 1024;
export const ALLOWED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".docx", ".doc", ".pptx", ".ppt", ".txt"];
export const ACCEPT = ALLOWED_EXTENSIONS.join(",");

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns a problem description, or "" when the file looks acceptable. */
export function validateFile(file: { name: string; size: number }): string {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  if (!ALLOWED_EXTENSIONS.includes(ext)) return "This file type is not allowed. Use a PDF, photo, Word, PowerPoint or text file.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > MAX_BYTES) return "The file is too large. The limit is 10 MB.";
  return "";
}
