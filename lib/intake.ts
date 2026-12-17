import { z } from "zod";

export const serviceGroups: { group: string; options: { value: string; label: string; more?: "eb1a" | "niw" | "research" | "ivy" | "admissions" | "property" }[] }[] = [
  {
    group: "Career Orchestration & Professional Growth",
    options: [
      { value: "career-orchestration", label: "Career orchestration" },
      { value: "training-and-job-search", label: "Training and job search" },
    ],
  },
  {
    group: "Community Media & Publicity",
    options: [{ value: "pr-and-digital-marketing", label: "PR and digital marketing" }],
  },
  {
    group: "Education & Admissions",
    options: [
      { value: "admissions", label: "Undergraduate, master's, and PhD admissions", more: "admissions" },
      { value: "research-academic-projects", label: "Research and academic projects", more: "research" },
      { value: "ivy-league-pathway", label: "Pathway to Ivy League and top universities", more: "ivy" },
    ],
  },
  {
    group: "Wealth & Property Services",
    options: [
      { value: "wealth-management", label: "Wealth management (registered adviser partner)" },
      { value: "financial-advocacy", label: "Financial advocacy" },
      { value: "financial-management", label: "NRI accounts and tax coordination (CPA partner)" },
      { value: "property-rental", label: "Rental management", more: "property" },
      { value: "property-buy", label: "Buying a property", more: "property" },
      { value: "property-sell", label: "Selling a property", more: "property" },
      { value: "property-maintenance", label: "Maintenance and inspections", more: "property" },
    ],
  },
  {
    group: "Immigration & Global Mobility",
    options: [
      { value: "immigration-coordination", label: "Immigration coordination (attorney-led)" },
      { value: "visitor-visa", label: "B1/B2 visitor visa coordination (attorney-led)" },
      { value: "eb1a-profile-orchestration", label: "EB-1A Profile Orchestration", more: "eb1a" },
      { value: "niw-profile-building", label: "NIW Profile Building (green card, national interest waiver)", more: "niw" },
    ],
  },
];

export const allServiceValues = serviceGroups.flatMap((g) => g.options.map((o) => o.value));

export const statuses = [
  "F-1 / OPT / STEM OPT", "H-1B", "H-4 / H-4 EAD", "L-1", "J-1", "O-1", "B1 / B2",
  "Green card holder", "US citizen", "Living in India", "Other",
] as const;

const optional = (max: number) => z.string().trim().max(max).optional().default("");

export const intakeSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a phone or WhatsApp number").pipe(z.string().max(40)),
  contactPref: z.enum(["WhatsApp", "Phone call", "Email"]).default("WhatsApp"),
  city: optional(120),
  status: z.enum(statuses).default("Other"),
  services: z.array(z.string().refine((v) => allServiceValues.includes(v))).min(1, "Pick at least one service").max(20),
  eb1aField: optional(120),
  eb1aDegree: optional(40),
  niwField: optional(120),
  niwStage: optional(40),
  resArea: optional(120),
  resLevel: optional(40),
  ivyLevel: optional(40),
  ivyFocus: optional(120),
  admLevel: optional(40),
  admIntake: optional(40),
  admField: optional(120),
  propCity: optional(120),
  propType: optional(60),
  urgency: optional(60),
  source: optional(60),
  plan: optional(40),
  message: optional(3000),
  consentContact: z.literal(true, { message: "Please agree to be contacted" }),
  consentLegal: z.literal(true, { message: "Please confirm you understand NRI360 is not a law firm" }),
  website: z.string().max(0).optional().default(""), // honeypot: must stay empty
});

export type Intake = z.infer<typeof intakeSchema>;

export type ProfileApproachCriteria = Pick<
  Intake,
  "services" | "status" | "urgency" | "admLevel" | "admIntake" | "admField" | "propCity" | "propType" | "eb1aField" | "niwField" | "resArea" | "ivyFocus"
>;

export type ProfileApproach = {
  steps: { service: string; action: string }[];
  timing: string;
  context: string;
  focus: string[];
};

