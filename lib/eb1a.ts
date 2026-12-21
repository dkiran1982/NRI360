/**
 * EB-1A planning data shared by the service page, the self-assessment, the evidence guide and the contact form.
 * It organizes information for a planning conversation. It is not legal advice and never decides eligibility:
 * a licensed immigration attorney assesses the criteria and USCIS decides the petition.
 */

export type Relevance = "often" | "sometimes" | "arts";

export type Eb1aCriterion = {
  key: string;
  title: string;
  short: string;
  relevance: Relevance;
  /** What documents may support it. Examples only; an attorney decides what counts. */
  evidence: string[];
  /** Plain-language prompt for the self-assessment. */
  prompt: string;
};

export const relevanceLabels: Record<Relevance, string> = {
  often: "Often relevant in science, tech and business",
  sometimes: "Sometimes relevant",
  arts: "Mainly for the arts",
};

export const eb1aCriteria: Eb1aCriterion[] = [
  {
    key: "awards",
    title: "Awards",
    short: "Nationally or internationally recognized prizes or awards for excellence in your field",
    relevance: "sometimes",
    evidence: [
      "The award certificate or notice, and who gave it",
      "The criteria used to select winners and how many people competed",
      "Coverage showing the award's national or international standing",
    ],
    prompt: "I have received a prize or award for excellence in my field",
  },
  {
    key: "memberships",
    title: "Memberships",
    short: "Membership in associations that require outstanding achievement of their members",
    relevance: "sometimes",
    evidence: [
      "The association's bylaws or admission requirements",
      "Your membership letter or certificate",
      "Evidence that experts judge applicants, not just a fee or a job title",
    ],
    prompt: "I belong to an association that admits members for outstanding achievement",
  },
  {
    key: "published-material",
    title: "Published material about you",
    short: "Articles about you and your work in professional publications or major media",
    relevance: "sometimes",
    evidence: [
      "The articles, with date, title, author and the publication's circulation or readership",
      "Evidence that the article is about you and your work, not only a mention",
      "Translations for anything not in English",
    ],
    prompt: "My work has been written about in professional publications or major media",
  },
  {
    key: "judging",
    title: "Judging the work of others",
    short: "Serving as a judge of other people's work in your field or a related one",
    relevance: "often",
    evidence: [
      "Invitations or confirmations to review papers, grants, proposals or applications",
      "Reviewer records from journals, conferences or programs",
      "Evidence of the reviewing body's standing in your field",
    ],
    prompt: "I have reviewed or judged other people's work, such as papers, grants, startups or competitions",
  },
  {
    key: "contributions",
    title: "Original contributions of major significance",
    short: "Original work in your field that has made a major difference",
    relevance: "often",
    evidence: [
      "Independent letters explaining what you did and why it mattered",
      "Citations, adoption, licensing, patents or products that use your work",
      "Evidence of impact outside your own employer",
    ],
    prompt: "My original work has been adopted, cited or used by others beyond my own team",
  },
  {
    key: "scholarly-articles",
    title: "Scholarly articles",
    short: "Authorship of articles in professional or major trade publications or other major media",
    relevance: "often",
    evidence: [
      "The published articles or papers, with the venue's details",
      "Citation records showing how others have used them",
      "Evidence of the venue's standing, such as peer review or readership",
    ],
    prompt: "I have authored articles or papers in professional journals, conferences or major media",
  },
  {
    key: "exhibitions",
    title: "Exhibitions and showcases",
    short: "Display of your work at artistic exhibitions or showcases",
    relevance: "arts",
    evidence: [
      "Exhibition listings or catalogs naming you and the work shown",
      "Evidence of the venue's standing and who attended",
    ],
    prompt: "My artistic work has been displayed at an exhibition or showcase",
  },
  {
    key: "leading-role",
    title: "Leading or critical role",
    short: "A leading or critical role for organizations with a distinguished reputation",
    relevance: "often",
    evidence: [
      "Organization charts and letters describing your role and what depended on it",
      "Evidence of the organization's reputation, such as awards, coverage, funding or customers",
      "Results that came from your leadership",
    ],
    prompt: "I have held a leading or critical role at an organization with a strong reputation",
  },
  {
    key: "high-salary",
    title: "High salary or remuneration",
    short: "Pay that is high compared with others in your field",
    relevance: "sometimes",
    evidence: [
      "Pay records, offer letters and tax documents",
      "Salary survey data for comparable roles, location and experience",
      "Evidence of other significant remuneration, such as equity or bonuses",
    ],
    prompt: "My pay is high compared with others in similar roles",
  },
  {
    key: "commercial-success",
    title: "Commercial success in the performing arts",
    short: "Commercial success in the performing arts",
    relevance: "arts",
    evidence: [
      "Box-office, sales or attendance records",
      "Chart positions, audited receipts or streaming figures",
    ],
    prompt: "I have had commercial success in the performing arts",
  },
];

