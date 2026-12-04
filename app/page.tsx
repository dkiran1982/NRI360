import Link from "next/link";
import { ButtonLink, CtaBand, FaqList, SectionHead, ServiceCard } from "@/components/ui";
import { RingIcon } from "@/components/Logo";
import { pillars, servicesByPillar, type Pillar } from "@/lib/services";
import { audiences, generalFaqs, steps } from "@/lib/content";
import { site } from "@/lib/site";

const order: Pillar[] = ["career", "education", "wealth-property", "immigration"];

export default function Home() {
  return (
    <>
      <section className="bg-navy text-white">
        <div className="wrap grid items-center gap-12 py-16 md:grid-cols-[1.1fr_.9fr] md:py-24">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">For Indians in the US · US ↔ India</p>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Your career, education, wealth and next move, <span className="text-saffron-soft">planned as one.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-mist">
              From career growth and US admissions to wealth and property services, NRI360 helps you coordinate the decisions
              that shape life across two countries. Immigration matters are handled with licensed attorney partners.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/contact">Book a consultation</ButtonLink>
              <ButtonLink href="/services" variant="ghost">See all services</ButtonLink>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
            <div className="flex items-center justify-between gap-4">
              <div className="text-center">
                <p className="font-display text-2xl font-semibold">US</p>
                <p className="text-sm text-mist">where you live</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <RingIcon size={84} light />
                <p className="text-xs uppercase tracking-[0.14em] text-saffron-soft">One plan</p>
              </div>
              <div className="text-center">
                <p className="font-display text-2xl font-semibold">India</p>
                <p className="text-sm text-mist">home and family</p>
              </div>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-2 text-sm">
              {order.map((p) => (
                <li key={p}>
                  <a href={`https://${pillars[p].host}`} className="block rounded-xl border border-white/10 px-3 py-2 text-center text-mist transition hover:border-saffron-soft hover:text-white">
                    {pillars[p].label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap">
          <SectionHead
            eyebrow="Services"
            title="Four verticals. One coordinated plan."
            text="Explore career growth, education, wealth and property services, and immigration coordination. Start with what matters most to you, then connect the pieces as your plans evolve."
          />
          <div className="space-y-14">
            {order.map((p) => (
              <div key={p} className="grid gap-6 border-t-2 border-navy/15 pt-8 md:grid-cols-[14rem_1fr]">
                <div className="space-y-2">
                  <a href={`https://${pillars[p].host}`} className="eyebrow hover:underline">{pillars[p].label}</a>
                  <h3 className="text-xl font-semibold">{pillars[p].title}</h3>
                  <p className="text-sm text-muted">{pillars[p].text}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {servicesByPillar(p).map((s) => <ServiceCard key={s.slug} s={s} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-20">
        <div className="wrap">
          <SectionHead eyebrow="Who we help" title="Find yourself here" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {audiences.map((a) => (
              <Link key={a.slug} href={`/who-we-help/${a.slug}`} className="card block transition hover:border-navy/40">
                <h3 className="text-lg font-semibold">{a.name}</h3>
                <p className="mt-2 text-sm text-muted">{a.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap">
          <SectionHead eyebrow="How we work" title="From first call to a plan you can follow" />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="space-y-2 border-t border-line pt-4">
                <p className="eyebrow">Step {i + 1}</p>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-20">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Questions people ask first" />
          <FaqList items={generalFaqs} />
        </div>
      </section>

      <CtaBand title={site.tagline} />
    </>
  );
}
