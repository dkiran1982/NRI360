/**
 * The visitor's address as added by OUR reverse proxy (Apache/Caddy): the rightmost X-Forwarded-For entry.
 * Never use the leftmost entry: visitors can send their own X-Forwarded-For and would bypass rate limits.
 */
export function clientIpFrom(headers: Headers): string | null {
  const parts = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts[parts.length - 1] : null;
}
