import Image from "next/image";
import Link from "next/link";
import { ButtonLink, CtaBand, FaqList, MonumentWordmark, SectionHead } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { Icon, IconTile, ProcessTimeline, StatStrip, audienceIcon, pillarIcon, type IconName } from "@/components/visuals";
import { VerticalSlides } from "@/components/VerticalSlides";
import { homeSlides } from "@/lib/home-slides";
import { allPillars, pillars, services, servicesByPillar, type Pillar } from "@/lib/services";
import { audiences, generalFaqs, partners, plans, steps, values } from "@/lib/content";
import { site } from "@/lib/site";

const order: Pillar[] = allPillars;

const planRows: { pillar: Pillar; when: string; detail: string }[] = [
  { pillar: "career", when: "Now", detail: "Five-year roadmap, skill priorities and quarterly reviews" },
  { pillar: "education", when: "Next", detail: "Program shortlist, application calendar and funding comparison" },
  { pillar: "wealth", when: "Ongoing", detail: "Two-country accounts, tax calendar and property care" },
  { pillar: "immigration", when: "Milestones", detail: "Attorney-led filings, with documents and dates organized" },
  { pillar: "media", when: "When ready", detail: "Your story, target outlets and materials you approve" },
];

/* Orbit node positions (percent of the square stage), one per practice area. */
const orbitNodes: { pillar: Pillar; label: string; x: number; y: number }[] = [
  { pillar: "career", label: "Career", x: 50, y: 9 },
  { pillar: "education", label: "Education", x: 89, y: 37 },
  { pillar: "wealth", label: "Wealth", x: 74, y: 84 },
  { pillar: "immigration", label: "Immigration", x: 26, y: 84 },
  { pillar: "media", label: "PR", x: 11, y: 37 },
];

const people = [
  {
    name: "Dr. Kiran Dasari, Ph.D.",
    role: "Founder & President",
    detail: "Leads career orchestration, training and EB-1A Profile Orchestration.",
    photo: "/kiran-dasari.jpg",
    alt: "Dr. Kiran Dasari, Founder and President of NRI360",
    position: "object-[50%_22%]",
  },
  {
    name: "Dr. Ravi Chaitanya Mysa, Ph.D.",
    role: "Co-founder",
    detail: "Ph.D. from the Indian Institute of Science, Bangalore; AI architect.",
    photo: "/ravi-chaitanya-mysa.jpg",
    alt: "Dr. Ravi Chaitanya Mysa, Co-founder of NRI360",
    position: "object-[50%_22%]",
  },
  {
    name: "Mr. Kranthi Kumar Adepu, Master",
    role: "Co-founder",
    detail: "Master's in Cyber Security, USA. Leads career orchestration.",
    photo: "/kranthi-kumar-adepu-headshot.jpg",
    alt: "Mr. Kranthi Kumar Adepu, Co-founder of NRI360",
    position: "object-[50%_18%]",
  },
  {
    name: "Mr. Raj Kumar Bandi",
    role: "Vice President",
    detail: "Leads the Higher Education and Admissions wing.",
    photo: "/raj-kumar-bandi.jpg",
    alt: "Mr. Raj Kumar Bandi, Vice President of NRI360",
    position: "object-[50%_20%]",
  },
  {
    name: "Mr. Avinash Kolipaka",
    role: "Vice President",
    detail: "Leads the Property Management wing.",
    photo: "/avinash-kolipaka.jpg",
    alt: "Mr. Avinash Kolipaka, Vice President of NRI360",
    position: "object-[50%_30%]",
  },
];

const mediaHighlights = [
  { title: "Press materials", text: "Press releases, community announcements and event briefs for your review." },
  { title: "Media outreach", text: "Story pitches, interview planning and follow-up with relevant outlets." },
  { title: "Social amplification", text: "Approved announcements adapted for social and community audiences." },
];

function TrustItem({ icon, children }: { icon: IconName; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <Icon name={icon} className="h-[1.15rem] w-[1.15rem] shrink-0 text-saffron-soft" />
      <span>{children}</span>
    </li>
  );
}

