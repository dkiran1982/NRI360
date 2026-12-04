import { z } from "zod";

export const serviceGroups: { group: string; options: { value: string; label: string; more?: "eb1a" | "admissions" | "property" }[] }[] = [
  {
    group: "Career Orchestration & Professional Growth",
    options: [
      { value: "career-orchestration", label: "Career orchestration" },
      { value: "training-and-job-search", label: "Training and job search" },
      { value: "pr-and-digital-marketing", label: "PR and digital marketing" },
    ],
  },
  {
    group: "Education & Admissions",
    options: [
      { value: "admissions", label: "Undergraduate, master's, and PhD admissions", more: "admissions" },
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

// Patterns we never want stored: SSN, long digit runs (card or account numbers), passport-like ids.
const sensitive = [/\b\d{3}-\d{2}-\d{4}\b/, /\b(?:\d[ -]?){13,19}\b/, /\bA\d{8,9}\b/i];
export const looksSensitive = (text: string) => sensitive.some((re) => re.test(text));