const serviceApproaches: Record<string, string> = {
  "career-orchestration": "Clarify your target role and priorities, then map them into practical career milestones.",
  "training-and-job-search": "Identify skill gaps, choose relevant project work, and outline a focused job-search plan.",
  "pr-and-digital-marketing": "Define your audience and visibility goals, then choose suitable channels and content.",
  "research-academic-projects": "Describe your interests and current level, then outline a focused project scope, a mentor outreach plan and realistic milestones; the work and authorship stay yours.",
  "ivy-league-pathway": "Share your current level, interests and target schools, then outline a long-term plan for academics, activities, testing and applications; admission is never guaranteed and the work stays yours.",
  admissions: "Confirm your program goals and intake, then organize a school shortlist and application timeline.",
  "wealth-management": "Map your US and India financial goals and accounts; a registered adviser handles investment advice.",
  "financial-advocacy": "Define the unresolved account, transfer, or claim and organize the follow-up needed to address it.",
  "financial-management": "List the accounts or tax-coordination questions; qualified tax professionals handle tax advice and filings.",
  "property-rental": "Confirm the property location and rental needs, then check local service availability and next steps.",
  "property-buy": "Clarify your location, property requirements, and timing, then confirm local availability and process.",
  "property-sell": "Outline the property and sale timeline, then coordinate local service availability and professional support.",
  "property-maintenance": "Identify the property, inspection, or maintenance needs and confirm local coverage.",
  "immigration-coordination": "Organize your question, records, and known deadlines; a licensed attorney assesses legal options.",
  "visitor-visa": "Outline travel purpose and timing, then coordinate attorney-led guidance on applicable requirements.",
  "eb1a-profile-orchestration": "Organize achievements and evidence for a planning discussion; a licensed attorney assesses eligibility and legal strategy.",
  "niw-profile-building": "Describe your proposed endeavor and organize your record and evidence for a planning discussion; a licensed attorney assesses eligibility and legal strategy.",
};

const serviceLabels = new Map(
  serviceGroups.flatMap((group) => group.options.map((option) => [option.value, option.label] as const)),
);

/** Human-readable service name for a service slug (falls back to the slug). */
export function serviceLabel(slug: string): string {
  return serviceLabels.get(slug) ?? slug;
}

export function getProfileApproach(criteria: ProfileApproachCriteria): ProfileApproach {
  const focus: string[] = [];

  if (criteria.admLevel || criteria.admIntake || criteria.admField) {
    focus.push(
      `Admissions focus: ${[criteria.admLevel, criteria.admIntake, criteria.admField].filter(Boolean).join(" · ")}`,
    );
  }
  if (criteria.eb1aField) focus.push(`EB-1A field: ${criteria.eb1aField}`);
  if (criteria.ivyFocus) focus.push(`Target schools and interests: ${criteria.ivyFocus}`);
  if (criteria.resArea) focus.push(`Research interest: ${criteria.resArea}`);
  if (criteria.niwField) focus.push(`NIW field and endeavor: ${criteria.niwField}`);
  if (criteria.propCity || criteria.propType) {
    focus.push(`Property focus: ${[criteria.propType, criteria.propCity].filter(Boolean).join(" · ")}`);
  }

  return {
    steps: criteria.services.map((service) => ({
      service: serviceLabels.get(service) ?? service,
      action: serviceApproaches[service] ?? "Review your goals and identify practical next steps.",
    })),
    timing: criteria.urgency.startsWith("Urgent")
      ? "You marked this request as urgent. Share any specific deadline during follow-up so it can be considered."
      : criteria.urgency
        ? `Your requested timeline (${criteria.urgency}) is noted for the follow-up.`
        : "Your preferred timing will help guide the follow-up.",
    context: `Your current status (${criteria.status}) is included as background for coordination; it does not determine eligibility.`,
    focus,
  };
}

// Patterns we never want stored: SSN, long digit runs (card or account numbers), passport-like ids.
const sensitive = [/\b\d{3}-\d{2}-\d{4}\b/, /\b(?:\d[ -]?){13,19}\b/, /\bA\d{8,9}\b/i];
export const looksSensitive = (text: string) => sensitive.some((re) => re.test(text));
