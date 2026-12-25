import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import Link from "next/link";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";
import { IconTile, planIcon } from "@/components/visuals";
import { plans } from "@/lib/content";

export const metadata: Metadata = {
  title: seoTitles.pricing,
  description: "Clear packages for consultations, career orchestration, EB-1A Profile Orchestration, NIW Profile Building, research project mentoring, Ivy pathway program, admissions, property care and financial advocacy.",
  alternates: { canonical: "/pricing" },
};

export default function Pricing() {
  return (
    <>
      <PageHero
        art="pricing"
        eyebrow="Pricing and payments"
        title="A clear place to start"
        text="Explore the services and choose a package to discuss. Pricing depends on scope; we will confirm the recommended package, fees and next steps before you commit."
      />
      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="Packages" title="Choose your starting point" text="Every package begins with a conversation. We confirm scope, fees and next steps before you commit." />
        </div>
        <div id="packages" className="wrap grid scroll-mt-24 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => {
            const live = p.payUrl?.startsWith("https://");
            return (
              <article id={`plan-${p.key}`} key={p.key} className={`bento-card flex scroll-mt-24 flex-col gap-5 ${p.key === "consultation" ? "glow-edge ring-1 ring-saffron/50" : ""}`}>
                <IconTile name={planIcon(p.key)} />
                <h2 className="font-display text-[1.7rem] font-medium leading-[1.1] text-navy-deep">{p.name}</h2>
                <p className="text-[0.95rem] leading-7 text-muted">{p.desc}</p>
                <p className="font-display text-5xl leading-none text-navy-deep">{p.price} <span className="font-sans text-sm font-normal text-muted">{p.unit}</span></p>
                <ul className="space-y-2 text-sm">
                  {p.items.map((i) => (
                    <li key={i} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-0.5 w-2.5 shrink-0 bg-saffron" />{i}</li>
                  ))}
                </ul>
                {p.fine && <p className="text-sm leading-6 text-muted">{p.fine}</p>}
                <div className="mt-auto pt-2">
                  {live ? (
                    <a href={p.payUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-[3.4rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-6 py-3.5 text-center text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]">
                      Pay securely
                    </a>
                  ) : (
                    <Link href={`/contact?plan=${p.key}`} className="flex min-h-[3.4rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-6 py-3.5 text-center text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]">
                      Request this package
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div className="wrap mt-6 grid gap-5 md:grid-cols-[1.2fr_.8fr]">
          <div className="glass-card">
            <p className="eyebrow-light">Before you commit</p>
            <h2 className="mt-4 font-display text-3xl font-medium text-white">Payment options</h2>
            <p className="mt-3 leading-7 text-mist">Once the scope and fees are agreed, we will confirm the available payment options before work begins.</p>
          </div>
          <div className="glass-card">
            <p className="eyebrow-light">Next step</p>
            <h2 className="mt-4 font-display text-3xl font-medium text-white">What happens next?</h2>
            <p className="mt-3 leading-7 text-mist">Request a package to discuss scope and pricing. Before you pay, review our <Link href="/legal/refunds" className="font-bold text-saffron-soft underline-offset-4 hover:underline">refund and cancellation policy</Link>.</p>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
