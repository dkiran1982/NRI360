export type Audience = {
  slug: string;
  name: string;
  summary: string;
  intro: string;
  challenges: string[];
  services: string[];
};

export const audiences: Audience[] = [
  {
    slug: "f1-students",
    name: "F-1 students and OPT",
    summary: "From admission to your first US job, with a plan for skills, search and timing.",
    intro:
      "Your student years go fast. The choices you make about programs, skills and your first job shape everything that follows. We help you plan them together.",
    challenges: [
      "Choosing programs and funding for a master's or PhD",
      "Building skills and real projects employers notice",
      "Finding employers that sponsor",
      "Timing your job search around OPT and STEM OPT, with your attorney",
    ],
    services: ["admissions", "ivy-league-pathway", "research-academic-projects", "training-and-job-search", "career-orchestration", "immigration-coordination"],
  },
  {
    slug: "h1b-professionals",
    name: "H-1B professionals",
    summary: "Grow your career, protect your status and build wealth in two countries.",
    intro:
      "On H-1B, every career move touches your status and your green card process. We plan your career, your money and your EB-1A profile together, with attorneys handling the legal side.",
    challenges: [
      "Planning job switches and promotions without risking your status",
      "Building an EB-1A or NIW profile while working full time",
      "Investing across the US and India",
      "Preparing for layoffs and the grace period",
    ],
    services: [
      "career-orchestration",
      "eb1a-profile-orchestration",
      "niw-profile-building",
      "wealth-management",
      "immigration-coordination",
    ],
  },
  {
    slug: "h4-spouses",
    name: "H-4 spouses",
    summary: "Restart or grow your own career, with skills, a plan and support.",
    intro:
      "Many H-4 spouses put careers on hold. We help you rebuild with training, real projects and a job search, coordinated with your attorney on work authorization.",
    challenges: [
      "Restarting a career after a gap",
      "Learning in-demand skills with real projects",
      "Work authorization timing, with your attorney",
      "Building a personal brand and network",
    ],
    services: ["training-and-job-search", "career-orchestration", "personality-building-services", "immigration-coordination"],
  },
  {
    slug: "green-card-holders",
    name: "Green Card holders",
    summary: "Advance your career and coordinate wealth, property and family decisions across two countries.",
    intro:
      "Permanent residence removes many work constraints, but career, money and family decisions still span the US and India. We help you plan the next stage — a stronger role, new skills, and a clear approach to property and wealth — with licensed professionals for regulated advice.",
    challenges: [
      "Choosing the next career move or training track without visa timing pressure",
      "Planning investments and retirement across US and India accounts",
      "Managing, renting or selling property in India from the US",
      "Preparing family and long-term plans as your status evolves",
    ],
    services: ["career-orchestration", "training-and-job-search", "wealth-management", "property-in-india"],
  },
  {
    slug: "us-citizens",
    name: "U.S. citizens",
    summary: "Build new skills while keeping India property, family and cross-border money decisions organized.",
    intro:
      "Citizenship simplifies status, not the two-country picture. We help you grow your career, coordinate property and family responsibilities in India, and keep accounts and reporting organized with qualified tax and investment professionals.",
    challenges: [
      "Reskilling or changing careers with practical, project-based training",
      "Coordinating India property, rent and family paperwork from the US",
      "Keeping US and India accounts, transfers and reporting on one calendar",
      "Planning longer stays in India or an eventual return",
    ],
    services: ["training-and-job-search", "career-orchestration", "property-in-india", "financial-management"],
  },
  {
    slug: "property-owners",
    name: "Families with property in India",
    summary: "Your flat, house or plot in India, managed and protected while you live in the US.",
    intro:
      "Property back home needs tenants, repairs, taxes and paperwork. We manage it through a RERA-registered partner and handle the money side with you.",
    challenges: [
      "Finding and managing reliable tenants",
      "Repairs, inspections and property tax from abroad",
      "Selling, repatriating proceeds and tax",
      "Inheritance and succession paperwork",
    ],
    services: ["property-in-india", "financial-advocacy", "financial-management", "tax-filing-help", "wealth-management"],
  },
  {
    slug: "returning-to-india",
    name: "Returning to India",
    summary: "Plan the move home: status, accounts, savings, career and timing.",
    intro:
      "Moving back is a project with tax, money and career pieces. We plan the timing with you and our partners so the move goes smoothly.",
    challenges: [
      "Residential status (RNOR) and tax timing, with our CPA partner",
      "Converting accounts and moving retirement savings",
      "Selling or keeping US assets",
      "Finding the right role in India",
    ],
    services: ["wealth-management", "financial-management", "tax-filing-help", "career-orchestration", "property-in-india"],
  },
];

