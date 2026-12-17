import type { Metadata } from "next";
import { CtaBand, PageHero, ServiceCard } from "@/components/ui";
import { allPillars, pillars, servicesByPillar, type Pillar } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Explore NRI360's five verticals: career growth, education and admissions, wealth and property services, immigration coordination, and community media and publicity.",
  alternates: { canonical: "/services" },
};

const order: Pillar[] = allPillars;

export default function ServicesPage() {
  return (
    <>
      <PageHero art="hub" eyebrow="Services" title="Five verticals, one coordinated plan" text="Explore career growth, education, wealth and property services, immigration coordination, and community media and publicity. Choose what you need now and combine services when it helps." />
      <div className="wrap space-y-16 py-16">
        {order.map((p) => (
          <section key={p} aria-labelledby={`pillar-${p}`}>
            <a href={pillars[p].href} className="eyebrow hover:underline">{pillars[p].label}</a>
            <h2 id={`pillar-${p}`} className="mt-2 text-2xl font-semibold">{pillars[p].title}</h2>
            <p className="mt-2 max-w-2xl text-muted">{pillars[p].text}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {servicesByPillar(p).map((s) => <ServiceCard key={s.slug} s={s} />)}
            </div>
          </section>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
