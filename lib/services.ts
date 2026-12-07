export type Pillar = "career" | "education" | "wealth-property" | "immigration";

export type Service = {
  slug: string;
  pillar: Pillar;
  name: string;
  summary: string;
  intro: string;
  includes: string[];
  steps: { title: string; text: string }[];
  tags: string[];
  partnerNote?: string;
  faqs: { q: string; a: string }[];
  pricingKey?: string;
};

export const pillars: Record<Pillar, { label: string; title: string; text: string; host: string }> = {
  career: {
    label: "Career Orchestration & Professional Growth",
    title: "Build a career with direction",
    text: "Career strategy, practical training, focused job-search support and professional visibility to help you grow.",
    host: "careerorch.nri360.com",
  },
  education: {
    label: "Education & Admissions",
    title: "Choose your next academic step",
    text: "Make informed choices about programs, applications, funding and your future studies in the US.",
    host: "edu.nri360.com",
  },
  "wealth-property": {
    label: "Wealth & Property Services",
    title: "Plan across two countries",
    text: "Coordinate wealth planning, financial matters and property in India with the right professional partners.",
    host: "wealth.nri360.com",
  },
  immigration: {
    label: "Immigration & Global Mobility",
    title: "Navigate your next move",
    text: "Coordinate immigration matters and long-term profile building with licensed attorney partners.",
    host: "immi.nri360.com",
  },
};

