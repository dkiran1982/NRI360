import { z } from "zod";

import { catalogServices, catalogVerticals, serviceFormLabel, serviceName, type IntakeMore } from "@/lib/catalog";

/** The booking form's service checklist: one group per vertical, in catalog order. Built from catalog/catalog.json. */
export const serviceGroups: { group: string; options: { value: string; label: string; more?: IntakeMore }[] }[] = catalogVerticals
  .map((vertical) => ({
    group: vertical.label,
    options: catalogServices
      .filter((service) => service.vertical === vertical.key)
      .map((service) => ({ value: service.slug, label: serviceFormLabel(service), more: service.more })),
  }))
  .filter((group) => group.options.length > 0);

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
  "community-media-services": "Clarify the story and audience, then prepare press materials and plan outreach to suitable outlets; coverage is decided by the outlets.",
  "personality-building-services": "Take stock of your strengths and goals, then shape a clear story and a realistic visibility plan.",
  "pr-and-digital-marketing": "Define your audience and goals, then choose suitable digital channels, content and measures.",
  "branding-strategies": "Describe the business and who it serves, then outline positioning, messages and a brand guide.",
  "research-academic-projects": "Describe your interests and current level, then outline a focused project scope, a mentor outreach plan and realistic milestones; the work and authorship stay yours.",
  "ivy-league-pathway": "Share your current level, interests and target schools, then outline a long-term plan for academics, activities, testing and applications; admission is never guaranteed and the work stays yours.",
  admissions: "Confirm your program goals and intake, then organize a school shortlist and application timeline.",
  "wealth-management": "Map your US and India financial goals and accounts; a registered adviser handles investment advice.",
  "financial-advocacy": "Define the unresolved account, transfer, or claim and organize the follow-up needed to address it.",
  "financial-management": "List the accounts or tax-coordination questions; qualified tax professionals handle tax advice and filings.",
  "tax-filing-help": "Tell us where you live, earn and own assets; a licensed tax professional gives tax advice and prepares your returns.",
  "property-rental": "Confirm the property location and rental needs, then check local service availability and next steps.",
  "property-buy": "Clarify your location, property requirements, and timing, then confirm local availability and process.",
  "property-sell": "Outline the property and sale timeline, then coordinate local service availability and professional support.",
  "property-maintenance": "Identify the property, inspection, or maintenance needs and confirm local coverage.",
  "immigration-coordination": "Organize your question, records, and known deadlines; a licensed attorney assesses legal options.",
  "visitor-visa": "Outline travel purpose and timing, then coordinate attorney-led guidance on applicable requirements.",
  "eb1a-profile-orchestration": "Organize achievements and evidence for a planning discussion; a licensed attorney assesses eligibility and legal strategy.",
  "niw-profile-building": "Describe your proposed endeavor and organize your record and evidence for a planning discussion; a licensed attorney assesses eligibility and legal strategy.",
};


/** Human-readable service name for a service slug (falls back to the slug). */
export function serviceLabel(slug: string): string {
  return serviceName(slug);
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
      service: serviceName(service),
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
