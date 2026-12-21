import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/ui";
import { IconTile } from "@/components/visuals";
import { resourceGuides } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, checklists and webinars for Indians in the US on careers, money, property in India and status.",
  alternates: { canonical: "/resources" },
};

export default function Resources() {
  return (
    <>
      <PageHero art="resources" eyebrow="Resources" title="Guides, checklists and webinars" text="Free resources for the decisions NRIs face most often. New guides are on the way." />
      <section className="py-16">
        <div className="wrap grid gap-4 sm:grid-cols-2">
          {resourceGuides.map((r) => (
            <article id={`resource-${r.slug}`} key={r.slug} className="card space-y-2 scroll-mt-24">
              <div className="flex items-center justify-between"><IconTile name="document" size="sm" /><span className="chip">{r.href ? "Available now" : "Coming soon"}</span></div>
              <h2 className="text-lg font-semibold">{r.title}</h2>
              <p className="text-sm text-muted">{r.text}</p>
              {r.href && <Link href={r.href} className="inline-block text-sm font-semibold text-saffron-ink hover:underline">Read the guide →</Link>}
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
