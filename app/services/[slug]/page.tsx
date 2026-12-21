import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, CtaBand, FaqList, JsonLd, Notice, PageHero, SectionHead } from "@/components/ui";
import { getService, niwFramework, pillars, services, type CourseTrack } from "@/lib/services";
import { eb1aCriteria, eb1aDisclaimer, eb1aExtraPaths, relevanceLabels } from "@/lib/eb1a";
import { Eb1aSelfCheck } from "@/components/Eb1aSelfCheck";
import { audiences, plans } from "@/lib/content";
import { site } from "@/lib/site";
import { IconTile, StatusJourney, StepFlow, type IconName } from "@/components/visuals";
import { mediaHighlights } from "@/lib/media-highlights";

type Props = { params: Promise<{ slug: string }> };

function CourseTrackIcon({ icon }: { icon: CourseTrack["icon"] }) {
  return (
    <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
      {icon === "ai" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <circle cx="5" cy="6" r="1" />
          <circle cx="19" cy="6" r="1" />
          <circle cx="5" cy="18" r="1" />
          <circle cx="19" cy="18" r="1" />
          <path d="m9.8 9.8-4-3m8.4 3 4-3m-8.4 4.4-4 3m8.4-3 4 3" />
        </>
      )}
      {icon === "cloud" && (
        <>
          <path d="M7 18h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 7 9a4.5 4.5 0 0 0 0 9Z" />
          <path d="M12 16v-6m-2.5 2.5L12 10l2.5 2.5" />
        </>
      )}
      {icon === "digital" && (
        <>
          <path d="M4 19h16M6 16l4-4 3 2 5-7" />
          <path d="M14.5 7H18v3.5" />
        </>
      )}
    </svg>
  );
}

const immigrationStatusPaths = [
  {
    from: "H-1B job loss",
    to: "Attorney review",
    title: "Job loss or an approaching status deadline",
    text: "Contact a licensed immigration attorney promptly. Available options and deadlines depend on your individual situation.",
  },
  {
    from: "STEM OPT",
    to: "Day 1 CPT?",
    title: "Considering another study program",
    text: "Before enrolling or working, ask your school's international student office and attorney about program eligibility, status timing and work authorization.",
  },
  {
    from: "H-1B",
    to: "F-1 student",
    title: "Moving from work to study",
    text: "Discuss admission, change-of-status timing and any effect on work authorization with your attorney before changing plans.",
  },
  {
    from: "H-1B",
    to: "H-4",
    title: "Exploring dependent status",
    text: "After a job or family change, counsel can assess whether H-4 may fit and explain any separate work-authorization requirements.",
  },
  {
    from: "H-4",
    to: "H-1B petition",
    title: "Considering an employer-sponsored role",
    text: "Discuss employer sponsorship, eligibility, petition timing and work authorization with a licensed attorney before beginning work.",
  },
  {
    from: "H-1B",
    to: "O-1",
    title: "Exploring O-1 classification",
    text: "O-1 has specific eligibility criteria. A licensed attorney can assess your evidence and whether this route fits your circumstances.",
  },
] as const;

const eb1aProfileStages = [
  {
    title: "Map your achievements",
    text: "Start with your real work, recognition and the evidence already available to document it.",
    icon: "record",
  },
  {
    title: "Build a sustained record",
    text: "Plan authentic contributions and recognition, and document their context and impact over time.",
    icon: "recognition",
  },
  {
    title: "Prepare for attorney review",
    text: "Organize a coherent evidence record for your licensed attorney to assess and use in legal strategy.",
    icon: "review",
  },
] as const;

function Eb1aStageIcon({ icon }: { icon: typeof eb1aProfileStages[number]["icon"] }) {
  return (
    <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
      {icon === "record" && (
        <>
          <path d="M7 3h7l4 4v14H7z" />
          <path d="M14 3v5h5M10 13h5M10 17h5" />
        </>
      )}
      {icon === "recognition" && (
        <>
          <path d="m12 3 2.7 5.4 6 .9-4.3 4.2 1 5.9-5.4-2.8-5.4 2.8 1-5.9-4.3-4.2 6-.9L12 3Z" />
          <path d="M9 19v2l3-1.5 3 1.5v-2" />
        </>
      )}
      {icon === "review" && (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5M8 11l1.8 1.8L13.5 9" />
        </>
      )}
    </svg>
  );
}

