// Liveness/readiness probe for uptime monitors and the server watchdog.
// 200 only when the web app is up AND the API (and its database) answer; otherwise 503.
// Returns booleans only, so nothing internal is exposed.
export const dynamic = "force-dynamic";

const API_URL = process.env.NRI360_API_URL;

export async function GET() {
  let api: boolean | "not-configured" = "not-configured";
  if (API_URL) {
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
      api = res.ok;
    } catch {
      api = false;
    }
  }
  const ok = api !== false;
  return Response.json({ ok, web: true, api }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
