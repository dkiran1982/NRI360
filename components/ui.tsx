import Link from "next/link";
import type { ReactNode } from "react";
import type { Service } from "@/lib/services";

export function SectionHead({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div className="mb-10 max-w-2xl space-y-3">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold leading-tight">{title}</h2>
      {text && <p className="text-muted">{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, children }: { eyebrow?: string; title: string; text?: string; children?: ReactNode }) {
  return (
    <section className="hero-backdrop text-white">
      <div className="wrap py-16 md:py-20">
        {eyebrow && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg text-mist">{text}</p>}
        {children}
      </div>
    </section>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "outline" }) {
  const styles = {
    primary: "bg-saffron text-navy hover:brightness-105",
    ghost: "border border-white/30 text-white hover:bg-white/10",
    outline: "border border-line bg-panel text-ink hover:border-navy/40",
  }[variant];
  return (
    <Link href={href} className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-bold transition ${styles}`}>
      {children}
    </Link>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <article className="card interactive-card flex flex-col gap-3">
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
    <section className="hero-backdrop text-white">
      <div className="wrap flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
        <div className="max-w-xl space-y-2">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <p className="text-mist">{text}</p>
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
