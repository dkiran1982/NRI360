import Link from "next/link";
import type { ReactNode } from "react";
import type { Service } from "@/lib/services";
import { HeroArtSlot, IconTile, serviceIcon, type ArtVariant } from "@/components/visuals";
import { Reveal } from "@/components/Reveal";

/**
 * The monument NRI360 wordmark — giant gradient serif brand line shown at
 * the top of every hero (and, via the footer, at the bottom of every page).
 * Decorative for assistive tech: the header logo already names the brand.
 */
export function MonumentWordmark({
  className = "text-[17vw] sm:text-[8.5rem] lg:text-[10.5rem]",
  align = "left",
}: {
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <p aria-hidden="true" className={`monument rise whitespace-nowrap ${align === "center" ? "text-center" : ""} ${className}`}>
      NRI360
    </p>
  );
}

/**
 * Branded shell for functional areas (client portal, admin): monument
 * branding at the top, flagship form styling, logic untouched.
 */
export function BrandShell({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <div className="brand-shell">
      <section className="hero-backdrop relative overflow-hidden text-white">
        <div className="wrap relative pb-12 pt-14 sm:pt-16">
          <MonumentWordmark className="text-[15vw] sm:text-[6.5rem] lg:text-[8rem]" />
          <p className="eyebrow-light rise mt-6 flex items-center gap-3" style={{ animationDelay: "140ms" }}>
            <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
            {eyebrow}
          </p>
        </div>
        <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
      </section>
      <div className="light-backdrop">{children}</div>
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  text,
  tone = "light",
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
}) {
  const dark = tone === "dark";
  const center = align === "center";
  return (
    <Reveal className={`mb-14 max-w-4xl sm:mb-20 ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className={`flex items-center gap-3 ${center ? "justify-center" : ""} ${dark ? "eyebrow-light" : "eyebrow"}`}>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
          {eyebrow}
          {center && <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-saffron to-transparent" />}
        </p>
      )}
      <h2 className={`mt-6 text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.2rem] ${dark ? "text-white" : "text-navy-deep"}`}>
        {title}
      </h2>
      {text && (
        <p className={`mt-7 max-w-2xl text-lg leading-8 sm:text-xl sm:leading-9 ${center ? "mx-auto" : ""} ${dark ? "text-mist" : "text-muted"}`}>
          {text}
        </p>
      )}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  text,
  children,
  art,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  children?: ReactNode;
  art?: ArtVariant;
}) {
  return (
    <section className="hero-backdrop relative overflow-hidden text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full border border-white/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 h-[22rem] w-[22rem] rounded-full border border-saffron/20"
      />
      <div className="wrap-wide relative pb-24 pt-14 sm:pb-32 sm:pt-16 lg:pb-36">
        {/* Monument branding at the top of every page */}
        <MonumentWordmark />
        <div
          className={`mt-12 sm:mt-16 ${art ? "grid items-center gap-16 lg:grid-cols-[1.2fr_.8fr]" : ""}`}
        >
        <div>
          {eyebrow && (
            <p className="eyebrow-light rise flex items-center gap-3" style={{ animationDelay: "120ms" }}>
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
              {eyebrow}
              <span aria-hidden="true" className="text-mist/70">· US ↔ India</span>
            </p>
          )}
          <h1 className="rise mt-7 max-w-4xl text-[3.4rem] leading-[0.98] sm:text-7xl lg:text-[5.4rem]" style={{ animationDelay: "210ms" }}>
            {title}
          </h1>
          {text && (
            <p className="rise mt-8 max-w-2xl text-lg leading-8 text-mist sm:text-[1.35rem] sm:leading-9" style={{ animationDelay: "200ms" }}>
              {text}
            </p>
          )}
          {children && (
            <div className="rise mt-11 flex flex-wrap gap-4" style={{ animationDelay: "310ms" }}>
              {children}
            </div>
          )}
        </div>
        {art && (
          <div className="rise relative hidden lg:block" style={{ animationDelay: "260ms" }}>
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgb(224_122_42/22%),transparent_68%)] blur-2xl"
            />
            <div className="hero-panel glow-edge relative rounded-[2.5rem] p-8">
              <HeroArtSlot variant={art} />
            </div>
          </div>
        )}
        </div>
      </div>
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "outline" | "light" | "navy";
}) {
  const styles = {
    primary:
      "bg-gradient-to-b from-saffron-soft to-saffron text-abyss shadow-[0_20px_44px_-16px_rgb(224_122_42/75%)] hover:shadow-[0_26px_54px_-16px_rgb(224_122_42/85%)] hover:brightness-[1.04]",
    ghost:
      "border border-navy/20 bg-panel/70 text-navy hover:border-navy/40 hover:bg-panel",
    outline: "border border-line bg-panel text-navy hover:border-saffron/60 hover:bg-paper",
    light:
      "border border-white/30 bg-white/[0.05] text-white backdrop-blur-md hover:border-white/55 hover:bg-white/[0.11]",
    navy: "bg-navy-deep text-white shadow-[0_20px_44px_-18px_rgb(7_31_53/70%)] hover:bg-nav-deep",
  }[variant];
  return (
    <Link
      href={href}
      className={`group relative inline-flex min-h-[3.4rem] items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 py-3.5 text-[0.95rem] font-bold tracking-[-0.01em] transition duration-300 hover:-translate-y-0.5 ${styles}`}
    >
      {variant === "primary" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/3 bg-white/35 blur-md [animation:sheen_3.8s_ease-in-out_infinite]"
        />
      )}
      <span className="relative">{children}</span>
    </Link>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <article className="bento-card group relative flex flex-col gap-5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-saffron via-gold to-transparent transition-transform duration-500 group-hover:scale-x-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-saffron/0 blur-2xl transition duration-500 group-hover:bg-saffron/15"
      />
      <IconTile name={serviceIcon(s.slug)} />
      <h3 className="text-[1.35rem]">
        <Link href={`/services/${s.slug}`} className="transition-colors hover:text-saffron-ink">
          {s.name}
        </Link>
      </h3>
      <p className="text-[0.98rem] leading-7 text-muted">{s.summary}</p>
      <p className="mt-auto pt-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-navy-soft">
        {s.tags.join("  ·  ")}
      </p>
      <Link
        href={`/services/${s.slug}`}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-saffron-ink"
        aria-label={`Learn more about ${s.name}`}
      >
        Learn more
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5">
          →
        </span>
      </Link>
    </article>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="grid gap-4">
      {items.map((f, i) => (
        <details
          key={f.q}
          className="group overflow-hidden rounded-[1.75rem] border border-line bg-panel shadow-card transition duration-300 open:border-saffron/50 open:shadow-lift"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 px-7 py-6 text-lg font-bold tracking-[-0.01em] text-navy-deep marker:hidden sm:px-9 sm:text-xl [&::-webkit-details-marker]:hidden">
            <span className="flex items-baseline gap-4">
              <span aria-hidden="true" className="number-display hidden text-base sm:block">
                {String(i + 1).padStart(2, "0")}
              </span>
              {f.q}
            </span>
            <span
              aria-hidden="true"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-paper text-xl font-medium text-saffron-ink transition duration-300 group-open:rotate-45 group-open:border-saffron group-open:bg-saffron group-open:text-abyss"
            >
              +
            </span>
          </summary>
          <p className="max-w-3xl px-7 pb-8 text-base leading-8 text-muted sm:px-9 sm:pl-[4.75rem]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({
  title = "Start with one conversation",
  text = "Tell us where you are today. We reply within one business day to schedule your consultation.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="hero-backdrop relative overflow-hidden text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-saffron/[0.16]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[20rem] w-[20rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(224_122_42/20%),transparent_68%)] blur-2xl"
      />
      <Reveal className="wrap relative flex flex-col items-center py-28 text-center sm:py-36">
        <p aria-hidden="true" className="monument mb-10 text-[13vw] sm:text-[5.5rem]">
          NRI360
        </p>
        <p className="eyebrow-light flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-saffron" />
          Your next step
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-saffron" />
        </p>
        <h2 className="mt-7 max-w-4xl text-[2.9rem] leading-[1.0] text-white sm:text-7xl">{title}</h2>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-mist sm:text-xl sm:leading-9">{text}</p>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/contact">Start your client profile</ButtonLink>
          <ButtonLink href="/pricing" variant="light">
            See pricing
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-line border-l-4 border-l-saffron bg-panel px-6 py-5 text-sm leading-6 text-ink shadow-card">
      {children}
    </p>
  );
}
