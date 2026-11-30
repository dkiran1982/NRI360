"use client";

import { useMemo, useState } from "react";
import { serviceGroups, statuses } from "@/lib/intake";

type Errors = Record<string, string>;

const field = "w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/40 [color-scheme:dark]";
const labelCls = "grid gap-1.5 text-sm font-semibold text-mist";

export function IntakeForm({ preselect = [], plan = "" }: { preselect?: string[]; plan?: string }) {
  const [picked, setPicked] = useState<string[]>(preselect);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  const more = useMemo(() => {
    const set = new Set<string>();
    serviceGroups.forEach((g) => g.options.forEach((o) => o.more && picked.includes(o.value) && set.add(o.more)));
    return set;
  }, [picked]);

  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries([...f.entries()].filter(([k]) => k !== "services")),
      services: picked,
      consentContact: f.get("consentContact") === "on",
      consentLegal: f.get("consentLegal") === "on",
    };
    setState("sending");
    setErrors({});
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (res.ok && json.ok) {
        setState("done");
        setMsg("Thank you. We received your profile and will reply within one business day.");
        return;
      }
      setErrors(json.errors || {});
      setState("error");
      setMsg(json.error || "Please fix the highlighted fields.");
    } catch {
      setState("error");
      setMsg("Something went wrong. Please try again or email us.");
    }
  }

  if (state === "done") {
    return <p role="status" className="rounded-2xl border border-saffron-soft bg-saffron/10 p-6 text-white">{msg}</p>;
  }

  const err = (k: string) => errors[k] && <span className="text-xs font-normal text-[#ffb3a3]">{errors[k]}</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 rounded-2xl border border-white/10 bg-white/5 p-6">
      <input type="hidden" name="plan" value={plan} />
      <div aria-hidden="true" className="hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">1. Your details</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>Full name *<input name="name" required autoComplete="name" className={field} aria-invalid={!!errors.name} />{err("name")}</label>
          <label className={labelCls}>Email *<input name="email" type="email" required autoComplete="email" className={field} aria-invalid={!!errors.email} />{err("email")}</label>
          <label className={labelCls}>Phone / WhatsApp *<input name="phone" type="tel" required autoComplete="tel" placeholder="+1 214 555 0100" className={field} aria-invalid={!!errors.phone} />{err("phone")}</label>
          <label className={labelCls}>Preferred contact
            <select name="contactPref" className={field}><option>WhatsApp</option><option>Phone call</option><option>Email</option></select>
          </label>
          <label className={labelCls}>City and state<input name="city" autoComplete="address-level2" placeholder="Dallas, TX" className={field} /></label>
          <label className={labelCls}>Current status
            <select name="status" className={field} defaultValue="Other">{statuses.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        </div>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">2. Services you are looking for *</legend>
        {err("services")}
        <div className="grid gap-3 sm:grid-cols-2">
          {serviceGroups.map((g) => (
            <div key={g.group} className="rounded-xl border border-white/10 p-4">
              <p className="mb-2 text-sm font-bold text-white">{g.group}</p>
              {g.options.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-start gap-2.5 py-1.5 text-sm text-white">
                  <input type="checkbox" name="services" value={o.value} checked={picked.includes(o.value)} onChange={() => toggle(o.value)} className="mt-0.5 h-4 w-4 accent-saffron" />
                  {o.label}
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>

      {more.has("eb1a") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">EB-1A details</legend>
          <label className={labelCls}>Your field<input name="eb1aField" placeholder="e.g. AI / machine learning" className={field} /></label>
          <label className={labelCls}>Highest degree<select name="eb1aDegree" className={field}><option>PhD</option><option>Master&apos;s</option><option>Bachelor&apos;s</option><option>Other</option></select></label>
        </fieldset>
      )}
      {more.has("admissions") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Admissions details</legend>
          <label className={labelCls}>Program level<select name="admLevel" className={field}><option>Undergraduate</option><option>Master&apos;s</option><option>PhD</option></select></label>
          <label className={labelCls}>Target intake<select name="admIntake" className={field}><option>Fall 2027</option><option>Spring 2028</option><option>Fall 2028</option><option>Not sure yet</option></select></label>
          <label className={`${labelCls} sm:col-span-2`}>Field of study<input name="admField" placeholder="e.g. Computer science" className={field} /></label>
        </fieldset>
      )}
      {more.has("property") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Property details</legend>
          <label className={labelCls}>Property city in India<input name="propCity" placeholder="e.g. Hyderabad" className={field} /></label>
          <label className={labelCls}>Property type<select name="propType" className={field}><option>Flat / apartment</option><option>Independent house</option><option>Villa</option><option>Open plot</option><option>Commercial</option></select></label>
        </fieldset>
      )}

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">3. Timing and notes</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>How soon do you need help?
            <select name="urgency" className={field}><option>Urgent: deadline within 2 weeks</option><option>Within 1 to 3 months</option><option>Within 3 to 6 months</option><option>Just exploring</option></select>
          </label>
          <label className={labelCls}>How did you hear about us?
            <select name="source" className={field}><option>WhatsApp group</option><option>LinkedIn</option><option>Instagram or YouTube</option><option>Friend or family</option><option>Community event</option><option>Google search</option><option>Other</option></select>
          </label>
        </div>
        <label className={labelCls}>Tell us about your situation
          <textarea name="message" rows={5} className={field} placeholder="For example: I'm on H-1B, my wife is on H-4, and we want to rent out our flat in Hyderabad." aria-invalid={!!errors.message} />
          {err("message")}
        </label>
        <p className="text-xs text-mist">Please do not include passport numbers, A-numbers, SSNs or bank details. We will request documents securely if needed.</p>
      </fieldset>

      <div className="grid gap-2">
        <label className="flex items-start gap-2.5 text-sm text-white"><input type="checkbox" name="consentContact" required className="mt-0.5 h-4 w-4 accent-saffron" />I agree to be contacted by NRI360 about my request. *</label>
        {err("consentContact")}
        <label className="flex items-start gap-2.5 text-sm text-white"><input type="checkbox" name="consentLegal" required className="mt-0.5 h-4 w-4 accent-saffron" />I understand NRI360 is not a law firm. Immigration legal advice comes from licensed partner attorneys. *</label>
        {err("consentLegal")}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === "sending"} className="rounded-full bg-saffron px-6 py-3 text-sm font-bold text-navy hover:brightness-105 disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Submit client profile"}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-[#ffb3a3]">{state === "error" ? msg : ""}</p>
      </div>
    </form>
  );
}
