import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand, PageHero, ServiceCard } from "@/components/ui";
import { pillars, servicesByPillar, type Pillar } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };
const verticalSlugs = Object.keys(pillars) as Pillar[];

export function generateStaticParams() {
  return verticalSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!verticalSlugs.includes(slug as Pillar)) return {};

  const vertical = pillars[slug as Pillar];
  const canonical = `https://${vertical.host}/`;
  return {
    title: vertical.label,
    description: vertical.text,
    alternates: { canonical },
    openGraph: { title: `${vertical.label} | NRI360`, description: vertical.text, url: canonical },
  };
}

export default async function VerticalLandingPage({ params }: Props) {
  const { slug } = await params;
  if (!verticalSlugs.includes(slug as Pillar)) notFound();

  const vertical = pillars[slug as Pillar];
  const verticalServices = servicesByPillar(slug as Pillar);

  return (
    <>
      <PageHero eyebrow="NRI360 vertical" title={vertical.label} text={vertical.text}>
        <p className="mt-4 text-sm text-muted">A coordinated approach for your life across the US and India.</p>
      </PageHero>
      <section className="py-14">
        <div className="wrap">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow">Our services</p>
            <h2 className="mt-2 text-3xl font-semibold">{vertical.title}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {verticalServices.map((service) => <ServiceCard key={service.slug} s={service} />)}
          </div>
        </div>
      </section>
      <CtaBand title="Let’s plan your next step" />
    </>
  );
}
