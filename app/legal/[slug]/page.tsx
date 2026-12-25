import type { Metadata } from "next";
import { legalDescriptions } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Notice, PageHero } from "@/components/ui";
import { getLegal, legalDocs } from "@/lib/legal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return legalDocs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getLegal(slug);
  return d ? { title: d.title, description: legalDescriptions[d.slug], alternates: { canonical: `/legal/${d.slug}` } } : {};
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const d = getLegal(slug);
  if (!d) notFound();
  return (
    <>
      <PageHero eyebrow="Policies" title={d.title} text="Last updated [date]." />
      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap grid gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
              In this policy
            </p>
            <nav aria-label="Policy sections" className="mt-7 grid gap-2">
              {d.sections.map((s, i) => (
                <a
                  key={s.h}
                  href={`#section-${i + 1}`}
                  className="flex min-h-12 items-center gap-4 rounded-2xl border border-line bg-panel px-5 py-3 text-sm font-semibold text-navy shadow-card transition hover:border-saffron/60 hover:text-saffron-ink"
                >
                  <span aria-hidden="true" className="number-display">{String(i + 1).padStart(2, "0")}</span>
                  {s.h}
                </a>
              ))}
            </nav>
          </aside>
          <article className="prose-nri rounded-[2.5rem] border border-line bg-panel p-7 shadow-card sm:p-12">
            <Notice>Draft for attorney review before launch.</Notice>
            {d.sections.map((s, i) => (
              <section key={s.h} id={`section-${i + 1}`} className="scroll-mt-28">
                <h2>{s.h}</h2>
                {s.p.map((p) => <p key={p} className="text-muted">{p}</p>)}
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
