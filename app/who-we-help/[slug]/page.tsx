import type { Metadata } from "next";
import { audienceTitles } from "@/lib/seo";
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
  return { title: audienceTitles[a.slug] ?? a.name, description: a.summary, alternates: { canonical: `/who-we-help/${a.slug}` } };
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
      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="The pressure points" title="What we hear most often" />
          <ul className="grid gap-5 sm:grid-cols-2">
            {a.challenges.map((c, i) => (
              <li key={c} className="glass-card flex items-start gap-5">
                <span aria-hidden="true" className="number-display-light shrink-0 text-xl">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[1.05rem] leading-8 text-white">{c}</span>
                <span aria-hidden="true" className="ml-auto shrink-0 text-saffron-soft"><Icon name="check" className="h-6 w-6" /></span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Your plan" title="Services that fit" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {svc.map((s) => <ServiceCard key={s.slug} s={s} />)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
