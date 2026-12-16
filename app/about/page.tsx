import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";
import { IconTile, TwoCountryPlan, partnerIcon, valueIcon } from "@/components/visuals";
import { partners, values } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "NRI360 was built by an NRI, for NRIs: one plan for career, money, property and status across the US and India.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <PageHero art="hub" eyebrow="About us" title="Built by an NRI, for NRIs" />
      <section id="our-story" className="scroll-mt-24 py-16">
        <div className="wrap">
          <div className="max-w-3xl space-y-4 text-muted">
            <p>
              Life as an Indian in America runs on two clocks. Your visa sets which jobs you can take. Your job sets what you can save.
              Your family and property back home need attention from 8,000 miles away. Usually each of these is handled by a different
              person who never talks to the others.
            </p>
            <p>
              NRI360 brings those pieces into one plan. We coordinate your career, education, money, property in India and visibility,
              and we work with licensed professionals for the parts that need them: immigration attorneys for legal advice and filings,
              a registered investment adviser for investment advice, CPAs for tax, and a RERA-registered partner for property.
            </p>
            <p>
              Our approach is practical: understand your priorities, map the decisions that affect one another, and turn them into
              clear next steps. You can begin with one service and bring in qualified partners when your situation calls for them.
            </p>
          </div>

        </div>
      </section>
      <section id="founder" className="scroll-mt-24 border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead eyebrow="Founders" title="Meet the founders" />
          <div className="grid gap-6 md:grid-cols-2">
            <article className="card space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/kiran-dasari.jpg"
              alt="Dr. Kiran Dasari, Founder and President of NRI360"
              width={640}
              height={693}
              className="aspect-[4/3] w-full rounded-xl border border-line bg-white object-cover object-[50%_22%]"
            />
            <div>
              <h3 className="text-lg font-semibold">Dr. Kiran Dasari, Ph.D.</h3>
              <p className="text-sm font-semibold text-saffron-ink">Founder &amp; President</p>
            </div>
            <p className="text-sm text-muted">
              Kiran is an AI architect and agentic AI engineer with about seven years of experience building production AI and machine
              learning systems. He holds a PhD in Chemical Physics.
            </p>
            <p className="text-sm text-muted">
              He leads NRI360&apos;s career orchestration, training and EB-1A Profile Orchestration programs, drawing on his own experience
              in research and in US technology.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <span className="chip">PhD, Chemical Physics</span><span className="chip">AI architect</span><span className="chip">Dallas, TX</span>
            </div>
          </article>
            <article className="card space-y-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ravi-chaitanya-mysa.jpg"
                alt="Dr. Ravi Chaitanya Mysa, Co-founder of NRI360"
                width={640}
                height={640}
                className="aspect-[4/3] w-full rounded-xl border border-line bg-white object-cover object-[50%_22%]"
              />
              <div>
                <h3 className="text-lg font-semibold">Dr. Ravi Chaitanya Mysa, Ph.D.</h3>
                <p className="text-sm font-semibold text-saffron-ink">Co-founder</p>
              </div>
              <p className="text-sm text-muted">
                Ravi completed his Ph.D. at the Indian Institute of Science (IISc), Bangalore. He has more than 11 years of multinational
                professional experience as an AI architect, including international experience in Singapore.
              </p>
              <p className="text-sm font-semibold">Key areas of expertise</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "AI/ML system architecture and MLOps",
                  "Generative AI",
                  "LLMs and agentic pipelines",
                  "Computer vision",
                  "Geospatial AI and remote sensing",
                  "Digital twins and edge AI deployment",
                  "Computational multi-physics",
                  "Physics-informed machine learning",
                ].map((x) => <span key={x} className="chip">{x}</span>)}
              </div>
            </article>
          </div>
        </div>
      </section>
      <section id="leadership" className="scroll-mt-24 py-16">
        <div className="wrap">
          <SectionHead eyebrow="Leadership" title="Meet our vice presidents" />
          <div className="grid gap-6 md:grid-cols-2">
            <article className="card space-y-4">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/raj-kumar-bandi.jpg"
                  alt="Mr. Raj Kumar Bandi, Vice President of NRI360"
                  width={497}
                  height={640}
                  className="h-20 w-20 shrink-0 rounded-full border border-line bg-white object-cover object-[50%_20%]"
                />
                <div>
                  <h3 className="text-lg font-semibold">Mr. Raj Kumar Bandi</h3>
                  <p className="text-sm font-semibold text-saffron-ink">Vice President</p>
                </div>
              </div>
              <p className="text-sm text-muted">
                Raj has more than five years of experience in study-abroad consulting and has helped students gain admission to
                prestigious universities around the world.
              </p>
              <p className="text-sm text-muted">
                He leads NRI360&apos;s Higher Education and Admissions wing.
              </p>
            </article>
            <article className="card space-y-4">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/avinash-kolipaka.jpg"
                  alt="Mr. Avinash Kolipaka, Vice President of NRI360"
                  width={480}
                  height={480}
                  className="h-20 w-20 shrink-0 rounded-full border border-line bg-white object-cover object-[50%_30%]"
                />
                <div>
                  <h3 className="text-lg font-semibold">Mr. Avinash Kolipaka</h3>
                  <p className="text-sm font-semibold text-saffron-ink">Vice President</p>
                </div>
              </div>
              <p className="text-sm text-muted">
                Avi has more than five years of experience in property management and digital marketing in India. His interests
                include real estate, property management, and branding.
              </p>
              <p className="text-sm text-muted">
                He leads NRI360&apos;s Property Management wing.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section aria-label="Why one plan" className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="Why it matters" title="Your decisions affect each other" text="Where you live, what you earn and what you own are connected across two countries. We plan them together instead of one at a time." />
          <TwoCountryPlan />
        </div>
      </section>
      <section id="values" className="scroll-mt-24 border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead eyebrow="Values" title="How we work" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="space-y-2 border-t-2 border-saffron pt-4">
                <IconTile name={valueIcon(v.title)} size="sm" tone="saffron" />
                <h3 className="text-lg font-semibold">{v.title}</h3>
                <p className="text-sm text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="partners" className="scroll-mt-24 py-16">
        <div className="wrap">
          <SectionHead eyebrow="Partner network" title="Licensed where it matters" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partners.map((p) => (
              <li key={p.area} className="card">
                <IconTile name={partnerIcon(p.area)} size="sm" />
                <p className="mt-3 font-semibold">{p.area}</p>
                <p className="mt-1 text-sm text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
