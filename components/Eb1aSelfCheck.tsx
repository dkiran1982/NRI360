"use client";

import Link from "next/link";
import { useState } from "react";
import { eb1aCriteria, eb1aDisclaimer, readAssessment, relevanceLabels } from "@/lib/eb1a";

/** Tick the areas where you already have documented evidence; nothing is sent anywhere until you choose to contact us. */
export function Eb1aSelfCheck() {
  const [picked, setPicked] = useState<string[]>([]);
  const [major, setMajor] = useState(false);
  const result = readAssessment(picked, major);
  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
  const touched = picked.length > 0 || major;
  const href = `/contact?service=eb1a-profile-orchestration${picked.length ? `&ev=${picked.join(",")}` : ""}${major ? "&maj=1" : ""}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
      <fieldset>
        <legend className="sr-only">Areas where you have documented evidence</legend>
        <ul className="space-y-3">
          {eb1aCriteria.map((c) => {
            const on = picked.includes(c.key);
            return (
              <li key={c.key}>
                <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${on ? "border-saffron bg-saffron/10" : "border-line bg-white hover:border-navy/30"}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(c.key)} className="mt-1 h-4 w-4 shrink-0 accent-[#e07b2a]" />
                  <span className="space-y-1">
                    <b className="block text-sm">{c.title}</b>
                    <span className="block text-sm text-muted">{c.prompt}</span>
                    <span className="chip">{relevanceLabels[c.relevance]}</span>
                  </span>
                </label>
              </li>
            );
          })}
          <li>
            <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${major ? "border-saffron bg-saffron/10" : "border-line bg-white hover:border-navy/30"}`}>
              <input type="checkbox" checked={major} onChange={() => setMajor((m) => !m)} className="mt-1 h-4 w-4 shrink-0 accent-[#e07b2a]" />
              <span className="space-y-1">
                <b className="block text-sm">A major, internationally recognized award</b>
                <span className="block text-sm text-muted">I have received a one-time award of that kind, such as a top international prize</span>
              </span>
            </label>
          </li>
        </ul>
      </fieldset>

      <aside aria-live="polite" className="card h-fit space-y-4 lg:sticky lg:top-24">
        <p className="eyebrow">Your reading</p>
        <h3 className="text-xl font-semibold">{touched ? result.heading : "Tick what applies"}</h3>
        <p className="text-sm text-muted">
          {touched ? result.text : "Choose the areas where you already have documents to show for it. Nothing you tick leaves this page unless you choose to contact us."}
        </p>
        {touched && result.buildNext.length > 0 && (
          <div className="space-y-2 border-t border-line pt-4">
            <p className="text-sm font-semibold">Areas often worth building next</p>
            <ul className="space-y-1 text-sm text-muted">
              {result.buildNext.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        )}
        <Link
          href={href}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-saffron px-5 py-3 text-sm font-bold text-navy-deep shadow-sm shadow-black/10 transition-colors hover:bg-saffron-soft"
        >
          {touched ? "Talk through this with us" : "Start a planning conversation"}
        </Link>
        <p className="text-xs leading-5 text-muted">{eb1aDisclaimer}</p>
      </aside>
    </div>
  );
}
