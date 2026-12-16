import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/ui";
import { IconTile, planIcon } from "@/components/visuals";
import { plans } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pricing",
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
      <section className="py-16">
        <div id="packages" className="wrap grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => {
            const live = p.payUrl?.startsWith("https://");
            return (
              <article id={`plan-${p.key}`} key={p.key} className="card flex scroll-mt-24 flex-col gap-4">
                <IconTile name={planIcon(p.key)} />
                <h2 className="text-lg font-semibold">{p.name}</h2>
                <p className="text-sm text-muted">{p.desc}</p>
                <p className="font-display text-3xl font-bold">{p.price} <span className="text-sm font-normal text-muted">{p.unit}</span></p>
                <ul className="space-y-2 text-sm">
                  {p.items.map((i) => (
                    <li key={i} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-0.5 w-2.5 shrink-0 bg-saffron" />{i}</li>
                  ))}
                </ul>
                {p.fine && <p className="text-xs text-muted">{p.fine}</p>}
                <div className="mt-auto pt-2">
                  {live ? (
                    <a href={p.payUrl} target="_blank" rel="noopener noreferrer" className="block rounded-full bg-saffron px-5 py-3 text-center text-sm font-bold text-navy hover:brightness-105">
                      Pay securely
                    </a>
                  ) : (
                    <Link href={`/contact?plan=${p.key}`} className="block rounded-full bg-saffron px-5 py-3 text-center text-sm font-bold text-navy hover:brightness-105">
                      Request this package
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div className="wrap mt-8 grid gap-6 md:grid-cols-[1.2fr_.8fr]">
          <div className="card">
            <h2 className="font-semibold">Payment options</h2>
            <p className="mt-2 text-sm text-muted">Once the scope and fees are agreed, we will confirm the available payment options before work begins.</p>
          </div>
          <div className="card">
            <h2 className="font-semibold">What happens next?</h2>
            <p className="mt-2 text-sm text-muted">Request a package to discuss scope and pricing. Before you pay, review our <Link href="/legal/refunds" className="font-semibold text-saffron-ink hover:underline">refund and cancellation policy</Link>.</p>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
