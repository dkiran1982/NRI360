import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, CtaBand, FaqList, JsonLd, Notice, PageHero, SectionHead } from "@/components/ui";
import { eb1aCriteria, getService, pillars, services } from "@/lib/services";
import { audiences, plans } from "@/lib/content";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: s.name,
    description: s.summary,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.name} | NRI360`, description: s.summary, url: `/services/${s.slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const plan = plans.find((p) => p.key === s.pricingKey);
  const forWho = audiences.filter((a) => a.services.includes(s.slug));
  const related = services.filter((x) => x.pillar === s.pillar && x.slug !== s.slug);

  return (
    <>
      <PageHero eyebrow={pillars[s.pillar].label} title={s.name} text={s.intro}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/contact?service=${s.slug}`}>Get started</ButtonLink>
          {plan && <ButtonLink href="/pricing" variant="ghost">See pricing</ButtonLink>}
        </div>
      </PageHero>

      <section className="py-16">
        <div className="wrap grid gap-12 md:grid-cols-[1.1fr_.9fr]">
          <div>
            <h2 className="text-2xl font-semibold">What is included</h2>
            <ul className="mt-6 space-y-3">
              {s.includes.map((i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-0.5 w-3 shrink-0 bg-saffron" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            {s.partnerNote && <div className="mt-8"><Notice>{s.partnerNote}</Notice></div>}
          </div>
          <aside className="card space-y-4">
            <h2 className="text-lg font-semibold">Who it is for</h2>
            {forWho.length ? (
              <ul className="space-y-2 text-sm">
                {forWho.map((a) => (
                  <li key={a.slug}><Link className="font-semibold text-saffron-ink hover:underline" href={`/who-we-help/${a.slug}`}>{a.name}</Link></li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Professionals and families living in the US with ties to India.</p>
            )}
            {plan && (
              <div className="border-t border-line pt-4">
                <p className="text-sm text-muted">{plan.name}</p>
                <p className="font-display text-2xl font-bold">{plan.price} <span className="text-sm font-normal text-muted">{plan.unit}</span></p>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead eyebrow="How it works" title="Four steps" />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {s.steps.map((st, i) => (
              <li key={st.title} className="space-y-2 border-t border-line pt-4">
                <p className="eyebrow">Step {i + 1}</p>
                <h3 className="text-lg font-semibold">{st.title}</h3>
                <p className="text-sm text-muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {s.slug === "eb1a-profile-orchestration" && (
        <section className="py-16">
          <div className="wrap">
            <SectionHead eyebrow="The ten criteria" title="What USCIS looks for" text="Meeting three is the start. The petition must also show sustained acclaim in your field. Your attorney evaluates and files." />
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {eb1aCriteria.map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-3 text-sm">
                  <span className="font-mono text-xs text-saffron-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span><b className="block">{t}</b><span className="text-muted">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title={`About ${s.name.toLowerCase().startsWith("eb-1a") ? s.name : s.name.toLowerCase()}`} />
          <FaqList items={s.faqs} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-16">
          <div className="wrap">
            <h2 className="mb-4 text-lg font-semibold">Related services</h2>
            <div className="flex flex-wrap gap-3">
              {related.map((r) => <ButtonLink key={r.slug} href={`/services/${r.slug}`} variant="outline">{r.name}</ButtonLink>)}
            </div>
          </div>
        </section>
      )}

      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Service", name: s.name, description: s.summary, provider: { "@type": "ProfessionalService", name: site.name, url: site.url }, areaServed: ["US", "IN"], url: `${site.url}/services/${s.slug}` },
            { "@type": "FAQPage", mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />
    </>
  );
}