export const getAudience = (slug: string) => audiences.find((a) => a.slug === slug);

export type Plan = {
  key: string;
  name: string;
  desc: string;
  price: string;
  unit: string;
  items: string[];
  fine?: string;
  payUrl?: string;
};

export const plans: Plan[] = [
  {
    key: "consultation",
    name: "Strategy consultation",
    desc: "A focused call across your career, money and status.",
    price: "Custom quote",
    unit: "per session",
    items: ["60-minute video or phone call", "Review of your current situation", "Written next-step summary"],
    payUrl: process.env.NEXT_PUBLIC_PAY_CONSULTATION,
  },
  {
    key: "career",
    name: "Career orchestration",
    desc: "Your five-year career plan, with one person accountable for it.",
    price: "Custom quote",
    unit: "per quarter",
    items: ["Assessment and five-year roadmap", "Visa-aware job switch timing", "Coaching sessions and quarterly review"],
    payUrl: process.env.NEXT_PUBLIC_PAY_CAREER,
  },
  {
    key: "eb1a",
    name: "EB-1A Profile Orchestration",
    desc: "A structured program to build the evidence the category asks for.",
    price: "Custom quote",
    unit: "per program",
    items: ["Criteria gap assessment", "Publication, judging and speaking roadmap", "Monthly progress check-ins"],
    fine: "Attorney and USCIS fees are separate and billed directly by the partner law firm.",
    payUrl: process.env.NEXT_PUBLIC_PAY_EB1A,
  },
  {
    key: "niw",
    name: "NIW Profile Building",
    desc: "A structured program to define your proposed endeavor and organize the evidence behind it.",
    price: "Custom quote",
    unit: "per program",
    items: ["Endeavor and evidence gap assessment", "Roadmap of authentic contributions and recommenders", "Monthly progress check-ins"],
    fine: "Attorney and USCIS fees are separate and billed directly by the partner law firm.",
  },
  {
    key: "research",
    name: "Research project mentoring",
    desc: "Plan, carry out and present a research-oriented project that is genuinely your own.",
    price: "Custom quote",
    unit: "per project",
    items: ["Question scoping and project plan", "Mentor and lab outreach strategy", "Regular check-ins and feedback on student-authored drafts"],
    fine: "No guarantee of publication, admission or funding.",
  },
  {
    key: "ivy",
    name: "Ivy pathway program",
    desc: "A long-term, student-led plan for applying to Ivy League and other highly selective universities.",
    price: "Custom quote",
    unit: "per program",
    items: ["Academic, activity and testing roadmap", "School list and application calendar", "Regular check-ins and feedback on student-authored materials"],
    fine: "Admission is never guaranteed. Acceptance rates at these schools are very low.",
  },
  {
    key: "admissions",
    name: "Admissions package",
    desc: "Guidance from program research and application preparation through offer decisions.",
    price: "Custom quote",
    unit: "per cycle",
    items: ["Program shortlist and application calendar", "Feedback on student-authored essays and application materials", "Funding research and offer comparison"],
    payUrl: process.env.NEXT_PUBLIC_PAY_ADMISSIONS,
  },
  {
    key: "property",
    name: "Property care in India",
    desc: "Ongoing management of one property through our RERA-registered partner.",
    price: "Custom quote",
    unit: "per month",
    items: ["Tenant management and rent collection", "Periodic inspections with photos", "Maintenance and property tax follow-up"],
    payUrl: process.env.NEXT_PUBLIC_PAY_PROPERTY,
  },
  {
    key: "advocacy",
    name: "Financial advocacy",
    desc: "A scoped engagement to organize and coordinate follow-up on one financial issue.",
    price: "Custom quote",
    unit: "per case",
    items: ["Issue intake and timeline", "Document and institution follow-up coordination", "Status updates and agreed next-step tracking"],
    fine: "Any fees charged by banks, insurers or professional partners are separate.",
    payUrl: process.env.NEXT_PUBLIC_PAY_ADVOCACY,
  },
];

