import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import Link from "next/link";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";
import { IconTile } from "@/components/visuals";
import { resourceGuides } from "@/lib/content";

export const metadata: Metadata = {
  title: seoTitles.resources,
  description: "Guides, checklists and webinars for Indians in the US on careers, money, property in India and status.",
  alternates: { canonical: "/resources" },
};

export default function Resources() {
  return (
    <>
      <PageHero art="resources" eyebrow="Resources" title="Guides, checklists and webinars" text="Free resources for the decisions NRIs face most often. New guides are on the way." />
      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="The library" title="Guides worth keeping" text="Practical checklists and guides for the decisions that span two countries." />
          <div className="grid gap-5 sm:grid-cols-2">
            {resourceGuides.map((r, i) => (
              <article id={`resource-${r.slug}`} key={r.slug} className="glass-card scroll-mt-24">
                <div className="flex items-start justify-between gap-4">
                  <IconTile name="document" tone="saffron" />
                  <span className="chip-dark">In preparation</span>
                </div>
                <p aria-hidden="true" className="number-display-light mt-8 text-lg">Guide {String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 font-display text-3xl font-medium leading-[1.1] text-white sm:text-4xl">{r.title}</h2>
                <p className="mt-4 text-[1.02rem] leading-8 text-mist">{r.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-12 text-[1.02rem] text-mist">
            Want these when they launch?{" "}
            <Link href="/contact" className="font-bold text-saffron-soft underline-offset-4 hover:underline">Leave your details</Link>{" "}
            and we will send them.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