export const services: Service[] = [
  {
    slug: "career-orchestration",
    pillar: "career",
    name: "Career orchestration",
    summary:
      "A clear five-year career strategy connecting your strengths, target roles, skills and next moves, with regular reviews as your goals evolve.",
    intro:
      "Career growth is easier to manage when each move supports a bigger plan. Whether you are aiming for a promotion, changing fields, returning to India or deciding what comes next, we assess your experience and priorities, then map target roles, skills to build, visibility and next steps into practical milestones. When visa questions affect the timing, we coordinate with your licensed immigration attorney; NRI360 does not provide legal advice.",
    includes: [
      "Career assessment covering your experience, strengths, priorities and goals",
      "Written five-year roadmap with target roles, near-term milestones and review points",
      "Market research on role requirements, target companies and compensation bands",
      "Skill-development priorities aligned with your career goals",
      "Promotion and job-transition planning, with immigration questions referred to your attorney",
      "Professional positioning through your resume, LinkedIn, speaking, articles and community visibility",
      "Leadership and executive coaching, plus offer comparison and negotiation support",
    ],
    steps: [
      { title: "Discover", text: "Review your experience, strengths, priorities and the opportunities ahead." },
      { title: "Set direction", text: "Choose target roles and define skills, milestones and timing in a five-year roadmap." },
      { title: "Make your moves", text: "Build your profile, prepare for promotions or transitions, and approach offers with a plan." },
      { title: "Review and adapt", text: "Use quarterly check-ins to adjust your priorities as your goals and the market change." },
    ],
    tags: ["5-year roadmap", "Skill development", "Quarterly reviews"],
    faqs: [
      {
        q: "What is career orchestration?",
        a: "It is an ongoing strategy for your career, not just advice for one job change. We connect your goals, skills, positioning and next moves in a practical roadmap, then review progress with you regularly.",
      },
      {
        q: "Do you give immigration advice on job switches?",
        a: "No. We support career planning and can coordinate timing with your licensed immigration attorney. Your attorney provides immigration advice and handles legal filings.",
      },
      {
        q: "Can you guarantee a promotion or a new job?",
        a: "No. Career outcomes depend on many factors outside our control. We help you clarify your direction, prepare strategically and make informed decisions; we do not guarantee a job, promotion or compensation outcome.",
      },
    ],
    pricingKey: "career",
  },
  {
    slug: "admissions",
    pillar: "education",
    name: "Higher education and admissions",
    summary: "Guidance for undergraduate, master's and PhD admissions in the US.",
    intro:
      "Choosing programs, telling your story and finding funding are the hard parts of US admissions. We guide students and families through each one, from the first shortlist to the final decision.",
    includes: [
      "School shortlist and admission strategy",
      "Statement of purpose and resume review",
      "PhD advisor outreach and research fit",
      "Assistantship and scholarship search",
      "Interview preparation",
    ],
    steps: [
      { title: "Profile", text: "Academic record, goals, budget and target intake." },
      { title: "Shortlist", text: "Reach, match and safer programs with clear reasons for each." },
      { title: "Applications", text: "Statements, resumes and recommendation planning." },
      { title: "Decision", text: "Comparing offers, funding and next steps." },
    ],
    tags: ["Undergrad", "MS", "PhD"],
    partnerNote: "Student visa questions are referred to a licensed immigration attorney.",
    faqs: [
      {
        q: "Do you guarantee admission?",
        a: "No. No admission is ever guaranteed. We help you build the strongest application you can and choose programs that fit.",
      },
      {
        q: "Do you help with PhD applications specifically?",
        a: "Yes. PhD support includes research fit, advisor outreach and funding through assistantships and scholarships.",
      },
    ],
    pricingKey: "admissions",
  },
  {
    slug: "training-and-job-search",
    pillar: "career",
    name: "Training and job search",
    summary:
      "Practical tech and Digital Marketing training for career advancement, restarting after a gap, starting a first career, or understanding technology applications in your business.",
    intro:
      "Whether you are updating skills to advance your career, restarting after a gap, preparing for your first role, or a business owner exploring technology applications, we match training to your goals. Tracks include Forward Deployed Engineer (FDE), AI/ML, DevOps, cloud data engineering, AWS, Digital Marketing, GenAI and agentic AI. Build practical projects, then get focused job-search support if you are pursuing a role.",
    includes: [
      "Training tracks: Forward Deployed Engineer (FDE), AI/ML, DevOps, cloud data engineering, AWS, Digital Marketing, GenAI and agentic AI",
      "Learning paths for career advancement, career restarts, students and young people starting out, and business owners exploring technology",
      "Hands-on projects for your portfolio and certification preparation",
      "For business owners: guided exploration of practical AI, cloud and data applications for your business",
      "For job seekers: resume and LinkedIn support, employer targeting, interview prep, offer review and negotiation",
    ],
    steps: [
      { title: "Set a goal", text: "Choose a career goal, a first role or a business use case and identify the skills to build." },
      { title: "Learn and build", text: "Live cohorts or 1:1 mentoring with hands-on projects." },
      { title: "Apply your skills", text: "Build a portfolio or practice applying technology to a real business scenario." },
      { title: "Plan your next step", text: "Prepare for a focused job search or define how to use your skills at work or in your business." },
    ],
    tags: ["Live cohorts", "1:1 mentoring", "Real projects"],
    partnerNote:
      "Projects are real training work and are always presented as training. We never provide employment letters or act as an employer of record.",
    faqs: [
      {
        q: "Who can benefit from this training?",
        a: "It can support professionals upskilling for career growth, people returning after a career break, students and young people preparing for a first role, and business owners who want to understand practical technology applications in their businesses.",
      },
      {
        q: "Which training tracks are available?",
        a: "Tracks can include Forward Deployed Engineer (FDE), AI/ML, DevOps, cloud data engineering, AWS, Digital Marketing, GenAI and agentic AI. We help match the training and project work to your experience and target role.",
      },
      {
        q: "What does real project experience mean?",
        a: "You build working projects as part of training and can show them in your portfolio and interviews. They are presented as training projects, not as employment.",
      },
      {
        q: "Do you place candidates with employers?",
        a: "We are not a staffing agency. We prepare you and run a focused search alongside you.",
      },
    ],
  },
  {
    slug: "pr-and-digital-marketing",
    pillar: "career",
    name: "PR and digital marketing",
    summary: "Visibility for professionals and small businesses, in the Indian community and beyond.",
    intro:
      "Good work deserves to be seen. We help professionals and small businesses build a public presence through media, speaking and digital channels.",
    includes: [
      "Media outreach and press features",
      "Speaking and podcast placement",
      "Social media and content strategy",
      "Website, SEO and digital campaigns",
    ],
    steps: [
      { title: "Story", text: "What you do, who should know, and why it matters." },
      { title: "Channels", text: "The media, events and platforms that reach that audience." },
      { title: "Launch", text: "Pitches, content and campaigns." },
      { title: "Measure", text: "Coverage, reach and leads, reviewed monthly." },
    ],
    tags: ["Earned media", "Digital"],
    faqs: [
      {
        q: "Can PR help my EB-1A case?",
        a: "We do not sell media coverage as immigration evidence. Paid placements carry little weight with USCIS. We focus on genuine visibility for your work.",
      },
      {
        q: "Do you work with small businesses?",
        a: "Yes. We support local businesses and professionals with PR and digital marketing.",
      },
    ],
  },
  {
    slug: "wealth-management",
    pillar: "wealth-property",
    name: "Wealth management",
    summary:
      "A two-country wealth plan that accounts for the chance you move back, with investment advice from our registered adviser partner.",
    intro:
      "Your money lives in two systems with different accounts, taxes and rules. We bring it into one view and build the plan with our registered investment adviser partner, who provides the investment advice.",
    includes: [
      "Goal-based financial plan across the US and India",
      "Portfolio review: 401(k), IRA, mutual funds and NPS, with our adviser partner",
      "Retirement and return-to-India planning",
      "Insurance and estate planning review",
      "PFIC-aware planning for Indian mutual funds",
    ],
    steps: [
      { title: "Picture", text: "One balance sheet of US and India assets, accounts and obligations." },
      { title: "Goals", text: "Home, education, retirement and a possible return to India." },
      { title: "Plan", text: "Investment advice from our registered investment adviser partner." },
      { title: "Review", text: "Regular reviews as rules and your life change." },
    ],
    tags: ["PFIC", "FEMA", "RNOR"],
    partnerNote:
      "Investment advice, if needed, is provided by a registered investment adviser. NRI360 coordinates planning and does not provide investment advice.",
    faqs: [
      {
        q: "Do you give investment advice?",
        a: "Investment advice is provided by our registered investment adviser partner. NRI360 builds the two-country picture and coordinates the plan.",
      },
      {
        q: "Can you help if I plan to return to India?",
        a: "Yes. We coordinate residential status (RNOR) timing, account conversion and moving savings, with our adviser and CPA partners.",
      },
    ],
  },
  {
    slug: "financial-advocacy",
    pillar: "wealth-property",
    name: "Financial advocacy",
    summary:
      "We take on the money problems that are hard to solve from abroad, and stay with them until they are resolved.",
    intro:
      "Frozen accounts, stuck transfers and unpaid claims are hard to fix from 8,000 miles away. We take the case, follow up with banks, insurers and offices in India, and keep you updated until it is closed.",
    includes: [
      "Indian bank, KYC and frozen account issues",
      "Stuck transfers, refunds and repatriation",
      "Insurance claims and maturity payouts",
      "Inheritance, nominee and succession paperwork",
      "Tax notices, coordinated with our CPA partner",
    ],
    steps: [
      { title: "Open", text: "You tell us the problem and share the documents it needs." },
      { title: "Plan", text: "We identify who to contact and what each side needs." },
      { title: "Follow up", text: "Calls, letters and visits until the issue moves." },
      { title: "Close", text: "Resolution confirmed and documented for you." },
    ],
    tags: ["KYC", "Succession", "Claims"],
    partnerNote: "Legal disputes are referred to a licensed lawyer, and tax matters to our CPA partner.",
    faqs: [
      {
        q: "What does financial advocacy cover?",
        a: "Problems that are hard to fix from abroad: frozen or KYC-blocked accounts, stuck transfers and refunds, insurance claims, nominee and succession paperwork, and following up with Indian banks and offices until the issue is closed.",
      },
      {
        q: "Do you need my bank passwords?",
        a: "Never. We will never ask for passwords or one-time codes. We work with documents and authorizations you provide.",
      },
    ],
    pricingKey: "advocacy",
  },
  {
    slug: "financial-management",
    pillar: "wealth-property",
    name: "Financial management",
    summary: "The day-to-day money work: accounts, transfers, compliance and budgets.",
    intro:
      "Keeping two countries' accounts in order takes steady work. We help you set up the right accounts, plan transfers and stay on top of reporting, with tax filings handled by our CPA partner.",
    includes: [
      "NRE, NRO and FCNR account setup and conversion",
      "Repatriation and remittance planning",
      "FBAR and FATCA reporting coordination",
      "DTAA coordination with our CPA partner",
      "Household budgets across two countries",
    ],
    steps: [
      { title: "Inventory", text: "Every account and obligation in one list." },
      { title: "Set up", text: "The right accounts for your status and plans." },
      { title: "Calendar", text: "Reporting and filing dates, with reminders." },
      { title: "Maintain", text: "Ongoing support as your situation changes." },
    ],
    tags: ["FBAR", "Form 8938", "15CA/CB"],
    partnerNote: "Tax filings and tax advice are provided by a CPA or Enrolled Agent partner.",
    faqs: [
      {
        q: "Do you file my taxes?",
        a: "No. Tax filings are handled by our CPA or Enrolled Agent partner. We gather what they need and keep the calendar.",
      },
      {
        q: "Which Indian accounts should I have?",
        a: "It depends on your status and plans. We walk you through NRE, NRO and FCNR options with our partners.",
      },
    ],
  },
  {
    slug: "property-in-india",
    pillar: "wealth-property",
    name: "Property in India",
    summary: "Rentals, purchases, sales and upkeep, handled through a RERA-registered partner on the ground.",
    intro:
      "Owning property in India while living in the US means tenants, repairs, taxes and paperwork you cannot handle in person. We manage it through a RERA-registered partner in your city and keep you updated with photos and reports.",
    includes: [
      "Tenant search, agreements and rent collection",
      "Buying and selling support",
      "Periodic inspections with photos",
      "Maintenance and property tax follow-up",
      "Power of attorney coordination",
      "Open plots, flats, apartments and independent houses",
    ],
    steps: [
      { title: "Onboard", text: "Property details, documents and your goals." },
      { title: "Inspect", text: "A first visit and a condition report with photos." },
      { title: "Manage", text: "Tenants, rent, maintenance and taxes." },
      { title: "Report", text: "Regular updates and an annual summary." },
    ],
    tags: ["RERA", "POA"],
    partnerNote: "Property transactions are handled through a RERA-registered partner. Confirm local coverage before engagement.",
    faqs: [
      {
        q: "Which cities do you cover?",
        a: "Coverage depends on the city and service. Contact us with the property's location and we will confirm availability.",
      },
      {
        q: "Can you help me sell a property?",
        a: "Yes. Sales are handled through our RERA-registered partner, with tax and repatriation coordinated with our CPA partner.",
      },
    ],
    pricingKey: "property",
  },
  {
    slug: "immigration-coordination",
    pillar: "immigration",
    name: "Immigration coordination",
    summary:
      "Our partner attorneys give the legal advice and handle filings. We keep your documents organized and your deadlines on track.",
    intro:
      "Visa changes affect your career and your money. Licensed immigration attorneys advise and file; NRI360 keeps everything around the case organized, so nothing slips.",
    includes: [
      "Referral to a licensed immigration attorney",
      "Document gathering for attorney filings",
      "Visa change and status maintenance coordination",
      "Priority date and visa bulletin tracking",
      "B1/B2 visitor visa coordination",
      "Career and money planning around your case",
    ],
    steps: [
      { title: "Intake", text: "Your situation, goals and timelines." },
      { title: "Attorney", text: "A licensed immigration attorney advises on options and filings." },
      { title: "Organize", text: "We gather documents and track deadlines with you." },
      { title: "Plan around it", text: "Career and money decisions timed to your case." },
    ],
    tags: ["Attorney-led"],
    partnerNote:
      "All immigration legal advice and filings are handled by licensed immigration attorneys. NRI360 is not a law firm.",
    faqs: [
      {
        q: "Are you a law firm?",
        a: "No. NRI360 provides coordination and organization. Legal advice and representation before USCIS come from licensed immigration attorneys we work with.",
      },
      {
        q: "Who do I pay for legal work?",
        a: "Attorney and USCIS fees are paid directly to the law firm and the government, not to NRI360.",
      },
    ],
  },
  {
    slug: "eb1a-profile-orchestration",
    pillar: "immigration",
    name: "EB-1A Profile Orchestration",
    summary: "A multi-year plan to build the record the extraordinary ability category asks for.",
    intro:
      "EB-1A needs no employer sponsor and no labor certification. It does need evidence. We help you map your achievements to the ten criteria and build what is missing; your attorney decides when and how to file.",
    includes: [
      "Criteria gap assessment",
      "Publication, judging and speaking roadmap",
      "Recommendation letter planning",
      "Evidence organization for your attorney",
      "Monthly progress check-ins",
    ],
    steps: [
      { title: "Map", text: "Your achievements against the ten regulatory criteria." },
      { title: "Roadmap", text: "Publications, judging, speaking and recognition to build over 12 to 24 months." },
      { title: "Build", text: "Monthly check-ins as the record grows." },
      { title: "Hand off", text: "Organized evidence for your attorney, who prepares and files the petition." },
    ],
    tags: ["EB-1A", "EB-2 NIW", "O-1A"],
    partnerNote:
      "USCIS asks for evidence meeting at least three of the ten criteria (8 CFR 204.5(h)(3)), or a one-time major internationally recognized award, plus sustained acclaim. Your attorney prepares and files the petition.",
    faqs: [
      {
        q: "How long does EB-1A Profile Orchestration take?",
        a: "It depends on where you start. Some clients already have strong evidence and need it organized. Others need 12 to 24 months to build publications, judging experience or press coverage.",
      },
      {
        q: "Do you file the petition?",
        a: "No. Your immigration attorney prepares and files the petition. We help you build and organize the evidence.",
      },
    ],
    pricingKey: "eb1a",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const servicesByPillar = (p: Pillar) => services.filter((s) => s.pillar === p);

export const eb1aCriteria = [
  ["Awards", "Nationally or internationally recognized prizes"],
  ["Memberships", "Associations that require outstanding achievement"],
  ["Published material", "Articles about you and your work"],
  ["Judging", "Reviewing the work of others in your field"],
  ["Original contributions", "Work of major significance to the field"],
  ["Scholarly articles", "Authorship in journals or major media"],
  ["Exhibitions", "Display of your work at artistic showcases"],
  ["Leading or critical role", "For organizations with a distinguished reputation"],
  ["High salary", "Pay well above others in the field"],
  ["Commercial success", "In the performing arts"],
] as const;
