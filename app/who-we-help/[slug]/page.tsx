import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, CtaBand, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { Icon } from "@/components/visuals";
import { audiences, getAudience } from "@/lib/content";
import { getService, type Service } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return audiences.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = getAudience(slug);
  if (!a) return {};
  return { title: a.name, description: a.summary, alternates: { canonical: `/who-we-help/${a.slug}` } };
}

export default async function AudiencePage({ params }: Props) {
  const { slug } = await params;
  const a = getAudience(slug);
  if (!a) notFound();
  const svc = a.services.map(getService).filter((s): s is Service => Boolean(s));
  return (
    <>
      <PageHero art="people" eyebrow="Who we help" title={a.name} text={a.intro}>
        <div className="mt-8"><ButtonLink href="/contact">Start your client profile</ButtonLink></div>
      </PageHero>
      <section className="py-16">
        <div className="wrap">
          <SectionHead title="What we hear most often" />
          <ul className="grid gap-4 sm:grid-cols-2">
            {a.challenges.map((c) => (
              <li key={c} className="card flex items-start gap-3 text-sm">
                <span aria-hidden="true" className="mt-0.5 text-saffron-ink"><Icon name="check" className="h-5 w-5" /></span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="border-t border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead title="Services that fit" />
          <div className="grid gap-4 sm:grid-cols-2">
            {svc.map((s) => <ServiceCard key={s.slug} s={s} />)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
