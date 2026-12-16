"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { responseError } from "@/lib/blog";
import type { Consultation } from "@/lib/consultations";
import { statuses as clientStatuses } from "@/lib/intake";

const detailsByService: Record<string, string[]> = {
  admissions: ["admLevel", "admIntake", "admField"],
  "eb1a-profile-orchestration": ["eb1aField", "eb1aDegree"],
  "niw-profile-building": ["niwField", "niwStage"],
  "research-academic-projects": ["resArea", "resLevel"],
  "ivy-league-pathway": ["ivyLevel", "ivyFocus"],
  "property-rental": ["propCity", "propType"],
  "property-buy": ["propCity", "propType"],
  "property-sell": ["propCity", "propType"],
  "property-maintenance": ["propCity", "propType"],
};

export function ConsultationEditor({
  consultation,
  onCancel,
  onSaved,
}: {
  consultation: Consultation;
  onCancel: () => void;
  onSaved: (consultation: Consultation) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const editableDetails = [...new Set(consultation.services.flatMap((item) => detailsByService[item.service] ?? []))];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    const payload = {
      profile: {
        name: values.get("name"),
        email: values.get("email"),
        phone: values.get("phone"),
        contact_pref: values.get("contact_pref"),
        city: values.get("city"),
        visa_status: values.get("visa_status"),
      },
      request: {
        urgency: values.get("urgency"),
        source: values.get("source"),
        plan: values.get("plan"),
        message: values.get("message"),
        details: Object.fromEntries(editableDetails.map((key) => [key, String(values.get(key) ?? "")])),
      },
    };
    try {
      const response = await fetch(`/api/blog/admin/consultations/${consultation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await responseError(response));
      onSaved(await response.json());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save consultation changes.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2";

  return (
    <form onSubmit={save} className="space-y-4 rounded-xl border border-line p-4">
      <h3 className="font-semibold">Edit client profile and request</h3>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">Name<input required minLength={2} maxLength={120} name="name" defaultValue={consultation.client.name} className={inputClass} /></label>
        <label className="text-sm font-medium">Email<input required type="email" maxLength={200} name="email" defaultValue={consultation.client.email} className={inputClass} /></label>
        <label className="text-sm font-medium">Phone<input required minLength={7} maxLength={40} name="phone" defaultValue={consultation.client.phone} className={inputClass} /></label>
        <label className="text-sm font-medium">Preferred contact
          <select name="contact_pref" defaultValue={consultation.client.contact_pref} className={inputClass}>
            <option>WhatsApp</option><option>Phone call</option><option>Email</option>
          </select>
        </label>
        <label className="text-sm font-medium">City and state<input maxLength={120} name="city" defaultValue={consultation.client.city} className={inputClass} /></label>
        <label className="text-sm font-medium">Current status
          <select name="visa_status" defaultValue={consultation.client.visa_status} className={inputClass}>
            {clientStatuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Timing<input maxLength={60} name="urgency" defaultValue={consultation.urgency} className={inputClass} /></label>
        <label className="text-sm font-medium">Referral source<input maxLength={60} name="source" defaultValue={consultation.source} className={inputClass} /></label>
        <label className="text-sm font-medium">Plan<input maxLength={40} name="plan" defaultValue={consultation.plan} className={inputClass} /></label>
        {editableDetails.map((key) => (
          <label key={key} className="text-sm font-medium">{key.replace(/([A-Z])/g, " $1")}
            <input maxLength={120} name={key} defaultValue={consultation.details[key] ?? ""} className={inputClass} />
          </label>
        ))}
      </div>
      <label className="block text-sm font-medium">Request notes
        <textarea maxLength={3000} rows={4} name="message" defaultValue={consultation.message} className={inputClass} />
      </label>
      <div className="flex flex-wrap gap-3">
        <button disabled={busy} className="rounded-full bg-saffron px-5 py-2.5 text-sm font-bold text-navy disabled:opacity-60">
          {busy ? "Saving…" : "Save changes"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold">Cancel</button>
      </div>
    </form>
  );
}
