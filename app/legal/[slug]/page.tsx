import type { Metadata } from "next";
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
  return d ? { title: d.title, alternates: { canonical: `/legal/${d.slug}` } } : {};
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  const d = getLegal(slug);
  if (!d) notFound();
  return (
    <>
      <PageHero eyebrow="Policies" title={d.title} text="Last updated [date]." />
      <article className="wrap prose-nri max-w-3xl py-16">
        <Notice>Draft for attorney review before launch.</Notice>
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((p) => <p key={p} className="text-muted">{p}</p>)}
          </section>
        ))}
      </article>
    </>
  );
}
