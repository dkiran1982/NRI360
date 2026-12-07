"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getProfileApproach, serviceGroups, statuses, type ProfileApproach } from "@/lib/intake";

type Errors = Record<string, string>;

const field = "form-select w-full rounded-lg border border-white/20 bg-navy-deep px-3 py-2.5 text-sm text-white placeholder:text-white/40";
const labelCls = "grid gap-1.5 text-sm font-semibold text-mist";

type DropdownOption = { value: string; label: string };

function Dropdown({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: DropdownOption[];
  defaultValue: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const selected = options.find((option) => option.value === value) ?? options[0];

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`${field} flex items-center justify-between text-left`}
      >
        <span>{selected?.label ?? ""}</span>
        <span aria-hidden="true" className="ml-3 text-saffron-soft">⌄</span>
      </button>
      {open && (
        <div role="listbox" className="absolute left-0 top-full z-40 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-saffron/40 bg-navy-deep p-1 shadow-2xl">
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={value === option.value}
              key={option.value}
              onClick={() => {
                setValue(option.value);
                setOpen(false);
              }}
              className={`block w-full rounded-md px-3 py-2 text-left text-sm ${
                value === option.value
                  ? "bg-saffron text-navy"
                  : "text-white hover:bg-saffron/20 hover:text-saffron-soft"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function IntakeForm({ preselect = [], plan = "" }: { preselect?: string[]; plan?: string }) {
  const [picked, setPicked] = useState<string[]>(preselect);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [approach, setApproach] = useState<ProfileApproach | null>(null);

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
    const nextApproach = getProfileApproach({
      services: picked,
      status: statuses.find((status) => status === f.get("status")) ?? "Other",
      urgency: String(f.get("urgency") || ""),
      admLevel: String(f.get("admLevel") || ""),
      admIntake: String(f.get("admIntake") || ""),
      admField: String(f.get("admField") || ""),
      propCity: String(f.get("propCity") || ""),
      propType: String(f.get("propType") || ""),
      eb1aField: String(f.get("eb1aField") || ""),
    });
    setState("sending");
    setErrors({});
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (res.ok && json.ok) {
        setApproach(nextApproach);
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
    return (
      <section aria-labelledby="profile-approach-title" className="rounded-2xl border border-saffron/40 bg-navy-deep/90 p-6 text-white shadow-xl">
        <p role="status" className="text-sm font-semibold text-saffron-soft">{msg}</p>
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Based on your profile</p>
          <h2 id="profile-approach-title" className="mt-2 text-2xl font-bold">Suggested coordination approach</h2>
          <p className="mt-2 text-sm text-mist">These are practical starting points for the services you selected.</p>
        </div>
        <ol className="mt-5 grid gap-3">
          {approach?.steps.map((step, index) => (
            <li key={step.service} className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-saffron text-sm font-bold text-navy">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-white">{step.service}</h3>
                <p className="mt-1 text-sm leading-6 text-mist">{step.action}</p>
              </div>
            </li>
          ))}
        </ol>
        {approach && (
          <div className="mt-4 rounded-xl border border-white/10 p-4">
            <h3 className="font-semibold text-white">Timing and context</h3>
            <p className="mt-2 text-sm leading-6 text-mist">{approach.timing}</p>
            <p className="mt-2 text-sm leading-6 text-mist">{approach.context}</p>
            {approach.focus.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-mist">
                {approach.focus.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>
        )}
        <p className="mt-4 text-xs leading-5 text-mist">
          These suggestions are general coordination guidance, not legal, investment, or tax advice. They do not assess eligibility or guarantee an outcome; qualified professionals provide advice in their respective areas.
        </p>
      </section>
    );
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
            <Dropdown
              name="contactPref"
              defaultValue="WhatsApp"
              options={[
                { value: "WhatsApp", label: "WhatsApp" },
                { value: "Phone call", label: "Phone call" },
                { value: "Email", label: "Email" },
              ]}
            />
          </label>
          <label className={labelCls}>City and state<input name="city" autoComplete="address-level2" placeholder="Dallas, TX" className={field} /></label>
          <label className={labelCls}>Current status
            <Dropdown
              name="status"
              defaultValue="Other"
              options={statuses.map((status) => ({ value: status, label: status }))}
            />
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
          <label className={labelCls}>Highest degree
            <Dropdown
              name="eb1aDegree"
              defaultValue="PhD"
              options={[
                { value: "PhD", label: "PhD" },
                { value: "Master's", label: "Master's" },
                { value: "Bachelor's", label: "Bachelor's" },
                { value: "Other", label: "Other" },
              ]}
            />
          </label>
        </fieldset>
      )}
      {more.has("admissions") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Admissions details</legend>
          <label className={labelCls}>Program level
            <Dropdown
              name="admLevel"
              defaultValue="Undergraduate"
              options={[
                { value: "Undergraduate", label: "Undergraduate" },
                { value: "Master's", label: "Master's" },
                { value: "PhD", label: "PhD" },
              ]}
            />
          </label>
          <label className={labelCls}>Target intake
            <Dropdown
              name="admIntake"
              defaultValue="Fall 2027"
              options={[
                { value: "Fall 2027", label: "Fall 2027" },
                { value: "Spring 2028", label: "Spring 2028" },
                { value: "Fall 2028", label: "Fall 2028" },
                { value: "Not sure yet", label: "Not sure yet" },
              ]}
            />
          </label>
          <label className={`${labelCls} sm:col-span-2`}>Field of study<input name="admField" placeholder="e.g. Computer science" className={field} /></label>
        </fieldset>
      )}
      {more.has("property") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Property details</legend>
          <label className={labelCls}>Property city in India<input name="propCity" placeholder="e.g. Hyderabad" className={field} /></label>
          <label className={labelCls}>Property type
            <Dropdown
              name="propType"
              defaultValue="Flat / apartment"
              options={[
                { value: "Flat / apartment", label: "Flat / apartment" },
                { value: "Independent house", label: "Independent house" },
                { value: "Villa", label: "Villa" },
                { value: "Open plot", label: "Open plot" },
                { value: "Commercial", label: "Commercial" },
              ]}
            />
          </label>
        </fieldset>
      )}

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">3. Timing and notes</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>How soon do you need help?
            <Dropdown
              name="urgency"
              defaultValue="Urgent: deadline within 2 weeks"
              options={[
                { value: "Urgent: deadline within 2 weeks", label: "Urgent: deadline within 2 weeks" },
                { value: "Within 1 to 3 months", label: "Within 1 to 3 months" },
                { value: "Within 3 to 6 months", label: "Within 3 to 6 months" },
                { value: "Just exploring", label: "Just exploring" },
              ]}
            />
          </label>
          <label className={labelCls}>How did you hear about us?
            <Dropdown
              name="source"
              defaultValue="WhatsApp group"
              options={[
                { value: "WhatsApp group", label: "WhatsApp group" },
                { value: "LinkedIn", label: "LinkedIn" },
                { value: "Instagram or YouTube", label: "Instagram or YouTube" },
                { value: "Friend or family", label: "Friend or family" },
                { value: "Community event", label: "Community event" },
                { value: "Google search", label: "Google search" },
                { value: "Other", label: "Other" },
              ]}
            />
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
