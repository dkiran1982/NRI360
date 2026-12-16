import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/ui";
import { IconTile, audienceIcon } from "@/components/visuals";
import { audiences } from "@/lib/content";

export const metadata: Metadata = {
  title: "Who we help",
  description:
    "F-1 students, H-1B professionals, H-4 spouses, Green Card holders, U.S. citizens, families with property in India and NRIs returning to India.",
  alternates: { canonical: "/who-we-help" },
};

export default function WhoWeHelp() {
  return (
    <>
      <PageHero art="people" eyebrow="Who we help" title="Built around your stage of life" text="Every NRI journey has different pressure points. Start with the one that sounds like you." />
      <div className="wrap grid gap-4 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {audiences.map((a) => (
          <Link key={a.slug} href={`/who-we-help/${a.slug}`} className="card block transition hover:border-navy/40">
            <IconTile name={audienceIcon(a.slug)} size="sm" />
            <h2 className="mt-3 text-lg font-semibold">{a.name}</h2>
            <p className="mt-2 text-sm text-muted">{a.summary}</p>
            <p className="mt-4 text-sm font-semibold text-saffron-ink">See how we help →</p>
          </Link>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
