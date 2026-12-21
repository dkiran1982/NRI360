import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, CtaBand, Notice, PageHero, SectionHead } from "@/components/ui";
import { eb1aCriteria, eb1aDisclaimer, eb1aExtraPaths, relevanceLabels } from "@/lib/eb1a";

export const metadata: Metadata = {
  title: "EB-1A evidence checklist",
  description: "A plain-language guide to the ten EB-1A criteria and the kinds of evidence that may support each, for planning a conversation with your immigration attorney.",
  alternates: { canonical: "/resources/eb1a-evidence-checklist" },
};

const habits = [
  { title: "Date and source everything", text: "Keep the original document, who issued it and when. Evidence that cannot be traced is hard to use." },
  { title: "Show the standing, not only the item", text: "A certificate or article means more when you can also show the awarding body, publication or organization's reputation." },
  { title: "Prefer independent voices", text: "Letters and coverage from people who are not your close colleagues or employer carry a different weight than your own statements." },
  { title: "Show impact, with numbers where you can", text: "Citations, users, revenue, adoption or scale help explain why the work mattered." },
  { title: "Translate what is not in English", text: "Certified translations travel with the original document." },
] as const;

const cautions = [
  "Everything you document must be real. Do not buy awards, memberships, publications or reviews to fill a gap; that can harm a case and your future filings.",
  "Be careful with pay-to-join associations and pay-to-publish venues. Ask your attorney how they are likely to be viewed.",
  "Do not share passport numbers, A-numbers, SSNs or bank details with us. Your attorney will request what they need securely.",
] as const;

export default function Eb1aEvidenceChecklist() {
  return (
    <>
      <PageHero
        art="resources"
        eyebrow="Resources"
        title="EB-1A evidence checklist"
        text="A plain-language inventory of the ten criteria and the kinds of evidence that may support each. Use it to take stock before you speak with an immigration attorney."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/services/eb1a-profile-orchestration#self-check">Try the self-check</ButtonLink>
          <ButtonLink href="/services/eb1a-profile-orchestration" variant="ghost">About EB-1A Profile Orchestration</ButtonLink>
        </div>
      </PageHero>

      <section className="py-16">
        <div className="wrap space-y-6">
          <SectionHead
            eyebrow="How to use this"
            title="Take stock, then talk to your attorney"
            text="Go through the ten areas and note what documents you already have. Gaps are normal; they show where a plan could focus. Which criteria apply to you, and what counts as evidence, is a legal question for your attorney."
          />
          <Notice>{eb1aDisclaimer}</Notice>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead
            eyebrow="Checklist"
            title="The ten criteria and evidence that may support them"
            text="A petition generally shows evidence under at least three, or a single major award. The examples are illustrations, not a promise that any item will be enough."
          />
          <ol className="space-y-5">
            {eb1aCriteria.map((c, i) => (
              <li key={c.key} id={c.key} className="card scroll-mt-24 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="font-mono text-xs text-saffron-ink">{String(i + 1).padStart(2, "0")}</span>
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold">{c.title}</h3>
                      <p className="text-sm text-muted">{c.short}</p>
                    </div>
                  </div>
                  <span className="chip">{relevanceLabels[c.relevance]}</span>
                </div>
                <ul className="space-y-2 text-sm">
                  {c.evidence.map((e) => (
                    <li key={e} className="flex gap-3">
                      <span aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0 rounded-sm border border-navy/40" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="Beyond the ten" title="Other parts of the picture" />
          <div className="grid gap-4 md:grid-cols-3">
            {eb1aExtraPaths.map((x) => (
              <article key={x.title} className="card space-y-2">
                <h3 className="text-base font-semibold">{x.title}</h3>
                <p className="text-sm text-muted">{x.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-16">
        <div className="wrap grid gap-12 md:grid-cols-2">
          <div>
            <SectionHead eyebrow="Good habits" title="Keep your evidence usable" />
            <ul className="space-y-4">
              {habits.map((h) => (
                <li key={h.title}>
                  <b className="block text-sm">{h.title}</b>
                  <span className="text-sm text-muted">{h.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHead eyebrow="Honest cautions" title="What to avoid" />
            <ul className="space-y-4 text-sm text-muted">
              {cautions.map((c) => (
                <li key={c} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-0.5 w-3 shrink-0 bg-saffron" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="wrap text-sm text-muted">
          NRI360 is not a law firm and does not give immigration legal advice, determine eligibility or file petitions. Requirements and policy change; confirm current rules with a licensed immigration attorney. See also{" "}
          <Link href="/services/niw-profile-building" className="font-semibold text-saffron-ink hover:underline">NIW Profile Building</Link>{" "}
          if you are weighing a different route.
        </div>
      </section>

      <CtaBand title="Want help organizing your record?" text="Tell us where you are today. We will plan the next steps with you and organize your evidence for your attorney." />
    </>
  );
}