/** The 360 orbit: five practice areas circling one coordinated plan. Pure CSS/SVG. */
function OrbitVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[26rem]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(242_106_33/20%),transparent_66%)] blur-xl" />
      <div className="orbit-slow absolute inset-[3%] rounded-full border border-dashed border-white/[0.16]" />
      <div className="orbit-rev absolute inset-[16%] rounded-full border border-white/[0.1]" />
      <div className="absolute inset-[29%] rounded-full border border-saffron/25" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="orbit-arc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0E7FC0" />
            <stop offset="55%" stopColor="#FF8A4C" />
            <stop offset="100%" stopColor="#F26A21" />
          </linearGradient>
        </defs>
        <path d="M8 88 Q50 58 92 88" fill="none" stroke="url(#orbit-arc)" strokeWidth="0.7" strokeDasharray="1.6 2.4" strokeLinecap="round" />
        <circle className="pulse-dot" cx="8" cy="88" r="4" fill="#FF8A4C" />
        <circle className="pulse-dot" cx="92" cy="88" r="4" fill="#F26A21" style={{ animationDelay: "1.3s" }} />
      </svg>
      <span className="absolute bottom-[4%] left-0 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-mist">US</span>
      <span className="absolute bottom-[4%] right-0 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-mist">India</span>
      {orbitNodes.map((node) => (
        <div
          key={node.pillar}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/20 bg-white/[0.08] text-saffron-soft shadow-[0_18px_38px_-16px_rgb(0_0_0/80%)] backdrop-blur-md sm:h-16 sm:w-16">
            <Icon name={pillarIcon(node.pillar)} className="h-6 w-6 sm:h-7 sm:w-7" />
          </span>
          <span className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-mist">{node.label}</span>
        </div>
      ))}
      <div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-saffron/50 bg-gradient-to-br from-navy via-night to-abyss text-center shadow-[0_0_70px_-12px_rgb(242_106_33/65%)] sm:h-32 sm:w-32">
        <span>
          <span className="block text-[0.62rem] font-bold uppercase tracking-[0.3em] text-mist">NRI</span>
          <span className="text-gradient block font-display text-4xl leading-none sm:text-[2.6rem]">360</span>
          <span className="mt-1 block text-[0.58rem] font-bold uppercase tracking-[0.24em] text-mist">One plan</span>
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="hero-backdrop relative overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-26rem] h-[52rem] w-[52rem] -translate-x-1/2 rounded-full border border-white/[0.05]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-19rem] h-[38rem] w-[38rem] -translate-x-1/2 rounded-full border border-saffron/[0.13]"
        />
        <div className="wrap-wide relative flex flex-col items-center pb-24 pt-14 text-center sm:pt-16 lg:pb-32">
          {/* Monument branding at the top of the site */}
          <MonumentWordmark align="center" className="text-[19vw] sm:text-[11rem] lg:text-[15rem]" />
          <p
            className="rise mt-10 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.05] py-2 pl-3 pr-5 text-[0.7rem] font-bold uppercase tracking-[0.24em] text-mist backdrop-blur-md"
            style={{ animationDelay: "120ms" }}
          >
            <span aria-hidden="true" className="rounded-full bg-saffron px-2.5 py-0.5 text-[0.62rem] tracking-[0.18em] text-abyss">
              NRI360
            </span>
            For Indians in the US · US ↔ India
          </p>
          <h1
            className="rise mt-10 max-w-6xl text-[3.5rem] leading-[0.97] sm:text-[5.5rem] lg:text-[7.25rem]"
            style={{ animationDelay: "230ms" }}
          >
            Your life spans two countries.
            <span className="text-gradient block italic">Your plan should too.</span>
          </h1>
          <p
            className="rise mt-9 max-w-2xl text-lg leading-8 text-mist sm:text-[1.4rem] sm:leading-9"
            style={{ animationDelay: "340ms" }}
          >
            Career, education, wealth and property, immigration and PR services — coordinated as
            one plan, with licensed professionals handling legal, investment and tax advice.
          </p>
          <div className="rise mt-12 flex flex-wrap justify-center gap-4" style={{ animationDelay: "350ms" }}>
            <ButtonLink href="/contact">Book a consultation</ButtonLink>
            <ButtonLink href="#journey" variant="light">
              Find your starting point
            </ButtonLink>
          </div>
          <ul
            className="rise mt-10 flex flex-wrap justify-center gap-x-9 gap-y-3 text-sm font-medium text-mist"
            style={{ animationDelay: "460ms" }}
          >
            <TrustItem icon="shield">Licensed partners where needed</TrustItem>
            <TrustItem icon="chat">Reply within one business day</TrustItem>
            <TrustItem icon="landmark">{site.office}</TrustItem>
          </ul>

          {/* The product: the coordinated 360 plan, presented like a flagship device. */}
          <div className="rise relative mt-20 w-full max-w-6xl text-left lg:mt-24" style={{ animationDelay: "560ms" }}>
            <div
              aria-hidden="true"
              className="absolute -inset-x-8 -bottom-16 top-10 rounded-[4rem] bg-[radial-gradient(ellipse_at_center,rgb(242_106_33/24%),transparent_66%)] blur-3xl"
            />
            <div className="glass-panel glow-edge relative overflow-hidden rounded-[2.5rem]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] px-7 py-5 sm:px-10">
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="flex gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-saffron" />
                  </span>
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.26em] text-mist">
                    NRI360 · Your 360 plan
                  </p>
                </div>
                <span className="chip-dark">Illustrative plan</span>
              </div>
              <div className="grid items-center gap-10 px-7 py-10 sm:px-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-6 lg:py-12">
                <OrbitVisual />
                <ol className="divide-y divide-white/[0.08]">
                  {planRows.map((row, i) => (
                    <li key={row.pillar} className="group flex items-center gap-5 py-[1.15rem] first:pt-0 last:pb-0">
                      <span className="hidden font-display text-lg italic text-saffron-soft/80 sm:block">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-bold tracking-[-0.01em] text-white">{pillars[row.pillar].title}</p>
                        <p className="mt-0.5 text-sm leading-6 text-mist">{row.detail}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-saffron/35 bg-saffron/10 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-saffron-soft">
                        {row.when}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.09] bg-white/[0.03] px-7 py-6 sm:px-10">
                <p className="text-[0.95rem] leading-7 text-mist">
                  <span className="font-bold text-white">First step:</span> a consultation and a written
                  next-step summary.
                </p>
                <Link
                  href="/pricing#plan-consultation"
                  className="inline-flex min-h-11 items-center gap-2 font-bold text-saffron-soft hover:underline hover:underline-offset-4"
                >
                  See consultation <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
      </section>

      {/* ------------------------------------------- verticals showcase */}
      <VerticalSlides slides={homeSlides()} />

      <StatStrip
        stats={[
          { value: String(allPillars.length), label: "Verticals in one plan", icon: "compass" },
          { value: String(services.length), label: "Services to start from", icon: "plan" },
          { value: String(audiences.length), label: "Stages of life we plan for", icon: "people" },
          { value: "1 day", label: "Typical reply to new profiles", icon: "chat" },
        ]}
      />

      {/* ---------------------------------------------------- guided entry */}
      <section id="journey" className="light-backdrop scroll-mt-24 py-28 sm:py-36">
        <div className="wrap">
          <SectionHead
            eyebrow="Where are you in the journey?"
            title="Start with the stage that sounds like you."
            text="You do not need to choose from every service at once. Begin with your situation, and we will connect the right support into practical next steps."
          />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {audiences.map((audience, index) => (
              <Reveal key={audience.slug} delay={(index % 4) * 90} className="h-full">
                <Link
                  href={`/who-we-help/${audience.slug}`}
                  className="card interactive-card group flex h-full min-h-[16.5rem] flex-col"
                >
                  <div className="flex items-start justify-between">
                    <IconTile name={audienceIcon(audience.slug)} />
                    <span className="font-display text-xl italic text-saffron-ink/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="mt-8 block text-[1.45rem] font-bold leading-snug tracking-[-0.02em] text-navy-deep">
                    {audience.name}
                  </span>
                  <span className="mt-3 block text-[0.95rem] leading-7 text-muted">{audience.summary}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-bold text-saffron-ink">
                    Explore
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 place-items-center rounded-full border border-line transition duration-300 group-hover:border-saffron group-hover:bg-saffron group-hover:text-abyss"
                    >
                      →
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
            <Reveal delay={270} className="h-full">
              <div className="hero-backdrop relative flex h-full min-h-[16.5rem] flex-col overflow-hidden rounded-3xl p-6 text-white sm:p-8">
                <div className="relative">
                  <p className="eyebrow-light">Not sure?</p>
                  <p className="mt-6 font-display text-[1.9rem] leading-tight">
                    Tell us what you are planning.
                  </p>
                  <p className="mt-3 text-[0.95rem] leading-7 text-mist">
                    We will help you find the right starting point.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-saffron px-6 py-3 text-sm font-bold text-abyss transition hover:-translate-y-0.5 hover:bg-saffron-soft"
                  >
                    Start here <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- practice areas */}
      <section className="hero-backdrop relative overflow-hidden py-28 text-white sm:py-36">
        <div className="wrap relative">
          <SectionHead
            tone="dark"
            align="center"
            eyebrow="Practice areas"
            title="Five areas. One coordinated plan."
            text="Start with what matters now. When decisions affect each other — as career, status, money and family decisions usually do — your plan keeps them connected."
          />
          <div className="grid gap-5 lg:grid-cols-6">
            {order.map((pillar, index) => {
              const pillarServices = servicesByPillar(pillar);
              const span = index < 2 ? "lg:col-span-3" : "lg:col-span-2";
              return (
                <Reveal key={pillar} delay={(index % 3) * 100} className={`${span} h-full`}>
                  <section
                    id={pillar === "media" ? "pr-services" : undefined}
                    aria-labelledby={`home-${pillar}-title`}
                    className="glass-panel group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[2rem] p-8 transition duration-500 hover:border-saffron/40 sm:p-10"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-saffron/0 blur-3xl transition duration-700 group-hover:bg-saffron/20"
                    />
                    <div className="relative flex items-start justify-between gap-4">
                      <IconTile name={pillarIcon(pillar)} tone="saffron" size="lg" />
                      <span className="font-display text-2xl italic text-white/30">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <a
                      href={pillars[pillar].href}
                      className="relative mt-9 block text-[0.68rem] font-bold uppercase tracking-[0.22em] text-saffron-soft hover:underline hover:underline-offset-4"
                    >
                      {pillars[pillar].label}
                    </a>
                    <h3 id={`home-${pillar}-title`} className="relative mt-4 font-display text-4xl leading-[1.05] text-white sm:text-[2.6rem]">
                      {pillars[pillar].title}
                    </h3>
                    <p className="relative mt-4 max-w-xl text-[0.98rem] leading-7 text-mist">{pillars[pillar].text}</p>
                    <ul className="relative mt-9 divide-y divide-white/[0.09] border-t border-white/[0.09]">
                      {pillarServices.map((service) => (
                        <li key={service.slug}>
                          <Link
                            href={`/services/${service.slug}`}
                            className="group/item flex min-h-14 items-center justify-between gap-4 py-3.5"
                          >
                            <span className="font-semibold text-white transition-colors group-hover/item:text-saffron-soft">
                              {service.name}
                            </span>
                            <span
                              aria-hidden="true"
                              className="shrink-0 text-saffron-soft transition-transform duration-300 group-hover/item:translate-x-1.5"
                            >
                              →
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {pillar === "media" && (
                      <div className="relative mt-8 space-y-4">
                        {mediaHighlights.map((item) => (
                          <p key={item.title} className="text-sm leading-6 text-mist">
                            <span className="font-bold text-white">{item.title}.</span> {item.text}
                          </p>
                        ))}
                      </div>
                    )}
                    <a
                      href={pillars[pillar].href}
                      className="relative mt-auto inline-flex min-h-11 items-center gap-2 pt-9 text-sm font-bold text-saffron-soft hover:underline hover:underline-offset-4"
                    >
                      Explore this area <span aria-hidden="true">→</span>
                    </a>
                  </section>
                </Reveal>
              );
            })}
          </div>
          <p className="mx-auto mt-12 max-w-3xl text-center text-sm leading-6 text-mist/85">
            Media outlets control editorial decisions and publication. Any paid placements will be
            clearly identified; coverage is not guaranteed.
          </p>
        </div>
      </section>

      {/* --------------------------------------------------------- process */}
      <section className="light-backdrop py-28 sm:py-36">
        <div className="wrap">
          <SectionHead
            eyebrow="How we work"
            title="From first call to a plan you can follow."
            text="A clear process, written next steps, and licensed professionals for the parts that require them."
          />
          <Reveal>
            <ProcessTimeline steps={steps} />
          </Reveal>
          <div className="mt-24 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="bg-panel p-8">
                <p className="font-display text-[1.55rem] leading-snug text-navy-deep">{value.title}</p>
                <p className="mt-3 text-[0.95rem] leading-7 text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- people / trust */}
      <section className="border-y border-line bg-ivory/60 py-28 sm:py-36">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              eyebrow="People behind the plan"
              title="Named leadership. Accountable for your plan."
              text="You will know who is coordinating your work — and which licensed professionals handle legal, investment, tax and property matters."
            />
            <Link href="/about" className="link-arrow mb-14 sm:mb-20">
              Meet the team <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 xl:grid-cols-5">
            {people.map((person, index) => (
              <Reveal key={person.name} delay={index * 100}>
                <article className="group">
                  <div className="overflow-hidden rounded-[2rem] shadow-card">
                    <Image
                      src={person.photo}
                      alt={person.alt}
                      width={720}
                      height={900}
                      className={`aspect-[4/5] w-full bg-ivory object-cover transition duration-700 group-hover:scale-[1.04] ${person.position}`}
                    />
                  </div>
                  <h3 className="mt-7 font-display text-[1.65rem] leading-tight text-navy-deep">{person.name}</h3>
                  <p className="eyebrow mt-2.5">{person.role}</p>
                  <p className="mt-3.5 text-[0.95rem] leading-7 text-muted">{person.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-20 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
            {partners.map((partner) => (
              <div key={partner.area} className="bg-paper p-8">
                <p className="flex items-center gap-2.5 text-[0.72rem] font-bold uppercase tracking-[0.18em] text-navy-deep">
                  <Icon name="shield" className="h-4 w-4 text-saffron-ink" />
                  {partner.area}
                </p>
                <p className="mt-3.5 text-sm leading-6 text-muted">{partner.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- pricing teaser */}
      <section className="hero-backdrop relative overflow-hidden py-28 text-white sm:py-36">
        <div className="wrap relative">
          <SectionHead
            tone="dark"
            align="center"
            eyebrow="Pricing"
            title="A clear place to start."
            text="Pricing depends on scope. We confirm the recommended package, fees and next steps before you commit."
          />
          <div className="grid gap-5 lg:grid-cols-3">
            {plans.slice(0, 3).map((plan, index) => (
              <Reveal key={plan.key} delay={index * 110} className="h-full">
                <article
                  className={`relative flex h-full flex-col rounded-[2rem] p-9 transition duration-500 hover:-translate-y-1.5 sm:p-10 ${
                    index === 1
                      ? "glass-panel glow-edge"
                      : "border border-white/[0.12] bg-white/[0.04] hover:border-white/25"
                  }`}
                >
                  {index === 1 && (
                    <span className="absolute -top-3.5 left-9 rounded-full bg-saffron px-3.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-abyss">
                      Ongoing partnership
                    </span>
                  )}
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-saffron-soft">{plan.name}</p>
                  <p className="mt-6 font-display text-5xl leading-none text-white">{plan.price}</p>
                  <p className="mt-2.5 text-sm text-mist">{plan.unit}</p>
                  <p className="mt-6 text-[0.98rem] leading-7 text-mist">{plan.desc}</p>
                  <ul className="mt-8 space-y-3.5 border-t border-white/[0.09] pt-8 text-[0.95rem] text-mist">
                    {plan.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-saffron-soft" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {plan.fine && <p className="mt-6 text-xs leading-5 text-mist/80">{plan.fine}</p>}
                  <div className="mt-auto pt-10">
                    <Link
                      href={`/pricing#plan-${plan.key}`}
                      className={`inline-flex min-h-[3.2rem] w-full items-center justify-center rounded-full px-7 py-3 text-sm font-bold transition duration-300 hover:-translate-y-0.5 ${
                        index === 1
                          ? "bg-gradient-to-b from-saffron-soft to-saffron text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)]"
                          : "border border-white/25 text-white hover:border-white/50 hover:bg-white/[0.07]"
                      }`}
                    >
                      See this package
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-12 text-center">
            <Link href="/pricing" className="inline-flex min-h-11 items-center gap-2 font-bold text-saffron-soft hover:underline hover:underline-offset-4">
              Compare all {plans.length} packages <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------------- faq */}
      <section className="light-backdrop py-28 sm:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHead eyebrow="FAQ" title="Questions people ask first." />
            <p className="-mt-8 max-w-md text-lg leading-8 text-muted">
              Straight answers about what NRI360 does, what licensed partners do, and how your
              information is handled.
            </p>
          </div>
          <Reveal delay={120}>
            <FaqList items={generalFaqs} />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Start with the decision in front of you."
        text="Tell us what you are planning. We will review your profile and reply within one business day."
      />

      {/* Mobile consultation shortcut; spacer keeps it from covering the footer end. */}
      <div aria-hidden="true" className="h-20 bg-abyss lg:hidden" />
      <div className="fixed inset-x-4 bottom-4 z-40 lg:hidden">
        <Link
          href="/contact"
          className="flex min-h-14 items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-6 py-3 text-sm font-bold text-abyss shadow-[0_24px_48px_-16px_rgb(242_106_33/80%)] ring-1 ring-abyss/10"
        >
          Book a consultation
        </Link>
      </div>
    </>
  );
}