const propertyJourneys = [
  {
    title: "Buy with local support",
    text: "Clarify your needs, coordinate property searches and visits, and track next steps. An independent lawyer handles title and legal review.",
    icon: "buy",
  },
  {
    title: "Rent with less friction",
    text: "Prepare a listing, coordinate tenant search and lease follow-up, and keep rent and renewal details organized.",
    icon: "rent",
  },
  {
    title: "Manage from abroad",
    text: "Arrange inspections, photo updates and maintenance follow-up, with owner approvals agreed before work begins.",
    icon: "manage",
  },
  {
    title: "Sell with a clear plan",
    text: "Coordinate local market input, listing, visits, offer follow-up and a closing checklist with the local partner.",
    icon: "sell",
  },
] as const;

function PropertyJourneyIcon({ icon }: { icon: typeof propertyJourneys[number]["icon"] }) {
  return (
    <svg aria-hidden="true" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
      {icon === "buy" && (
        <>
          <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6" />
          <circle cx="18" cy="6" r="3" />
          <path d="M18 4.5v3M16.5 6h3" />
        </>
      )}
      {icon === "rent" && (
        <>
          <circle cx="8" cy="15" r="4" />
          <path d="m11 12 8-8 2 2-2 2 2 2-3 3-2-2-2 2M8 15h.01" />
        </>
      )}
      {icon === "manage" && (
        <>
          <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6" />
          <path d="m16 5 2-2m-2 2 2 2" />
        </>
      )}
      {icon === "sell" && (
        <>
          <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6" />
          <path d="M14 11h6m-2-2 2 2-2 2" />
        </>
      )}
    </svg>
  );
}

const financialManagementAreas = [
  {
    title: "Accounts and status",
    text: "Organize US and India accounts, then coordinate NRE, NRO or FCNR questions and paperwork with your bank.",
    icon: "accounts",
  },
  {
    title: "Transfers and repatriation",
    text: "Keep supporting documents, bank follow-ups and transfer timelines together. Your bank and tax professional confirm requirements.",
    icon: "transfers",
  },
  {
    title: "Reporting calendar",
    text: "Track document requests and dates for CPA or Enrolled Agent review, including FBAR or Form 8938 when applicable.",
    icon: "reporting",
  },
  {
    title: "Household cash flow",
    text: "Bring recurring expenses and planned transfers across both countries into one practical view.",
    icon: "cashflow",
  },
] as const;

function FinancialManagementIcon({ icon }: { icon: typeof financialManagementAreas[number]["icon"] }) {
  return (
    <svg aria-hidden="true" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
      {icon === "accounts" && (
        <>
          <path d="m3 9 9-6 9 6M4 10h16M5 10v9m4-9v9m6-9v9m4-9v9M3 20h18" />
          <circle cx="12" cy="7" r="1" />
        </>
      )}
      {icon === "transfers" && (
        <>
          <path d="M4 8h15l-3-3m4 11H5l3 3" />
          <circle cx="6" cy="8" r="1.5" />
          <circle cx="18" cy="16" r="1.5" />
        </>
      )}
      {icon === "reporting" && (
        <>
          <path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6" />
          <path d="m9 8 1 1 2-2" />
        </>
      )}
      {icon === "cashflow" && (
        <>
          <path d="M4 20h16M6 16l4-4 3 2 5-7m-3 0h3v3" />
          <circle cx="6" cy="16" r="1" />
          <circle cx="10" cy="12" r="1" />
          <circle cx="13" cy="14" r="1" />
        </>
      )}
    </svg>
  );
}

const taxFilingColumns = [
  {
    country: "United States",
    flag: "US",
    text: "Records people commonly gather for a US return. Your tax professional confirms what applies to you.",
    items: [
      "Income statements such as W-2, 1099 and brokerage forms",
      "Bank and investment account statements, including accounts held in India",
      "Records of rental or other income from property",
      "Prior-year returns and any notices received",
    ],
  },
  {
    country: "India",
    flag: "IN",
    text: "Records people commonly gather for an Indian return. Your tax professional confirms what applies to you.",
    items: [
      "Bank statements and interest certificates for NRE, NRO or FCNR accounts",
      "Rental, sale or other property records and TDS certificates",
      "Investment and dividend statements",
      "Prior-year returns, PAN details and any notices received",
    ],
  },
] as const;

const financialAdvocacyStages = [
  {
    title: "Clarify the issue",
    text: "Identify what happened, which institution is involved and what outcome you are asking it to consider.",
    icon: "clarify",
  },
  {
    title: "Build a clean record",
    text: "Organize a timeline, relevant correspondence and a checklist of the documents the institution requests.",
    icon: "organize",
  },
  {
    title: "Coordinate follow-up",
    text: "With your authorization, route questions and status requests through the appropriate institution channels.",
    icon: "followup",
  },
  {
    title: "Track next steps",
    text: "Record replies and open actions, and coordinate a professional referral when advice is needed.",
    icon: "track",
  },
] as const;

