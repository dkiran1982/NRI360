import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { intakeSchema, looksSensitive } from "@/lib/intake";
import { clientIpFrom } from "@/lib/client-ip";

// When NRI360_API_URL is set (Docker / Linode), submissions are saved by the FastAPI backend.
// Otherwise they are forwarded to INTAKE_WEBHOOK_URL, or logged in development.
const API_URL = process.env.NRI360_API_URL;
const INTERNAL_TOKEN = process.env.INTERNAL_TOKEN || "";

const hits = new Map<string, { n: number; t: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const LOCAL_STORE = path.join(process.cwd(), "backend", "nri360-local.json");

type LocalSubmission = {
  id: string;
  status: "new";
  submittedAt: string;
  profile: Record<string, unknown>;
};

type LocalStore = {
  clients: Record<string, Record<string, unknown>>;
  submissions: LocalSubmission[];
};

let writeQueue: Promise<void> = Promise.resolve();

async function readLocalStore(): Promise<LocalStore> {
  try {
    const raw = await readFile(LOCAL_STORE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return { clients: parsed.clients ?? {}, submissions: parsed.submissions ?? [] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { clients: {}, submissions: [] };
    }
    throw error;
  }
}

async function saveLocalSubmission(payload: Record<string, unknown>): Promise<string> {
  let submissionId = "";
  const run = writeQueue.then(async () => {
    const store = await readLocalStore();
    const email = String(payload.email).toLowerCase();
    const id = randomUUID();
    submissionId = id;
    const submittedAt = new Date().toISOString();

    store.clients[email] = {
      name: payload.name,
      email,
      phone: payload.phone,
      contactPref: payload.contactPref,
      city: payload.city,
      status: payload.status,
      updatedAt: submittedAt,
    };
    store.submissions.push({
      id,
      status: "new",
      submittedAt,
      profile: payload,
    });

    await mkdir(path.dirname(LOCAL_STORE), { recursive: true });
    const temporary = `${LOCAL_STORE}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(store, null, 2)}\n`, "utf8");
    await rename(temporary, LOCAL_STORE);
  });
  writeQueue = run.catch(() => undefined);
  await run;
  return submissionId;
}

export async function POST(req: Request) {
  const ip = clientIpFrom(req.headers) ?? "unknown";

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

  const freeText = [data.message, data.city, data.eb1aField, data.niwField, data.resArea, data.ivyFocus, data.admField, data.propCity].join(" ");
  if (looksSensitive(freeText)) {
    return NextResponse.json(
      { ok: false, errors: { message: "Please remove ID, card or account numbers. We will request documents securely if needed." } },
      { status: 422 },
    );
  }

  const { website: _hp, ...payload } = data;
  const record = { ...payload, submittedAt: new Date().toISOString() };

  let submissionId = "";
  try {
    submissionId = await saveLocalSubmission(record);
  } catch (err) {
    console.error("Could not persist local intake", err);
    return NextResponse.json({ ok: false, error: "We could not save your profile. Please try again." }, { status: 500 });
  }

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
    console.info("Intake saved locally:", { id: submissionId, services: record.services, status: record.status });
  }
  return NextResponse.json({ ok: true, id: submissionId });
}
