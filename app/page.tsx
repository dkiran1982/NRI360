import Link from "next/link";
import { ButtonLink, CtaBand, FaqList, SectionHead, ServiceCard } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { pillars, servicesByPillar, type Pillar } from "@/lib/services";
import { audiences, generalFaqs, steps } from "@/lib/content";
import { site } from "@/lib/site";

const order: Pillar[] = ["career", "education", "wealth-property", "immigration"];

export default function Home() {
  return (
    <>
      <section className="hero-backdrop text-ink">
        <div className="wrap grid items-center gap-12 py-16 md:grid-cols-[1.1fr_.9fr] md:py-24">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-saffron-ink">For Indians in the US · US ↔ India</p>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">{site.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Get a clearer view of the decisions that shape life across two countries. NRI360 helps you organize next steps across
              career, education, wealth and property, with licensed professionals handling legal, investment and tax advice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/contact">Book a consultation</ButtonLink>
              <ButtonLink href="/services" variant="ghost">See all services</ButtonLink>
            </div>
            <p className="mt-6 text-sm font-medium text-muted">
              One coordinated plan <span className="px-2 text-saffron-ink">·</span> US + India perspective <span className="px-2 text-saffron-ink">·</span> Licensed partners where needed
            </p>
          </div>
          <div className="hero-panel rounded-3xl p-8 md:p-10">
            <div className="flex items-center justify-between gap-4">
              <div className="text-center">
                <p className="font-display text-2xl font-semibold">US</p>
                <p className="text-sm text-muted">where you live</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Logo size={84} alt="" />
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-saffron-ink">One plan</p>
              </div>
              <div className="text-center">
                <p className="font-display text-2xl font-semibold">India</p>
                <p className="text-sm text-muted">home and family</p>
              </div>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-2 text-sm">
              {order.map((p) => (
                <li key={p}>
                  <a href={`https://${pillars[p].host}`} className="block rounded-xl border border-line px-3 py-2 text-center text-sm font-medium text-navy transition hover:border-saffron hover:bg-paper hover:text-navy-deep">
                    {pillars[p].label}
                  </a>
                </li>
              ))}
              <li className="col-span-2">
                <a href="#community-media-publicity" className="block rounded-xl border border-line px-3 py-2 text-center text-sm font-medium text-navy transition hover:border-saffron hover:bg-paper hover:text-navy-deep">
                  Community Media &amp; Publicity
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap">
          <SectionHead
            eyebrow="Services"
            title={site.tagline}
            text="Explore career, education, wealth, property, immigration, and community media support in one place. Start with what matters now; we'll help connect the right support into practical next steps."
          />
          <div className="space-y-14">
            {order.map((p) => (
              <div key={p} className="grid gap-6 rounded-3xl border border-line bg-white/75 p-6 shadow-sm md:grid-cols-[14rem_1fr] md:p-8">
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
            <section
              id="community-media-publicity"
              aria-labelledby="community-media-title"
              className="grid gap-6 rounded-3xl border border-line bg-white/75 p-6 shadow-sm md:grid-cols-[14rem_1fr] md:p-8"
            >
              <div className="space-y-2">
                <p className="eyebrow">Community Media &amp; Publicity</p>
                <h3 id="community-media-title" className="text-xl font-semibold">Help local stories reach wider audiences</h3>
                <p className="text-sm text-muted">
                  Coordinate publicity for community groups with India-based newspapers, satellite channels, and social media platforms.
                </p>
                <Link href="/services/pr-and-digital-marketing" className="inline-flex pt-2 text-sm font-semibold text-saffron-ink hover:underline">
                  Explore PR and digital marketing
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <article className="card">
                  <h4 className="font-semibold">Press materials</h4>
                  <p className="mt-2 text-sm text-muted">Prepare press releases, community announcements, and event briefs for your review.</p>
                </article>
                <article className="card">
                  <h4 className="font-semibold">Media outreach</h4>
                  <p className="mt-2 text-sm text-muted">Coordinate story pitches, interview planning, and follow-up with relevant media outlets.</p>
                </article>
                <article className="card">
                  <h4 className="font-semibold">Social amplification</h4>
                  <p className="mt-2 text-sm text-muted">Adapt approved announcements for social channels and community audiences.</p>
                </article>
              </div>
              <p className="text-xs leading-5 text-muted md:col-span-2">
                Media outlets control editorial decisions and publication. Any paid placements will be clearly identified; coverage is not guaranteed.
              </p>
            </section>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-20">
        <div className="wrap">
          <SectionHead eyebrow="Who we help" title="Find yourself here" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {audiences.map((a) => (
              <Link key={a.slug} href={`/who-we-help/${a.slug}`} className="card interactive-card block">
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

      <section className="border-y border-line bg-panel py-20">
        <div className="wrap">
          <SectionHead
            eyebrow="Client feedback"
            title="Client reviews and testimonials"
            text="We'll share real client experiences here only after clients approve them for publication."
          />
          <div className="card mx-auto max-w-3xl border-dashed text-center">
            <span className="chip">Coming soon</span>
            <h3 className="mt-4 text-xl font-semibold">Real experiences, shared with permission</h3>
            <p className="mt-2 text-sm text-muted">
              Each review reflects one person's experience and does not guarantee similar results.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Questions people ask first" />
          <FaqList items={generalFaqs} />
        </div>
      </section>

      <CtaBand
        title="Start with the decision in front of you"
        text="Tell us what you are planning. We will review your profile and reply within one business day."
      />
    </>
  );
}
