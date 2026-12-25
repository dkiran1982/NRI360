import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import { CtaBand, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { allPillars, pillars, servicesByPillar, type Pillar } from "@/lib/services";

export const metadata: Metadata = {
  title: seoTitles.services,
  description: "Explore NRI360's five practice areas: career growth, education and admissions, wealth and property services, immigration coordination, and PR services.",
  alternates: { canonical: "/services" },
};

const order: Pillar[] = allPillars;

export default function ServicesPage() {
  return (
    <>
      <PageHero art="hub" eyebrow="Services" title="Five practice areas, one coordinated plan" text="Explore career growth, education, wealth and property services, immigration coordination, and PR services. Choose what you need now and combine services when it helps." />
      {order.map((p, i) => {
        const dark = i % 2 === 1;
        return (
          <section key={p} id={`pillar-${p}`} aria-labelledby={`pillar-${p}-title`} className={dark ? "dark-band py-24 sm:py-32" : "light-backdrop py-24 sm:py-32"}>
            <div className="wrap">
              <div className="mb-14 flex flex-wrap items-end justify-between gap-6 sm:mb-20">
                <div className="max-w-3xl">
                  <p className={`flex items-center gap-3 ${dark ? "eyebrow-light" : "eyebrow"}`}>
                    <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
                    Practice area {String(i + 1).padStart(2, "0")} · {pillars[p].label}
                  </p>
                  <h2 id={`pillar-${p}-title`} className={`mt-6 text-[2.6rem] leading-[1.04] sm:text-6xl ${dark ? "text-white" : "text-navy-deep"}`}>{pillars[p].title}</h2>
                  <p className={`mt-6 max-w-2xl text-lg leading-8 ${dark ? "text-mist" : "text-muted"}`}>{pillars[p].text}</p>
                </div>
                <a href={pillars[p].href} className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${dark ? "border-white/30 bg-white/[0.05] text-white hover:border-white/55" : "border-navy/20 bg-panel text-navy hover:border-saffron/60"}`}>
                  Explore {pillars[p].label} <span aria-hidden="true">→</span>
                </a>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {servicesByPillar(p).map((s) => <ServiceCard key={s.slug} s={s} />)}
              </div>
            </div>
          </section>
        );
      })}
      <CtaBand />
    </>
  );
}
