import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/ui";
import { IconTile, audienceIcon } from "@/components/visuals";
import { audiences } from "@/lib/content";

export const metadata: Metadata = {
  title: seoTitles.whoWeHelp,
  description:
    "F-1 students, H-1B professionals, H-4 spouses, Green Card holders, U.S. citizens, families with property in India and NRIs returning to India.",
  alternates: { canonical: "/who-we-help" },
};

export default function WhoWeHelp() {
  return (
    <>
      <PageHero art="people" eyebrow="Who we help" title="Built around your stage of life" text="Every NRI journey has different pressure points. Start with the one that sounds like you." />
      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {audiences.map((a, i) => (
            <Link
              key={a.slug}
              href={`/who-we-help/${a.slug}`}
              className={`group relative block overflow-hidden ${i === 0 ? "glass-card glow-edge sm:col-span-2 lg:col-span-1 lg:row-span-2" : "bento-card"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <IconTile name={audienceIcon(a.slug)} size={i === 0 ? "lg" : "md"} tone={i === 0 ? "saffron" : "nav"} />
                <span aria-hidden="true" className={i === 0 ? "number-display-light text-lg" : "number-display text-lg"}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h2 className={`mt-7 font-display font-medium leading-[1.05] ${i === 0 ? "text-4xl text-white sm:text-5xl" : "text-[1.7rem] text-navy-deep"}`}>{a.name}</h2>
              <p className={`mt-4 leading-7 ${i === 0 ? "text-[1.05rem] text-mist" : "text-[0.98rem] text-muted"}`}>{a.summary}</p>
              <p className={`mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-bold ${i === 0 ? "text-saffron-soft" : "text-saffron-ink"}`}>
                See how we help
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </p>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
