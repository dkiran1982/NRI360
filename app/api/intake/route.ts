import { NextResponse } from "next/server";
import { intakeSchema, looksSensitive } from "@/lib/intake";

// When NRI360_API_URL is set (Docker / Linode), submissions are saved by the FastAPI backend.
// Otherwise they are forwarded to INTAKE_WEBHOOK_URL, or logged in development.
const API_URL = process.env.NRI360_API_URL;
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN || "";

const hits = new Map<string, { n: number; t: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Validate here too, so visitors get instant feedback and bad requests never reach the backend.
  const parsed = intakeSchema.safeParse(body);
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? "form"), i.message]));
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }
  const data = parsed.data;

  if (API_URL) {
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/v1/intake`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Internal-Token": INTERNAL_TOKEN, "X-Client-IP": ip },
        body: JSON.stringify(data),
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({ ok: false, error: "Unexpected response." }));
      return NextResponse.json(json, { status: res.status });
    } catch (err) {
      console.error("Intake API unreachable", err);
      return NextResponse.json({ ok: false, error: "We could not send your profile. Please try again or email us." }, { status: 502 });
    }
  }

  // ---- Fallback without the backend ----
  const now = Date.now();
  const h = hits.get(ip);
  if (h && now - h.t < WINDOW_MS && h.n >= LIMIT) {
    return NextResponse.json({ ok: false, error: "Too many submissions. Please try again later." }, { status: 429 });
  }
  hits.set(ip, h && now - h.t < WINDOW_MS ? { n: h.n + 1, t: h.t } : { n: 1, t: now });

  if (data.website) return NextResponse.json({ ok: true });

  const freeText = [data.message, data.city, data.eb1aField, data.admField, data.propCity].join(" ");
  if (looksSensitive(freeText)) {
    return NextResponse.json(
      { ok: false, errors: { message: "Please remove ID, card or account numbers. We will request documents securely if needed." } },
      { status: 422 },
    );
  }

  const { website: _hp, ...payload } = data;
  const record = { ...payload, submittedAt: new Date().toISOString() };
  const hook = process.env.INTAKE_WEBHOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } catch (err) {
      console.error("Intake webhook failed", err);
      return NextResponse.json({ ok: false, error: "We could not send your profile. Please try again or email us." }, { status: 502 });
    }
  } else {
    console.info("Intake received (no backend or webhook configured):", { services: record.services, status: record.status });
  }
  return NextResponse.json({ ok: true });
}