export const criterionKeys = eb1aCriteria.map((c) => c.key);

/** Things that sit outside the ten-item list but matter to a planning conversation. */
export const eb1aExtraPaths = [
  {
    title: "A single major award",
    text: "Instead of meeting three of the ten criteria, a petition may rely on a one-time achievement, such as a major, internationally recognized award. These are rare, and your attorney will tell you whether this path could apply.",
  },
  {
    title: "Comparable evidence",
    text: "If a criterion does not readily apply to your occupation, regulations allow comparable evidence in its place. Whether that is appropriate in your case is a decision for your attorney.",
  },
  {
    title: "The overall picture",
    text: "Evidence under three criteria is a starting point, not the finish. USCIS also looks at the whole record to decide whether it shows sustained national or international acclaim and that you are among the small percentage at the very top of your field.",
  },
] as const;

export const eb1aDisclaimer =
  "This tool organizes information for a planning conversation. It is not legal advice, does not decide whether you are eligible and does not predict any outcome. A licensed immigration attorney assesses your record, and only USCIS decides a petition.";

export type Assessment = {
  count: number;
  heading: string;
  text: string;
  buildNext: string[];
};

/** Plain-language reading of which areas the person says they have evidence for. Never says "eligible". */
export function readAssessment(selected: string[], majorAward = false): Assessment {
  const picked = new Set(selected.filter((k) => criterionKeys.includes(k)));
  const count = picked.size;
  const buildNext = eb1aCriteria
    .filter((c) => c.relevance === "often" && !picked.has(c.key))
    .map((c) => c.title);

  let heading: string;
  let text: string;
  if (count === 0 && !majorAward) {
    heading = "A good place to begin";
    text = "You have not marked any area yet. That is common at the start. The first step is to take stock of your real work and see what documents already exist.";
  } else if (count < 3 && !majorAward) {
    heading = `You marked ${count} ${count === 1 ? "area" : "areas"}`;
    text = "Many people begin here. A planning conversation can show which areas you could build over time, and which of your existing records are worth organizing now.";
  } else {
    heading = majorAward && count < 3 ? "You mentioned a major award" : `You marked ${count} areas`;
    text = "This is often the point where people ask an attorney to review their record. The attorney decides whether the evidence is enough and whether the overall picture shows sustained acclaim.";
  }
  return { count, heading, text, buildNext };
}

/** Keys come from the contact link; anything unknown is dropped so no free text can ride along. */
export function parseEvidenceParam(value: string | undefined): string[] {
  if (!value) return [];
  return [...new Set(value.split(",").map((s) => s.trim()).filter((k) => criterionKeys.includes(k)))];
}

export function assessmentMessage(keys: string[], majorAward = false): string {
  const titles = eb1aCriteria.filter((c) => keys.includes(c.key)).map((c) => c.title);
  if (!titles.length && !majorAward) return "";
  const lines = ["From the EB-1A self-check on your website. I marked these areas:"];
  for (const t of titles) lines.push(`- ${t}`);
  if (majorAward) lines.push("- A major award");
  lines.push("", "I understand this is not legal advice and does not decide eligibility.");
  return lines.join("\n");
}