function FinancialAdvocacyIcon({ icon }: { icon: typeof financialAdvocacyStages[number]["icon"] }) {
  return (
    <svg aria-hidden="true" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
      {icon === "clarify" && (
        <>
          <path d="M4 5h16v12H9l-5 4z" />
          <path d="M8 9h8m-8 4h5" />
        </>
      )}
      {icon === "organize" && (
        <>
          <path d="M6 3h8l4 4v14H6zM14 3v5h5" />
          <path d="M9 12h6m-6 4h6" />
        </>
      )}
      {icon === "followup" && (
        <>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.5 9A7 7 0 0 1 18 6l2 1m-16 10 2 1a7 7 0 0 0 12.5-3" />
        </>
      )}
      {icon === "track" && (
        <>
          <path d="M4 19h16M6 15l4-4 3 2 5-7m-3 0h3v3" />
          <circle cx="6" cy="15" r="1" />
        </>
      )}
    </svg>
  );
}

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: s.name,
    description: s.summary,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.name} | NRI360`, description: s.summary, url: `/services/${s.slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const plan = plans.find((p) => p.key === s.pricingKey);
  const forWho = audiences.filter((a) => a.services.includes(s.slug));
  const related = services.filter((x) => x.pillar === s.pillar && x.slug !== s.slug);

  return (
    <>
      <PageHero art={s.pillar} eyebrow={pillars[s.pillar].label} title={s.name} text={s.intro}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/contact?service=${s.slug}`}>Get started</ButtonLink>
          {plan && <ButtonLink href="/pricing" variant="ghost">See pricing</ButtonLink>}
        </div>
      </PageHero>

      {s.slug === "eb1a-profile-orchestration" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="The long-term goal"
              title="Build toward a strong final-merits review"
              text="Our ideal goal is a coherent, well-documented profile that supports a strong final-merits determination. We help develop and organize the record; your attorney provides legal analysis, and USCIS makes the decision."
            />
            <div className="grid gap-5 md:grid-cols-3">
              {eb1aProfileStages.map((stage, index) => (
                <article key={stage.title} className="card flex h-full flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-nav/10 text-nav">
                      <Eb1aStageIcon icon={stage.icon} />
                    </div>
                    <p className="eyebrow">Stage {String(index + 1).padStart(2, "0")}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{stage.title}</h3>
                    <p className="text-sm text-muted">{stage.text}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line bg-white p-5 text-sm text-muted">
              This is a preparation goal, not a promise of eligibility or approval. USCIS evaluates each petition on its full record, and only the agency can make the final determination.
            </div>
          </div>
        </section>
      )}

      {s.slug === "property-in-india" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="Property in India"
              title="Local support, with you in control"
              text="From purchase to sale, and every day in between, coordinate the right local tasks without losing visibility or ownership of decisions."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {propertyJourneys.map((journey, index) => (
                <article key={journey.title} className="card flex h-full flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-nav/10 text-nav">
                      <PropertyJourneyIcon icon={journey.icon} />
                    </div>
                    <p className="eyebrow">0{index + 1}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{journey.title}</h3>
                    <p className="text-sm text-muted">{journey.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === "financial-management" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="Across two countries"
              title="One clear view of your financial to-dos"
              text="Coordinate accounts, paperwork, transfer workflows and reporting dates while keeping control of your accounts and decisions."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {financialManagementAreas.map((area, index) => (
                <article key={area.title} className="card flex h-full flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-nav/10 text-nav">
                      <FinancialManagementIcon icon={area.icon} />
                    </div>
                    <p className="eyebrow">0{index + 1}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{area.title}</h3>
                    <p className="text-sm text-muted">{area.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === "tax-filing-help" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="Two countries, one checklist"
              title="Get your records ready before your tax professional asks"
              text="A tax professional of your choice decides what you must file and when. We help you arrive with the documents in order."
            />
            <div className="grid gap-5 md:grid-cols-2">
              {taxFilingColumns.map((col) => (
                <article key={col.country} className="card flex h-full flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl bg-nav/10 font-display text-sm font-bold text-nav">{col.flag}</span>
                    <h3 className="text-lg font-semibold">{col.country}</h3>
                  </div>
                  <p className="text-sm text-muted">{col.text}</p>
                  <ul className="space-y-2 text-sm">
                    {col.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span aria-hidden="true" className="mt-2 h-0.5 w-3 shrink-0 bg-saffron" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="mt-6">
              <Notice>
                Filing requirements, forms and deadlines differ by country and change over time. Always confirm them with a licensed tax professional or the official tax authority; this list is general and is not tax advice.
              </Notice>
            </div>
          </div>
        </section>
      )}

      {s.slug === "financial-advocacy" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="A practical follow-up plan"
              title="Turn a stuck issue into a clear next step"
              text="We help organize what happened, who has been contacted and what comes next. Banks, insurers and other institutions retain decision authority."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {financialAdvocacyStages.map((stage, index) => (
                <article key={stage.title} className="card flex h-full flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-nav/10 text-nav">
                      <FinancialAdvocacyIcon icon={stage.icon} />
                    </div>
                    <p className="eyebrow">0{index + 1}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{stage.title}</h3>
                    <p className="text-sm text-muted">{stage.text}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line bg-white p-5 text-sm text-muted">
              Administrative coordination, not a promise of recovery or resolution. We do not access accounts, request passwords or one-time codes, or receive or move funds.
            </div>
          </div>
        </section>
      )}

      {s.courseTracks && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="Learning tracks"
              title="Choose where you want to grow"
              text="Select a practical path for your next role, a career restart, or a business goal. Each track combines guided learning with hands-on application."
            />
            <div className="grid gap-5 md:grid-cols-3">
              {s.courseTracks.map((track, index) => (
                <article key={track.title} className="card flex h-full flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-nav/10 text-nav">
                      <CourseTrackIcon icon={track.icon} />
                    </div>
                    <p className="eyebrow">Track {String(index + 1).padStart(2, "0")}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">{track.title}</h3>
                    <p className="text-sm text-muted">{track.summary}</p>
                  </div>
                  <ul className="mt-auto flex flex-wrap gap-2">
                    {track.courses.map((course) => <li key={course} className="chip">{course}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === "immigration-coordination" && (
        <section className="border-y border-line bg-panel py-16">
          <div className="wrap">
            <SectionHead
              eyebrow="When plans change"
              title="Common status-change situations"
              text="These pathways are conversation starters for a licensed immigration attorney, not recommendations or a determination of eligibility."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {immigrationStatusPaths.map((path) => (
                <article key={`${path.from}-${path.to}`} className="card space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-line bg-panel px-3 py-1.5 text-xs font-semibold">{path.from}</span>
                    <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-saffron-ink" viewBox="0 0 24 24" fill="none">
                      <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                    </svg>
                    <span className="rounded-full bg-nav/10 px-3 py-1.5 text-xs font-semibold text-nav">{path.to}</span>
                  </div>
                  <h3 className="text-lg font-semibold">{path.title}</h3>
                  <p className="text-sm text-muted">{path.text}</p>
                </article>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line bg-white p-5 text-sm text-muted">
              Eligibility, work authorization, filing options and timing are case-specific and may change. Get advice from a licensed immigration attorney before acting.
            </div>
            <p className="mt-6 text-center text-sm text-muted">
              Talk to our immigration coordination team:{" "}
              <a className="font-semibold text-saffron-ink hover:underline" href="tel:+12148920160">+1 (214) 892-0160</a>
            </p>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="wrap grid gap-12 md:grid-cols-[1.1fr_.9fr]">
          <div>
            <h2 className="text-2xl font-semibold">What is included</h2>
            <ul className="mt-6 space-y-3">
              {s.includes.map((i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-0.5 w-3 shrink-0 bg-saffron" />
                  <span>{i}</span>
                </li>
              ))}
            </ul>
            {s.partnerNote && <div className="mt-8"><Notice>{s.partnerNote}</Notice></div>}
          </div>
          <aside className="card space-y-4">
            <h2 className="text-lg font-semibold">Who it is for</h2>
            {forWho.length ? (
              <ul className="space-y-2 text-sm">
                {forWho.map((a) => (
                  <li key={a.slug}><Link className="font-semibold text-saffron-ink hover:underline" href={`/who-we-help/${a.slug}`}>{a.name}</Link></li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Professionals and families living in the US with ties to India.</p>
            )}
            {plan && (
              <div className="border-t border-line pt-4">
                <p className="text-sm text-muted">{plan.name}</p>
                <p className="font-display text-2xl font-bold">{plan.price} <span className="text-sm font-normal text-muted">{plan.unit}</span></p>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead eyebrow="How it works" title="Four steps" />
          <StepFlow
            label="How it works"
            items={s.steps.map((st, i) => ({ ...st, icon: (["compass", "plan", "document", "check"] as IconName[])[i % 4] }))}
          />
        </div>
      </section>

      {s.slug === "community-media-services" && (
        <section className="py-16">
          <div className="wrap">
            <SectionHead eyebrow="Where we focus" title="Media relations, press materials, interviews, podcasts and news coverage" text="Outlets decide what to publish or broadcast, so coverage is never guaranteed. Any paid placement is clearly identified." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {mediaHighlights.map((h) => (
                <article key={h.title} className="card space-y-3">
                  <IconTile name={h.icon} />
                  <h3 className="text-base font-semibold">{h.title}</h3>
                  <p className="text-sm text-muted">{h.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === "immigration-coordination" && (
        <section className="py-16">
          <div className="wrap">
            <SectionHead eyebrow="A common path" title="How immigration status often moves" />
            <StatusJourney />
          </div>
        </section>
      )}

      {s.slug === "eb1a-profile-orchestration" && (
        <>
          <section className="py-16">
            <div className="wrap">
              <SectionHead
                eyebrow="The ten criteria"
                title="What USCIS looks for"
                text="A petition generally shows evidence under at least three of ten criteria, or a single major award, and then the whole record is weighed. Not every criterion fits every field. Your attorney evaluates and files."
              />
              <ol className="grid gap-4 md:grid-cols-2">
                {eb1aCriteria.map((c, i) => (
                  <li key={c.key} className="card space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs text-saffron-ink">{String(i + 1).padStart(2, "0")}</span>
                      <div className="space-y-1">
                        <b className="block">{c.title}</b>
                        <span className="block text-sm text-muted">{c.short}</span>
                      </div>
                    </div>
                    <span className="chip">{relevanceLabels[c.relevance]}</span>
                    <details className="text-sm">
                      <summary className="cursor-pointer font-semibold text-saffron-ink hover:underline">Evidence that may support it</summary>
                      <ul className="mt-2 space-y-1.5 text-muted">
                        {c.evidence.map((e) => (
                          <li key={e} className="flex gap-3">
                            <span aria-hidden="true" className="mt-2 h-0.5 w-3 shrink-0 bg-saffron" />
                            <span>{e}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-muted">The tags are general patterns, not rules. Your attorney decides which criteria suit your occupation and what evidence counts.</p>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {eb1aExtraPaths.map((x) => (
                  <article key={x.title} className="rounded-xl border border-line bg-panel p-5">
                    <h3 className="text-base font-semibold">{x.title}</h3>
                    <p className="mt-2 text-sm text-muted">{x.text}</p>
                  </article>
                ))}
              </div>
              <p className="mt-6 text-sm">
                Want the full list with evidence examples? Read the{" "}
                <Link href="/resources/eb1a-evidence-checklist" className="font-semibold text-saffron-ink hover:underline">EB-1A evidence checklist</Link>.
              </p>
            </div>
          </section>

          <section id="self-check" className="scroll-mt-24 border-y border-line bg-panel py-16">
            <div className="wrap">
              <SectionHead
                eyebrow="Self-check"
                title="Where do you stand today?"
                text="Tick the areas where you already have documents to show for it. You get a plain-language reading and the areas that are often worth building next."
              />
              <Eb1aSelfCheck />
              <div className="mt-6"><Notice>{eb1aDisclaimer}</Notice></div>
            </div>
          </section>
        </>
      )}

      {s.slug === "niw-profile-building" && (
        <section className="py-16">
          <div className="wrap">
            <SectionHead eyebrow="The three-part test" title="What USCIS weighs in an NIW" text="We organize your evidence around these questions. Your attorney analyzes them and decides if and how to file; USCIS makes the decision." />
            <ol className="grid gap-x-8 sm:grid-cols-3">
              {niwFramework.map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-3 text-sm">
                  <span className="font-mono text-xs text-saffron-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span><b className="block">{t}</b><span className="text-muted">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title={`About ${/^(eb-1a|niw)/i.test(s.name) ? s.name : s.name.toLowerCase()}`} />
          <FaqList items={s.faqs} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-16">
          <div className="wrap">
            <h2 className="mb-4 text-lg font-semibold">Related services</h2>
            <div className="flex flex-wrap gap-3">
              {related.map((r) => <ButtonLink key={r.slug} href={`/services/${r.slug}`} variant="outline">{r.name}</ButtonLink>)}
            </div>
          </div>
        </section>
      )}

      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Service", name: s.name, description: s.summary, provider: { "@type": "ProfessionalService", name: site.name, url: site.url }, areaServed: ["US", "IN"], url: `${site.url}/services/${s.slug}` },
            { "@type": "FAQPage", mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />
    </>
  );
}
