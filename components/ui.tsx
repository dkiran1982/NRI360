import Link from "next/link";
import type { ReactNode } from "react";
import type { Service } from "@/lib/services";
import { HeroArtSlot, IconTile, serviceIcon, type ArtVariant } from "@/components/visuals";

export function SectionHead({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div className="mb-12 max-w-3xl space-y-4">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h2>
      {text && <p className="max-w-2xl text-base leading-7 text-muted sm:text-lg">{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children, art }: { eyebrow?: string; title: string; text?: string; children?: ReactNode; art?: ArtVariant }) {
  return (
    <section className="hero-backdrop relative overflow-hidden text-ink">
      <div className={`wrap relative py-20 md:py-24 ${art ? "grid items-center gap-10 md:grid-cols-[1.3fr_.7fr]" : ""}`}>
        <div>
          {eyebrow && <p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-saffron-ink">{eyebrow}</p>}
          <h1 className="max-w-4xl text-4xl font-bold leading-[1.08] md:text-6xl">{title}</h1>
          {text && <p className="mt-6 max-w-2xl text-base leading-8 text-muted md:text-lg">{text}</p>}
          {children}
        </div>
        {art && <HeroArtSlot variant={art} />}
      </div>
    </section>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "outline" }) {
  const styles = {
    primary: "bg-saffron text-navy-deep shadow-sm shadow-black/10 hover:bg-saffron-soft",
    ghost: "border border-navy/20 text-navy hover:border-navy/35 hover:bg-navy/5",
    outline: "border border-line bg-panel text-navy hover:border-navy/30 hover:bg-paper",
  }[variant];
  return (
    <Link href={href} className={`inline-flex min-h-12 items-center justify-center rounded-lg px-5 py-3 text-sm font-bold transition-colors ${styles}`}>
      {children}
    </Link>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <article className="card interactive-card flex flex-col gap-3">
      <IconTile name={serviceIcon(s.slug)} />
      <h3 className="text-lg font-semibold">
        <Link href={`/services/${s.slug}`} className="hover:text-saffron-ink">{s.name}</Link>
      </h3>
      <p className="text-sm text-muted">{s.summary}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
        {s.tags.map((t) => <span key={t} className="chip">{t}</span>)}
      </div>
      <Link href={`/services/${s.slug}`} className="text-sm font-semibold text-saffron-ink hover:underline" aria-label={`Learn more about ${s.name}`}>
        Learn more →
      </Link>
    </article>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="max-w-3xl space-y-3">
      {items.map((f) => (
        <details key={f.q} className="group card p-5">
          <summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold">
            {f.q}
            <span aria-hidden="true" className="text-saffron-ink group-open:rotate-45 transition">+</span>
          </summary>
          <p className="mt-3 text-sm text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({ title = "Start with one conversation", text = "Tell us where you are today. We reply within one business day to schedule your consultation." }: { title?: string; text?: string }) {
  return (
    <section className="hero-backdrop relative overflow-hidden text-ink">
      <div className="wrap relative flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center md:py-20">
        <div className="max-w-xl space-y-2">
          <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="leading-7 text-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact">Start your client profile</ButtonLink>
          <ButtonLink href="/pricing" variant="ghost">See pricing</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-saffron/40 bg-saffron/10 px-4 py-3 text-sm text-ink">{children}</p>;
}
