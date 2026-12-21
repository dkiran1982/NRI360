"use client";

import { useMemo, useState } from "react";
import { site } from "@/lib/site";
import { getProfileApproach, serviceGroups, statuses, type ProfileApproach } from "@/lib/intake";

type Errors = Record<string, string>;

const field = "form-select w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink shadow-sm placeholder:text-muted/70";
const labelCls = "grid gap-1.5 text-sm font-semibold text-ink";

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
  return (
    <select name={name} defaultValue={defaultValue} className={field}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}

export function IntakeForm({ preselect = [], plan = "", initialMessage = "" }: { preselect?: string[]; plan?: string; initialMessage?: string }) {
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
      niwField: String(f.get("niwField") || ""),
      resArea: String(f.get("resArea") || ""),
      ivyFocus: String(f.get("ivyFocus") || ""),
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

  const waDigits = site.whatsapp.replace(/\D/g, "");
  const labelByValue = new Map(serviceGroups.flatMap((g) => g.options.map((o) => [o.value, o.label] as const)));
  const pickedLabels = picked.map((v) => labelByValue.get(v) || v);

  if (state === "done") {
    return (
      <section aria-labelledby="profile-approach-title" className="rounded-2xl border border-line bg-white p-6 text-ink shadow-lg">
        <p role="status" className="text-sm font-semibold text-saffron-ink">{msg}</p>
        <p className="mt-2 text-sm text-muted">We also emailed you a confirmation with the services you chose.</p>
        {waDigits && (
          <a
            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello NRI360, I just requested a consultation about: ${pickedLabels.join(", ")}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-navy-deep shadow-sm hover:brightness-95"
          >
            Message us on WhatsApp
          </a>
        )}
        <div className="mt-5">
          <p className="eyebrow">Based on your profile</p>
          <h2 id="profile-approach-title" className="mt-2 text-2xl font-bold">Suggested coordination approach</h2>
          <p className="mt-2 text-sm text-muted">These are practical starting points for the services you selected.</p>
        </div>
        <ol className="mt-5 grid gap-3">
          {approach?.steps.map((step, index) => (
            <li key={step.service} className="flex gap-3 rounded-xl border border-line bg-paper p-4">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-saffron text-sm font-bold text-navy-deep">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-ink">{step.service}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{step.action}</p>
              </div>
            </li>
          ))}
        </ol>
        {approach && (
          <div className="mt-4 rounded-xl border border-line p-4">
            <h3 className="font-semibold text-ink">Timing and context</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{approach.timing}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{approach.context}</p>
            {approach.focus.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {approach.focus.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>
        )}
        <p className="mt-4 text-xs leading-5 text-muted">
          These suggestions are general coordination guidance, not legal, investment, or tax advice. They do not assess eligibility or guarantee an outcome; qualified professionals provide advice in their respective areas.
        </p>
      </section>
    );
  }

  const err = (k: string) => errors[k] && <span className="text-xs font-normal text-red-700">{errors[k]}</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 rounded-2xl border border-line bg-white p-6 shadow-lg sm:p-8">
      <input type="hidden" name="plan" value={plan} />
      <div aria-hidden="true" className="hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">1. Your details</legend>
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
        <legend className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">2. Services you are looking for *</legend>
        {err("services")}
        <div className="grid gap-3 sm:grid-cols-2">
          {serviceGroups.map((g) => (
            <div key={g.group} className="rounded-xl border border-line bg-paper p-4">
              <p className="mb-2 text-sm font-bold text-ink">{g.group}</p>
              {g.options.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-start gap-2.5 py-1.5 text-sm text-ink">
                  <input type="checkbox" name="services" value={o.value} checked={picked.includes(o.value)} onChange={() => toggle(o.value)} className="mt-0.5 h-4 w-4 accent-navy" />
                  {o.label}
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>

      {more.has("eb1a") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">EB-1A details</legend>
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
      {more.has("ivy") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">Ivy pathway details</legend>
          <label className={labelCls}>Target schools and interests<input name="ivyFocus" maxLength={120} placeholder="e.g. Cornell, Penn; computer science" className={field} /></label>
          <label className={labelCls}>Current level
            <Dropdown
              name="ivyLevel"
              defaultValue="Grade 11"
              options={[
                { value: "Grade 8-9", label: "Grade 8-9" },
                { value: "Grade 10", label: "Grade 10" },
                { value: "Grade 11", label: "Grade 11" },
                { value: "Grade 12", label: "Grade 12" },
                { value: "Transfer student", label: "Transfer student" },
                { value: "Graduate applicant", label: "Graduate applicant" },
              ]}
            />
          </label>
        </fieldset>
      )}
      {more.has("research") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">Research project details</legend>
          <label className={labelCls}>Area of interest<input name="resArea" maxLength={120} placeholder="e.g. machine learning for climate data" className={field} /></label>
          <label className={labelCls}>Your current level
            <Dropdown
              name="resLevel"
              defaultValue="Undergraduate"
              options={[
                { value: "High school", label: "High school" },
                { value: "Undergraduate", label: "Undergraduate" },
                { value: "Master's", label: "Master's" },
                { value: "PhD", label: "PhD" },
                { value: "Working professional", label: "Working professional" },
              ]}
            />
          </label>
        </fieldset>
      )}
      {more.has("niw") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">NIW details</legend>
          <label className={labelCls}>Your field and proposed endeavor<input name="niwField" maxLength={120} placeholder="e.g. cybersecurity for healthcare systems" className={field} /></label>
          <label className={labelCls}>Where are you now?
            <Dropdown
              name="niwStage"
              defaultValue="Just exploring"
              options={[
                { value: "Just exploring", label: "Just exploring" },
                { value: "Building my profile", label: "Building my profile" },
                { value: "Working with an attorney", label: "Working with an attorney" },
                { value: "Petition already filed", label: "Petition already filed" },
              ]}
            />
          </label>
        </fieldset>
      )}
      {more.has("admissions") && (
        <fieldset className="grid gap-4 rounded-xl border border-dashed border-saffron/50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">Admissions details</legend>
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
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">Property details</legend>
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
        <legend className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">3. Timing and notes</legend>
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
          <textarea name="message" rows={5} defaultValue={initialMessage} className={field} placeholder="For example: I'm on H-1B, my wife is on H-4, and we want to rent out our flat in Hyderabad." aria-invalid={!!errors.message} />
          {err("message")}
        </label>
        <p className="text-xs leading-5 text-muted">Please do not include passport numbers, A-numbers, SSNs or bank details. We will request documents securely if needed.</p>
      </fieldset>

      <div className="grid gap-2">
        <label className="flex items-start gap-2.5 text-sm text-ink"><input type="checkbox" name="consentContact" required className="mt-0.5 h-4 w-4 accent-navy" />I agree to be contacted by NRI360 about my request. *</label>
        {err("consentContact")}
        <label className="flex items-start gap-2.5 text-sm text-ink"><input type="checkbox" name="consentLegal" required className="mt-0.5 h-4 w-4 accent-navy" />I understand NRI360 is not a law firm. Immigration legal advice comes from licensed partner attorneys. *</label>
        {err("consentLegal")}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === "sending"} className="rounded-xl bg-saffron px-6 py-3 text-sm font-bold text-navy-deep transition-colors hover:bg-saffron-soft disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Submit client profile"}
        </button>
        <p role="status" aria-live="polite" className="text-sm text-red-700">{state === "error" ? msg : ""}</p>
      </div>
    </form>
  );
}