export const resourceGuides = [
  { slug: "eb1a-evidence-checklist", title: "EB-1A evidence checklist", text: "A plain-language inventory of the ten criteria and the evidence that supports each." },
  { slug: "nri-property-rental-checklist", title: "NRI property rental checklist", text: "Tenants, agreements, rent collection and tax for property in India." },
  { slug: "returning-to-india-timing-guide", title: "Returning to India: the timing guide", text: "RNOR, accounts and savings, with what to ask your CPA." },
  { slug: "h1b-layoff-career-checklist", title: "Layoff on H-1B: the career checklist", text: "Your job search plan during the grace period. Status questions go to your attorney." },
];

export const generalFaqs = [
  {
    q: "Are you a law firm?",
    a: "No. NRI360 provides coordination and organization. Legal advice and representation before USCIS come from licensed immigration attorneys we work with.",
  },
  {
    q: "Can I use only one service?",
    a: "Yes. Many clients start with one service, such as career orchestration or property management, and add others later.",
  },
  {
    q: "Do you give investment advice?",
    a: "Investment advice is provided by our registered investment adviser partner. NRI360 builds the two-country picture, coordinates the plan and handles financial advocacy. Tax filings are handled by a CPA or Enrolled Agent.",
  },
  {
    q: "Do you help NRIs who plan to return to India?",
    a: "Yes. We coordinate residential status (RNOR) timing, account conversion, moving retirement savings and the career side of your move, with our partners.",
  },
  {
    q: "Is my information safe?",
    a: "We collect only what each service needs, never ask for passwords or one-time codes, and share information only with partners you approve.",
  },
];

export const steps = [
  { title: "Consultation", text: "A conversation about your career, education, wealth, property and immigration goals, and what you want the next five years to look like." },
  { title: "Assessment", text: "We review your situation and identify risks, deadlines and opportunities across every relevant practice area." },
  { title: "Your 360 plan", text: "A written plan with steps, owners and dates. Legal, investment and tax items go to licensed professionals." },
  { title: "Ongoing support", text: "Regular check-ins as rules, markets and your life change." },
];

export const values = [
  { title: "One plan, not five vendors", text: "Career, education, wealth, property and immigration decisions affect each other, so we plan them together." },
  { title: "Licensed where it matters", text: "Legal, investment, tax and property transactions go to licensed professionals. We never practice law." },
  { title: "Honest about outcomes", text: "No visa, admission, job or return is ever guaranteed. We tell you where you stand and what it will take." },
  { title: "Two countries by default", text: "Every plan accounts for your life in the US and your family, property and money in India." },
];

export const partners = [
  { area: "Immigration", text: "Licensed immigration attorneys provide legal advice and handle filings." },
  { area: "Investments", text: "Investment advice is provided by a registered investment adviser." },
  { area: "Tax", text: "Tax preparation and filing are handled by qualified tax professionals." },
  { area: "Property in India", text: "Property services are coordinated through a RERA-registered partner in India." },
];
