import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { PillarJourney, StatusJourney, TwoCountryPlan } from "@/components/visuals";
import { pillars, servicesByPillar, verticals, type Pillar } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };
const verticalSlugs: Pillar[] = verticals;

export function generateStaticParams() {
  return verticalSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!verticalSlugs.includes(slug as Pillar)) return {};

  const vertical = pillars[slug as Pillar];
  const canonical = `${vertical.href}/`;
  return {
    title: vertical.label,
    description: vertical.text,
    alternates: { canonical },
    openGraph: { title: `${vertical.label} | NRI360`, description: vertical.text, url: canonical, images: ["/opengraph-image"] },
  };
}

export default async function VerticalLandingPage({ params }: Props) {
  const { slug } = await params;
  if (!verticalSlugs.includes(slug as Pillar)) notFound();

  const vertical = pillars[slug as Pillar];
  const verticalServices = servicesByPillar(slug as Pillar);

  return (
    <>
      <PageHero art={slug as Pillar} eyebrow="NRI360 vertical" title={vertical.label} text={vertical.text}>
        <p className="mt-5 text-sm font-medium text-mist">A coordinated approach for your life across the US and India.</p>
      </PageHero>
      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Our services" title={vertical.title} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {verticalServices.map((service) => <ServiceCard key={service.slug} s={service} />)}
          </div>
        </div>
      </section>
      {slug === "immigration" ? (
        <section className="dark-band py-24 sm:py-32">
          <div className="wrap">
            <SectionHead tone="dark" eyebrow="A common path" title="How immigration status often moves" />
            <StatusJourney />
          </div>
        </section>
      ) : slug === "wealth" ? (
        <section className="dark-band py-24 sm:py-32">
          <div className="wrap">
            <SectionHead tone="dark" eyebrow="Two countries" title="One plan across the US and India" />
            <TwoCountryPlan />
          </div>
        </section>
      ) : (
        <section className="dark-band py-24 sm:py-32">
          <div className="wrap">
            <SectionHead tone="dark" eyebrow="How it usually goes" title="A typical journey" />
            <PillarJourney pillar={slug as Pillar} />
          </div>
        </section>
      )}
      <CtaBand title="Let’s plan your next step" />
    </>
  );
}
