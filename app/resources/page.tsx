import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, checklists and webinars for Indians in the US on careers, money, property in India and status.",
  alternates: { canonical: "/resources" },
};

const upcoming = [
  { title: "EB-1A evidence checklist", text: "A plain-language inventory of the ten criteria and the evidence that supports each." },
  { title: "NRI property rental checklist", text: "Tenants, agreements, rent collection and tax for property in India." },
  { title: "Returning to India: the timing guide", text: "RNOR, accounts and savings, with what to ask your CPA." },
  { title: "Layoff on H-1B: the career checklist", text: "Your job search plan during the grace period. Status questions go to your attorney." },
];

export default function Resources() {
  return (
    <>
      <PageHero eyebrow="Resources" title="Guides, checklists and webinars" text="Free resources for the decisions NRIs face most often. New guides are on the way." />
      <section className="py-16">
        <div className="wrap grid gap-4 sm:grid-cols-2">
          {upcoming.map((r) => (
            <article key={r.title} className="card space-y-2">
              <span className="chip">Coming soon</span>
              <h2 className="text-lg font-semibold">{r.title}</h2>
              <p className="text-sm text-muted">{r.text}</p>
            </article>
          ))}
        </div>
        <p className="wrap mt-8 text-sm text-muted">
          Want these when they launch? <Link href="/contact" className="font-semibold text-saffron-ink hover:underline">Leave your details</Link> and we will send them.
        </p>
      </section>
      <CtaBand />
    </>
  );
}
