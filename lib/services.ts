import { catalogPages, catalogService, catalogVerticals, rootDomain, type VerticalKey } from "@/lib/catalog";

/** Five verticals: four have their own subdomain landing page, and the Media hub lives at /media on the main site. */
export type Pillar = VerticalKey;
export type Vertical = Exclude<Pillar, "media">;

export type CourseTrack = {
  title: string;
  summary: string;
  courses: string[];
  icon: "ai" | "cloud" | "digital";
};

export type Service = {
  slug: string;
  pillar: Pillar;
  name: string;
  summary: string;
  intro: string;
  courseTracks?: CourseTrack[];
  includes: string[];
  steps: { title: string; text: string }[];
  tags: string[];
  partnerNote?: string;
  faqs: { q: string; a: string }[];
  pricingKey?: string;
};

/** Page copy only. The service's name and vertical come from the shared catalog (catalog/catalog.json). */
type ServiceContent = Omit<Service, "pillar" | "name">;

export const pillars = Object.fromEntries(
  catalogVerticals.map((v) => {
    const host = v.subdomain ? `${v.subdomain}.${rootDomain}` : undefined;
    return [v.key, { label: v.label, title: v.title, text: v.text, host, href: host ? `https://${host}` : (v.path ?? "/") }];
  }),
) as Record<Pillar, { label: string; title: string; text: string; host?: string; href: string }>;

/** Every vertical, in catalog order. */
export const allPillars = catalogVerticals.map((v) => v.key) as Pillar[];

/** The verticals that have their own subdomain landing page. */
export const verticals = allPillars.filter((p): p is Vertical => p !== "media");

/** Where a service page lives: on its vertical's subdomain, or on the main site for the Media hub. */
export const serviceHref = (p: Pillar, slug: string) => (pillars[p].host ? `${pillars[p].href}/services/${slug}` : `/services/${slug}`);

const serviceContent: ServiceContent[] = [
  {
    slug: "career-orchestration",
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
    summary: "Personalized US undergraduate, master's and PhD admissions guidance, from program research and application planning to comparing offers.",
    intro:
      "A strong application starts with the right academic and personal fit, a realistic plan, and a clear way to tell your story. We help students and families navigate US undergraduate, master's and PhD admissions - from understanding goals, budget and timelines to researching programs, preparing applications and comparing offers.",
    includes: [
      "Academic profile, interests, goals, budget and timeline assessment",
      "A balanced program shortlist based on fit, requirements, cost and selectivity",
      "Application calendar, deadline tracking and document checklist",
      "Feedback on student-authored essays, statements of purpose, resumes/CVs and recommendation plans",
      "PhD research-fit exploration and faculty outreach strategy",
      "Scholarship and assistantship research, plus funding comparison",
      "Interview preparation and offer evaluation",
    ],
    steps: [
      { title: "Understand your profile", text: "Review academics, interests, experience, goals, budget and target intake." },
      { title: "Find the right fit", text: "Build a balanced shortlist and understand each program's requirements and deadlines." },
      { title: "Prepare your applications", text: "Organize materials, refine student-authored essays and plan recommendations and interviews." },
      { title: "Compare and decide", text: "Evaluate admission offers, funding, cost and next steps before you commit." },
    ],
    tags: ["Undergrad", "Master's", "PhD", "Funding"],
    partnerNote:
      "We guide the admissions process but do not guarantee admission or funding. Student visa advice and filings are handled by licensed immigration attorneys.",
    faqs: [
      {
        q: "Do you guarantee admission?",
        a: "No. No admission is ever guaranteed. We help you build the strongest application you can and choose programs that fit.",
      },
      {
        q: "Which degree levels do you support?",
        a: "We support US undergraduate, master's and PhD applications. The right preparation depends on your academic background, target field and application cycle.",
      },
      {
        q: "Do you write application essays for students?",
        a: "No. Your essays and statements must be your own work. We provide feedback to help you communicate your experiences, goals and fit clearly.",
      },
      {
        q: "Do you help with PhD applications specifically?",
        a: "Yes. We help explore research fit, plan faculty outreach and identify potential assistantship and scholarship opportunities.",
      },
      {
        q: "Can you help with student visas?",
        a: "We can help you understand when visa guidance is needed and refer you to a licensed immigration attorney. We do not provide immigration legal advice or file visa applications.",
      },
    ],
    pricingKey: "admissions",
  },
  {
    slug: "research-academic-projects",
    summary: "Mentor-style guidance to plan, carry out and present a research-oriented academic project of your own, from a focused question to a poster, paper or portfolio piece.",
    intro:
      "Faculty, admissions committees and employers value students who have done real research. A good project starts with a focused question, the right mentor and a plan you can finish. We help students and early-career researchers scope a research-oriented project, identify suitable faculty or lab connections, structure the work and present the results. The research, analysis, writing and authorship are always yours, and no outcome such as admission, publication or funding is guaranteed.",
    includes: [
      "Interest and goals assessment to choose a focused, feasible research question",
      "Literature-review planning and a project scope, timeline and milestone plan",
      "Faculty, lab and research-program outreach strategy, including a professional first email",
      "Guidance on methods, data, tools and reproducible, well-documented work",
      "Regular check-ins to keep the project moving, with feedback on student-authored drafts and slides",
      "Planning for posters, student journals, preprints, conferences, science fairs or capstone and thesis presentations",
      "A clear, honest way to describe your project and contribution in applications, resumes and interviews",
    ],
    steps: [
      { title: "Scope the project", text: "Turn your interests into a focused question, a realistic scope and a timeline that fits your schedule." },
      { title: "Plan and find mentors", text: "Identify suitable faculty, labs or programs and prepare professional outreach." },
      { title: "Carry out and document", text: "Do the work yourself with regular check-ins, clear notes and well-organized results." },
      { title: "Share the results", text: "Choose where to present or publish, and describe your contribution accurately." },
    ],
    tags: ["Research mentoring", "High school to PhD", "Student-authored"],
    partnerNote:
      "We guide the project process but do not conduct research or write papers for students, and we do not guarantee publication, admission or funding. Student visa advice and filings are handled by licensed immigration attorneys.",
    faqs: [
      {
        q: "Who is this for?",
        a: "High school, undergraduate and graduate students, and early-career professionals who want to complete a research-oriented project, whether to learn, to strengthen an application or to prepare for a research career.",
      },
      {
        q: "Do you do the research or write the paper?",
        a: "No. The research, analysis and writing must be your own, and your school's academic integrity rules apply. We help you plan, stay on track and give feedback on student-authored work.",
      },
      {
        q: "Does this guarantee publication or admission?",
        a: "No. Journals and reviewers decide publication, and institutions decide admission and funding. A well-run project can strengthen your profile, but nothing is guaranteed.",
      },
      {
        q: "Can you place me in a lab or get me a mentor?",
        a: "We cannot promise placements. We help you identify suitable faculty, labs and programs, prepare your outreach and present your interests professionally. Mentors and institutions decide whom they work with.",
      },
      {
        q: "How is authorship handled?",
        a: "Authorship follows the norms of your field and your mentor's guidance, based on real contributions. We never add or buy authorship, and we do not work with services that do.",
      },
      {
        q: "How long does a project take?",
        a: "It depends on the scope and your schedule. Many focused projects take one to two semesters and some take longer. We agree on a realistic timeline in your plan.",
      },
      {
        q: "Does this connect to admissions?",
        a: "Many students pair it with our admissions guidance so the project can be described honestly in applications. The two services are separate.",
      },
    ],
    pricingKey: "research",
  },
  {
    slug: "ivy-league-pathway",
    summary: "A long-term, student-led plan for applying to Ivy League and other highly selective universities, from course choices and activities to testing, essays and school lists.",
    intro:
      "Highly selective universities look for strong academics, real intellectual curiosity and sustained, authentic involvement. Those qualities take time to build, so the best results start early. We help students and families set realistic goals, plan coursework, testing, activities, research and summer experiences, and build a balanced school list and application calendar. The work, the essays and the story are always the student's own. Acceptance rates at these schools are very low, and no service can guarantee admission.",
    includes: [
      "Profile review and a long-term roadmap by grade or application stage, for first-year, transfer and graduate applicants",
      "Coursework, grades and testing plans, checked against each school's current requirements",
      "Guidance on building depth in activities, leadership, service and research, including projects of the student's own",
      "Summer program, competition and project planning focused on genuine interest, not resume padding",
      "A balanced school list across reach, target and likely schools, with early and regular round strategy",
      "Feedback on student-authored essays, activity lists and recommendation plans",
      "Interview preparation, financial aid research including policies for international students, and offer comparison",
    ],
    steps: [
      { title: "Understand the student", text: "Review academics, interests, activities, goals, family priorities, budget and timeline." },
      { title: "Build the roadmap", text: "Plan courses, testing, activities, research and summers year by year, with realistic targets." },
      { title: "Develop the application", text: "Shape the school list and calendar, and give feedback on the student's own essays and materials." },
      { title: "Apply and decide", text: "Prepare for interviews, track deadlines and compare offers, aid and cost before committing." },
    ],
    tags: ["Ivy League", "Selective universities", "Student-authored"],
    partnerNote:
      "We guide the process but do not guarantee admission or financial aid, and we do not write applications for students. Student visa advice and filings are handled by licensed immigration attorneys.",
    faqs: [
      {
        q: "Do you guarantee admission to an Ivy League school?",
        a: "No. Admission to these schools is extremely competitive, and many strong applicants are not admitted. We help you build the strongest authentic application and a balanced school list, but nothing is guaranteed.",
      },
      {
        q: "When should we start?",
        a: "Earlier is better. Grades 8 to 10 are ideal for planning courses, interests and projects, but we also help students in grades 11 and 12, transfer students and graduate applicants with a shorter timeline.",
      },
      {
        q: "Do you write essays or fill in applications?",
        a: "No. Essays, activity descriptions and answers must be the student's own work. We provide feedback to help the student communicate clearly and honestly.",
      },
      {
        q: "Do you create activities, awards or recommendations?",
        a: "No. Everything on an application must be genuine and accurate. We help plan real, meaningful involvement and never fabricate or exaggerate credentials.",
      },
      {
        q: "Is financial aid available to international students?",
        a: "Policies differ widely by school and can change, and some schools treat international applicants differently from US citizens. We research each school's current policy with you so there are no surprises.",
      },
      {
        q: "Are SAT or ACT scores required?",
        a: "Testing policies vary by school and change over time. We check each school's current requirements and plan testing around them.",
      },
      {
        q: "Can this be combined with research projects?",
        a: "Yes. Many students pair it with our research and academic projects service so a project can be described honestly in applications. The services are separate.",
      },
    ],
    pricingKey: "ivy",
  },
  {
    slug: "training-and-job-search",
    summary:
      "Practical tech and Digital Marketing training for career advancement, restarting after a gap, starting a first career, or understanding technology applications in your business.",
    intro:
      "Whether you are updating skills to advance your career, restarting after a gap, preparing for your first role, or a business owner exploring technology applications, we match training to your goals. Tracks include Forward Deployed Engineer (FDE), AI/ML, DevOps, cloud data engineering, AWS, Digital Marketing, GenAI and agentic AI. Build practical projects, then get focused job-search support if you are pursuing a role.",
    courseTracks: [
      {
        title: "AI & product engineering",
        summary: "Build practical skills for designing and delivering useful AI-powered applications.",
        courses: ["Forward Deployed Engineer (FDE)", "AI & machine learning (AI/ML)", "Generative AI", "Agentic AI"],
        icon: "ai",
      },
      {
        title: "Cloud, data & DevOps",
        summary: "Learn the foundations behind cloud platforms, data pipelines and reliable deployments.",
        courses: ["Cloud data engineering", "AWS", "DevOps"],
        icon: "cloud",
      },
      {
        title: "Digital marketing & business technology",
        summary: "Grow digital marketing skills or explore practical technology use cases for your business.",
        courses: ["Digital Marketing", "AI, cloud & data use cases"],
        icon: "digital",
      },
    ],
    includes: [
      "Goal-based training tracks across technology, cloud, data, DevOps and Digital Marketing",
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
    slug: "community-media-services",
    summary: "Media relations, press materials, interviews, podcasts and news coverage for community groups, businesses and professionals.",
    intro:
      "Community media is how news travels through the NRI community: Telugu and English channels, newspapers, podcasts and online outlets. We help you prepare a clear story and reach the right outlets in India and the US. Outlets decide what to publish or broadcast, so we plan and do the work without promising coverage.",
    includes: [
      "Media relations: pitching stories and following up with journalists, editors and producers",
      "Press materials: press releases, media advisories, fact sheets and event briefs prepared for your review",
      "News articles and bylines: articles, opinion pieces and community news for you to review, edit and submit under your own name",
      "Interviews: pitching, talking points and practice for TV, print and digital interviews",
      "Podcasts and talk shows: guest pitches, outreach and preparation",
      "News coverage: tracking mentions and clippings, and sharing coverage across your own channels with permission",
      "Event publicity for community programs, launches and announcements",
    ],
    steps: [
      { title: "Find the story", text: "Clarify what you want to announce or be known for, and who should hear it." },
      { title: "Prepare the material", text: "Draft press materials, articles and talking points for your review and approval." },
      { title: "Reach the outlets", text: "Pitch and follow up with suitable channels, newspapers, podcasts and online outlets." },
      { title: "Track and share", text: "Follow coverage, share it with permission, and note what to improve next time." },
    ],
    tags: ["Media relations", "Press materials", "Interviews", "Podcasts", "News coverage", "News articles"],
    faqs: [
      {
        q: "Do you guarantee press coverage?",
        a: "No. Editors and producers decide what to publish or broadcast. We prepare the material, make the outreach and follow up, and share what comes of it without promising specific coverage.",
      },
      {
        q: "Which outlets do you work with?",
        a: "We plan outreach around Telugu and English television channels, newspapers, podcasts and online platforms in India and the US, chosen to fit your audience and story.",
      },
      {
        q: "Can media coverage be used for an EB-1A case?",
        a: "We do not sell media coverage as immigration evidence. Paid placements are different from independent recognition; a licensed immigration attorney should assess whether any material is relevant to a case.",
      },
    ],
  },
  {
    slug: "personality-building-services",
    summary: "Build a clear, credible professional presence: your story, voice, visibility and public profile.",
    intro:
      "How people see you shapes the opportunities you are offered. We help professionals, founders and community leaders define their story, strengthen how they communicate and show up consistently online and in person. The work is about presenting your real strengths clearly, not inventing a persona.",
    includes: [
      "Personal story and positioning: your strengths, achievements and the audience you want to reach",
      "Professional profile review and polish: LinkedIn, personal website and speaker or author bios",
      "Communication and presentation coaching: interviews, talks, panels and on-camera confidence",
      "Thought leadership planning: topics, articles, talks and community involvement that fit you",
      "Networking and visibility plan: events, groups, speaking and contribution opportunities",
      "A personal content plan with a simple, realistic posting rhythm",
    ],
    steps: [
      { title: "Take stock", text: "List your strengths, achievements and goals, and how you are seen today." },
      { title: "Shape your story", text: "Define a clear message and positioning that is true to you." },
      { title: "Build the habits", text: "Practice communication, refresh your profiles and start a steady content rhythm." },
      { title: "Show up and review", text: "Take part in the right forums and review progress together." },
    ],
    tags: ["Personal story", "Profile polish", "Communication", "Thought leadership"],
    faqs: [
      {
        q: "Is this only for senior professionals or founders?",
        a: "No. Early-career professionals, spouses restarting careers, students and community leaders can all benefit from a clear story and a consistent profile.",
      },
      {
        q: "Will this help with an immigration case such as EB-1A or NIW?",
        a: "Building a genuine professional profile can be useful, but we do not create evidence or claim that any activity qualifies for a petition. A licensed immigration attorney decides what is relevant to a case.",
      },
      {
        q: "Do you promise jobs, followers or invitations?",
        a: "No. We help you present your real work clearly and consistently. Results depend on your field, effort and factors we do not control.",
      },
    ],
  },
  {
    slug: "pr-and-digital-marketing",
    summary: "Social media, website messaging, search visibility and digital campaigns that help the right audiences find and engage with you.",
    intro:
      "Digital marketing helps people find you and understand what you offer. We plan and run practical, measurable activity for small businesses, professionals and community organizations: clear website messaging, useful content, search visibility and focused campaigns, reviewed against agreed measures.",
    includes: [
      "Social media content strategy and an editorial calendar",
      "Website messaging, search engine optimization (SEO) and online visibility",
      "Email and newsletter planning for your community or customers",
      "Digital campaign planning and execution across relevant channels",
      "Content creation support: posts, short videos, graphics briefs and articles prepared for your review",
      "Performance reviews covering reach, engagement, site traffic and inquiries",
    ],
    steps: [
      { title: "Discover", text: "Clarify your goals, audience and current online presence." },
      { title: "Plan", text: "Choose priority channels, content themes and measures of progress." },
      { title: "Create and run", text: "Prepare content and run the agreed campaigns and updates." },
      { title: "Review and refine", text: "Review results together and adjust based on what is working." },
    ],
    tags: ["Social media", "SEO", "Website messaging", "Campaigns", "Performance reviews"],
    faqs: [
      {
        q: "Do you guarantee rankings, followers or leads?",
        a: "No. Search rankings, audience growth and business results depend on factors outside our control. We plan and execute the work, track agreed measures and refine the approach without promising specific outcomes.",
      },
      {
        q: "Do you work with small businesses?",
        a: "Yes. We help small businesses build a practical mix of content, website and campaign activity that fits their budget.",
      },
      {
        q: "Who owns the accounts and content?",
        a: "You do. Accounts, websites and content stay in your name, and you review and approve what is published.",
      },
    ],
  },
  {
    slug: "branding-strategies",
    summary: "A clear brand strategy for your business, practice or organization: positioning, message, look and consistency.",
    intro:
      "A brand is what people expect when they hear your name. We help small businesses, professional practices and community organizations define who they serve, what makes them different and how to say it consistently across their website, materials and social channels.",
    includes: [
      "Brand positioning: audience, promise, strengths and what sets you apart",
      "Brand voice and key messages for your website, materials and conversations",
      "Name, tagline and messaging review, with options for your consideration",
      "Visual direction briefs: logo, colors and style guidance for your designer, or coordination with a design partner",
      "A simple brand guide so your team and partners present you consistently",
      "Launch or refresh plan: where to apply the brand first and how to roll it out",
    ],
    steps: [
      { title: "Understand the business", text: "Learn what you offer, who you serve and how you are seen today." },
      { title: "Define the position", text: "Set a clear promise, voice and key messages." },
      { title: "Shape the identity", text: "Prepare visual direction and a brand guide for your review." },
      { title: "Roll it out", text: "Apply the brand to your website, materials and channels in a sensible order." },
    ],
    tags: ["Positioning", "Brand voice", "Brand guide", "Visual direction"],
    faqs: [
      {
        q: "Do you design logos?",
        a: "We prepare the strategy and the design brief, and can coordinate with a design partner or your own designer. Design fees, if any, are agreed separately before work begins.",
      },
      {
        q: "Is branding only for businesses?",
        a: "No. Professional practices, community organizations and individuals building a personal brand can all use a clear positioning and message. Individuals may prefer our personality building services.",
      },
      {
        q: "Can you guarantee more customers?",
        a: "No. A clear brand makes it easier for the right people to understand and choose you, but business results depend on many factors outside our control.",
      },
    ],
  },
  {
    slug: "wealth-management",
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
    summary:
      "Case-by-case administrative coordination for stuck banking, transfer, refund, insurance and paperwork issues in India, with clear follow-up and no outcome guarantees.",
    intro:
      "When a bank, insurer or service provider stops responding, distance can make every follow-up harder. We help organize the timeline and paperwork, identify the right contact points, and coordinate follow-ups with your authorization. The institution makes the decisions and controls its timelines; we cannot guarantee a resolution. We do not access your accounts or provide legal or tax advice.",
    includes: [
      "Administrative follow-up for Indian bank, KYC, account-service and frozen-account issues",
      "Document and status follow-up for delayed transfers, refunds and repatriation requests",
      "Insurance claim or maturity-payout paperwork coordination with the provider",
      "Organization of nominee and succession documents, with legal questions referred to a licensed lawyer",
      "A dated case timeline, contact log, document checklist and agreed next steps",
      "Coordination with a CPA or Enrolled Agent when a matter involves a tax notice or tax question",
    ],
    steps: [
      { title: "Clarify the issue", text: "Describe what happened, the institution involved and the outcome you are seeking." },
      { title: "Organize the record", text: "Build a timeline and checklist from the documents and correspondence you choose to share." },
      { title: "Coordinate follow-up", text: "With your authorization, route questions and status requests through appropriate institution channels." },
      { title: "Track next steps", text: "Record responses and open actions, then coordinate a suitable professional referral if the issue needs legal or tax advice." },
    ],
    tags: ["Bank follow-up", "Transfers & claims", "Case tracking"],
    partnerNote:
      "This is administrative coordination, not legal, tax, investment or banking advice. Banks, insurers and other institutions control their decisions and timelines; we do not handle or transfer funds or guarantee outcomes. A licensed lawyer handles legal disputes, and a CPA or Enrolled Agent handles tax advice and filings. Never share bank passwords or one-time codes with us.",
    faqs: [
      {
        q: "What kinds of financial issues can you help coordinate?",
        a: "Depending on the institution and authorization, we can help organize follow-up for bank or KYC issues, delayed transfers or refunds, insurance claims, and nominee or succession paperwork. Legal and tax questions go to licensed professionals.",
      },
      {
        q: "Do you need my bank passwords?",
        a: "No. We never ask for passwords or one-time codes, and we do not log in to or operate your accounts. Share only the documents needed for the agreed follow-up, using an appropriate secure channel.",
      },
      {
        q: "Can you guarantee that my account, transfer or claim will be resolved?",
        a: "No. We can coordinate documented follow-up, but the bank, insurer or other institution controls its decisions and response times.",
      },
      {
        q: "Do you handle legal disputes or tax notices?",
        a: "We do not provide legal or tax advice or represent you in disputes. A licensed lawyer handles legal matters; a CPA or Enrolled Agent provides tax advice and responds to tax matters.",
      },
      {
        q: "How is financial advocacy priced?",
        a: "It is scoped as a case-by-case engagement. We confirm the proposed scope and quote before work begins; any fees charged by institutions or professional partners are separate.",
      },
    ],
    pricingKey: "advocacy",
  },
  {
    slug: "financial-management",
    summary: "Cross-border coordination for US and India accounts, transfers, reporting calendars and household cash flow, with qualified professionals providing tax and investment advice.",
    intro:
      "When your finances span the US and India, account paperwork, transfer timing and reporting dates can be hard to keep in one view. We help organize records, coordinate bank and professional follow-ups, and build a practical household cash-flow picture. Banks make account and transfer decisions; CPAs or Enrolled Agents handle tax advice and filings, and a registered adviser handles investment advice.",
    includes: [
      "A clear inventory of US and India accounts, recurring obligations and cross-border money flows",
      "Bank-led coordination for NRE, NRO and FCNR account opening, updates or conversion; eligibility depends on your status and bank requirements",
      "Transfer and repatriation paperwork coordination with your bank and qualified tax professional",
      "Document organization and calendar coordination for FBAR, Form 8938, FATCA-related requests and 15CA/CB where applicable",
      "DTAA-related document coordination with a CPA or Enrolled Agent, who determines tax treatment and prepares filings",
      "A household cash-flow view for recurring expenses and planned transfers across both countries",
    ],
    steps: [
      { title: "Map your picture", text: "List accounts, recurring obligations, upcoming transfers and the questions you want to resolve." },
      { title: "Coordinate with partners", text: "Organize paperwork and follow-ups with your banks, CPA or Enrolled Agent, and registered adviser as needed." },
      { title: "Build a calendar", text: "Track document requests, bank follow-ups and reporting dates confirmed by your professional partners." },
      { title: "Review and update", text: "Keep records and cash-flow priorities current as your family, accounts or cross-border plans change." },
    ],
    tags: ["NRE / NRO / FCNR", "Cross-border coordination", "Reporting calendar"],
    partnerNote:
      "NRI360 provides coordination, not tax or investment advice, tax-return preparation, banking services or money transfers. A CPA or Enrolled Agent provides tax advice and filings; a registered investment adviser provides investment advice; banks determine account and transfer requirements. Never share bank passwords or one-time codes with us.",
    faqs: [
      {
        q: "Do you provide tax advice or file my tax returns?",
        a: "No. A CPA or Enrolled Agent partner determines your tax obligations, provides tax advice and prepares filings. We can help organize records and coordinate follow-ups.",
      },
      {
        q: "Which Indian accounts should I have?",
        a: "That depends on your residential status, goals, current rules and the bank's requirements. We can help organize the questions and coordinate with your bank and tax professional; they advise on suitability and eligibility.",
      },
      {
        q: "Can you make transfers or log in to my accounts?",
        a: "No. We do not access or operate your bank accounts, and we never ask for passwords or one-time codes. We can help organize paperwork and follow-ups; you use your bank or authorized provider to complete transactions.",
      },
      {
        q: "How do you help with FBAR, Form 8938 or FATCA requests?",
        a: "We help organize account records and track document requests. Your CPA or Enrolled Agent determines which filings apply to you and prepares any required returns or reports.",
      },
      {
        q: "Do you provide investment advice?",
        a: "No. Investment advice, when needed, is provided by a registered investment adviser partner under their own engagement.",
      },
    ],
  },
  {
    slug: "tax-filing-help",
    summary:
      "Organized, coordinated support for your US and India tax filings: documents, checklists and follow-ups, with licensed tax professionals preparing and filing your returns.",
    intro:
      "If you earn, save or own property in both countries, tax season can mean two sets of paperwork, two sets of dates and a lot of back-and-forth. We help you gather and organize your documents, build a clear checklist and timeline, and coordinate with a licensed tax professional of your choice. The tax professional gives tax advice and prepares and files your returns; we do not. Fees for tax professionals are separate and quoted by them.",
    includes: [
      "A personalized document checklist for your US and India tax situation (income, bank and brokerage statements, rental and property records)",
      "Organization of your records so they are ready to hand to your tax professional",
      "Coordination with a CPA, Enrolled Agent or Indian tax professional, who determines what you must file and prepares the returns",
      "Document organization for foreign account and asset reporting, such as FBAR, Form 8938 and FATCA-related requests, when your tax professional says they apply",
      "A tracking view of income and records from rental or other property in India",
      "A filing calendar that follows dates confirmed by your tax professional, with reminders for follow-ups",
    ],
    steps: [
      { title: "Tell us your situation", text: "Share where you live, where you earn and what you own in each country, and the questions you want answered." },
      { title: "Collect your documents", text: "Use your checklist to gather statements, forms and records, and share them through a secure channel." },
      { title: "Hand off to a professional", text: "A licensed tax professional reviews your records, advises you and prepares your returns under their own engagement." },
      { title: "Follow up to completion", text: "We help track questions, document requests and notices until your professional confirms the filing is complete." },
    ],
    tags: ["US and India", "Document checklist", "Filing calendar"],
    partnerNote:
      "NRI360 provides administrative coordination only. We are not a tax preparer, CPA firm, law firm or tax adviser, and we do not give tax or legal advice, prepare, sign or submit tax returns, or represent you before any tax authority. Tax advice and filings are provided by independent licensed professionals under their own engagement and fees. Tax rules, forms and deadlines change and depend on your situation; confirm them with your professional or the official tax authority. Never share tax-portal passwords, bank passwords or one-time codes with us.",
    faqs: [
      {
        q: "Do you prepare or file my tax return?",
        a: "No. A licensed tax professional, such as a CPA or Enrolled Agent for US returns or a qualified professional for Indian returns, prepares and files your returns under their own engagement. We help organize your documents and coordinate follow-ups.",
      },
      {
        q: "Do I need to file in both the US and India?",
        a: "That depends on your residency, income and assets, and the rules in each country, so we cannot tell you. A licensed tax professional can confirm what applies to you. We can help you gather the records they ask for.",
      },
      {
        q: "What if I have missed a filing or received a notice?",
        a: "Speak to a licensed tax professional promptly; they can advise you on your options. We can help organize your records and the notice, and coordinate follow-ups with your professional, but we cannot advise on penalties or respond to a tax authority on your behalf.",
      },
      {
        q: "Can you help with foreign account reporting such as FBAR, Form 8938 or FATCA?",
        a: "We can help organize account records and track document requests. Your tax professional determines which reports apply to you and prepares them.",
      },
      {
        q: "What documents will I need?",
        a: "It depends on your situation. Typically it includes income statements, bank and brokerage statements, records of rental or property income and prior-year returns. We give you a checklist after you tell us about your situation, and your tax professional may ask for more.",
      },
      {
        q: "How is tax filing help priced?",
        a: "Request a quote. We confirm the scope and our coordination fee before work begins. Fees charged by tax professionals or other partners are separate and set by them.",
      },
    ],
  },
  {
    slug: "property-in-india",
    summary: "Coordinated support for buying, renting, managing and selling residential property in India through an on-the-ground partner.",
    intro:
      "Buying, renting out, maintaining or selling a home in India from the US can involve many local moving parts. We coordinate with an on-the-ground real-estate partner, help organize decisions and approvals, and keep you informed with clear updates. Service availability varies by city; independent legal and tax professionals handle title, transaction advice and tax matters.",
    includes: [
      "Purchase support: requirements, property shortlists, site-visit coordination and offer follow-up",
      "Rental support: listing preparation, tenant search, lease-document coordination and rent collection follow-up",
      "Ongoing care: scheduled inspections with photos, maintenance coordination and owner-approved repairs",
      "Property administration: follow-up on utility bills, society dues, property-tax dates and renewals",
      "Sale support: local market review, listing and viewing coordination, offer follow-up and closing checklists",
      "Residential support for flats, apartments, independent houses and open plots, subject to local coverage",
      "Document and power-of-attorney coordination based on guidance from your independent lawyer",
    ],
    steps: [
      { title: "Understand your plan", text: "Share the property location, ownership details, priorities and whether you plan to buy, rent, manage or sell." },
      { title: "Confirm local support", text: "We check partner coverage, agree the scope and reporting cadence, and clarify which decisions need your approval." },
      { title: "Coordinate the work", text: "The local partner coordinates agreed visits, tenant or buyer activity, maintenance and transaction follow-ups." },
      { title: "Review and decide", text: "Receive updates, photos and open items so you can make informed decisions from wherever you are." },
    ],
    tags: ["Buying & selling", "Rentals", "Property care", "Local partner"],
    partnerNote:
      "Property work is coordinated through our on-the-ground, RERA-registered real-estate partner; services and coverage vary by city. An independent lawyer should advise on title, contracts, conveyance and powers of attorney. A qualified tax professional should advise on tax and repatriation. We do not guarantee tenants, rental income, property value, sale timing or investment returns.",
    faqs: [
      {
        q: "Which cities and property types do you support?",
        a: "Coverage depends on the property's location and the service needed. We can check availability for flats, apartments, independent houses and open plots before you engage.",
      },
      {
        q: "Can you help me buy or sell a property?",
        a: "Yes. Our local partner can coordinate property search, visits, listing, buyer or seller follow-up and transaction checklists where available. Engage an independent lawyer for title checks, contract advice and conveyance; we do not guarantee a transaction or sale price.",
      },
      {
        q: "Can you manage a rental while I live abroad?",
        a: "Where local coverage is available, the partner can coordinate listing and tenant search, lease-document follow-up, rent tracking, inspections and maintenance. Scope, reporting and approval arrangements are agreed before work starts.",
      },
      {
        q: "How are repairs and expenses approved?",
        a: "We agree an approval and communication process with you before ongoing work begins. The partner shares the details of proposed work so you can review and approve expenses according to that arrangement.",
      },
      {
        q: "How is the service priced?",
        a: "Pricing depends on location and scope. The monthly quote shown is for ongoing property care; ask us for a scope-specific quote for buying, selling or one-time coordination.",
      },
      {
        q: "Do you provide legal, tax or investment advice?",
        a: "No. NRI360 coordinates property services. An independent lawyer advises on title, contracts and powers of attorney; a qualified tax professional advises on tax and repatriation. We do not provide investment advice or promise a financial return.",
      },
    ],
    pricingKey: "property",
  },
  {
    slug: "immigration-coordination",
    summary:
      "Keep immigration documents, agreed milestones and communication organized while licensed attorneys provide legal advice and handle filings.",
    intro:
      "Immigration matters can affect work, education, family and plans across the US and India. NRI360 helps you stay organized around your case: we coordinate with your licensed attorney, organize documents and attorney-confirmed milestones, and keep related career and financial plans in view. Your attorney - not NRI360 - advises on legal options and prepares or files immigration documents.",
    includes: [
      "Referral to a licensed immigration attorney or coordination with your existing counsel",
      "Case intake and a summary of your goals, current stage and timeline for your attorney",
      "Document checklist, collection and organization based on counsel's requirements",
      "Administrative tracking of attorney-confirmed milestones, appointments and follow-ups",
      "Priority date and Visa Bulletin monitoring where relevant, with case-specific interpretation left to your attorney",
      "Visitor visa coordination, including document organization and interview logistics",
      "Career, education and financial planning coordination around attorney guidance",
    ],
    steps: [
      { title: "Map your situation", text: "Outline your goals, current case stage and key dates already confirmed by counsel." },
      { title: "Connect with counsel", text: "Coordinate with a licensed attorney partner or your existing attorney." },
      { title: "Organize the case", text: "Track document requests, appointments and agreed milestones in one clear checklist." },
      { title: "Coordinate next steps", text: "Keep follow-ups moving and align related career, education or financial plans with attorney guidance." },
    ],
    tags: ["Attorney-led", "Case coordination", "Document organization"],
    partnerNote:
      "NRI360 is not a law firm and does not provide immigration legal advice or representation. Licensed immigration attorneys provide legal advice and handle immigration filings.",
    faqs: [
      {
        q: "Does NRI360 provide immigration legal advice or file applications?",
        a: "No. NRI360 provides coordination and organization, not legal advice or representation. A licensed immigration attorney advises on your options and prepares or files immigration applications.",
      },
      {
        q: "Who do I pay for legal work?",
        a: "Attorney and USCIS fees are paid directly to the law firm and the government, not to NRI360.",
      },
      {
        q: "Can you coordinate with my current immigration attorney?",
        a: "Yes. With your authorization, we can help organize documents and coordinate agreed updates and milestones with your existing counsel.",
      },
      {
        q: "Can you guarantee an approval or a processing time?",
        a: "No. Immigration decisions and processing times are determined by government agencies. We help keep coordination and agreed follow-ups organized but cannot guarantee an outcome or timeline.",
      },
    ],
  },
  {
    slug: "eb1a-profile-orchestration",
    summary: "A long-term, evidence-led plan to develop and organize an authentic EB-1A profile for attorney review.",
    intro:
      "A strong EB-1A profile is built from genuine achievements, credible evidence and a clear account of their significance. We help map your record, plan meaningful next steps and organize supporting evidence for your licensed immigration attorney. Our ideal goal is a coherent profile prepared to support a strong final-merits determination; only USCIS decides the case, and approval is never guaranteed.",
    includes: [
      "Achievement and evidence mapping against the EB-1A criteria, with legal interpretation left to your attorney",
      "A personalized roadmap for authentic contributions, recognition, publications, judging or speaking",
      "Milestones for documenting the significance and reach of your work over time",
      "Recommendation-letter planning focused on independent, evidence-backed perspectives",
      "Organized evidence files and progress summaries for your attorney's review",
      "Monthly check-ins to review progress and adjust the development plan",
    ],
    steps: [
      { title: "Map your record", text: "Inventory your achievements and supporting evidence; your attorney advises on legal criteria and eligibility." },
      { title: "Set a roadmap", text: "Choose realistic, authentic milestones for building and documenting your work and recognition." },
      { title: "Develop and document", text: "Track progress and gather credible evidence that shows the context and impact of your contributions." },
      { title: "Prepare for review", text: "Organize the record for your licensed attorney to assess, advise on and, if appropriate, use in a petition." },
    ],
    tags: ["Evidence roadmap", "Sustained acclaim", "Attorney review"],
    partnerNote:
      "NRI360 is not a law firm. We do not provide immigration legal advice, determine eligibility or file petitions. A licensed immigration attorney independently assesses your case and handles legal strategy and filing.",
    faqs: [
      {
        q: "How long does EB-1A Profile Orchestration take?",
        a: "It depends on your existing record and goals. Some profiles need organization; others may need 12 to 24 months or longer to develop and document meaningful achievements. A timeline cannot guarantee eligibility or approval.",
      },
      {
        q: "Do you file the petition?",
        a: "No. Your immigration attorney prepares and files the petition. We help you build and organize the evidence.",
      },
      {
        q: "Is passing the final-merits determination guaranteed?",
        a: "No. Our goal is to help you develop a coherent, well-documented profile for your attorney to assess. USCIS makes the final decision, and no service can guarantee an approval or a particular determination.",
      },
      {
        q: "Do you create publications, awards or judging opportunities for clients?",
        a: "No. Achievements and recognition must be genuine. We help plan legitimate professional development and organize evidence of work you actually do; we do not fabricate credentials or guarantee recognition.",
      },
    ],
    pricingKey: "eb1a",
  },
  {
    slug: "niw-profile-building",
    summary: "A structured plan to define your proposed endeavor and organize genuine evidence of your record for attorney review in an EB-2 National Interest Waiver petition.",
    intro:
      "The EB-2 National Interest Waiver (NIW) lets some professionals self-petition for a green card without an employer's job offer or a labor certification, when their proposed work is in the national interest of the United States. A strong petition rests on a clear proposed endeavor and a well-documented record. We help you define your endeavor, map your real achievements, plan authentic next steps and organize evidence for your licensed immigration attorney. Only USCIS decides the case, and approval is never guaranteed.",
    includes: [
      "Clarify your proposed endeavor in plain language, ready to discuss with your attorney",
      "An inventory of your education, experience, publications, projects, adoption and impact, organized for attorney review",
      "A roadmap of authentic next steps such as research, open-source or industry contributions, standards work, mentoring and speaking",
      "Recommendation-letter planning that identifies independent and expert perspectives; recommenders write the letters in their own words",
      "Organized evidence files, timelines and progress summaries for your attorney",
      "Monthly check-ins to review progress and adjust the plan as your work and evidence develop",
    ],
    steps: [
      { title: "Define the endeavor", text: "Describe what you plan to work on and who it benefits; your attorney advises on how it fits the NIW standard." },
      { title: "Map your record", text: "Inventory your degrees, experience, achievements and supporting evidence in one organized file." },
      { title: "Strengthen and document", text: "Plan genuine contributions and gather credible evidence of progress, impact and independent recognition over time." },
      { title: "Prepare for review", text: "Organize the record for your licensed attorney to assess, advise on and, if appropriate, use in a petition." },
    ],
    tags: ["Self-petition", "Evidence roadmap", "Attorney review"],
    partnerNote:
      "NRI360 is not a law firm. We do not provide immigration legal advice, determine eligibility or file petitions. A licensed immigration attorney independently assesses your case and handles legal strategy and filing.",
    faqs: [
      {
        q: "Who is the National Interest Waiver for?",
        a: "The NIW is an EB-2 category. People with an advanced degree or exceptional ability may be able to ask USCIS to waive the job offer and labor certification when their proposed work is in the U.S. national interest. Your attorney decides whether and how it applies to you.",
      },
      {
        q: "What does USCIS weigh in an NIW case?",
        a: "USCIS applies a three-part test from Matter of Dhanasar: the proposed endeavor has substantial merit and national importance, you are well positioned to advance it, and on balance it would benefit the United States to waive the job offer and labor certification. We organize your evidence around those questions; your attorney analyzes them.",
      },
      {
        q: "How long does NIW Profile Building take?",
        a: "It depends on your existing record and goals. Some profiles mainly need organization; others need several months or more to develop and document meaningful work. A timeline cannot guarantee eligibility or approval, and USCIS sets its own processing times.",
      },
      {
        q: "Do you write the petition or the recommendation letters?",
        a: "No. Your attorney prepares and files the petition. Recommendation letters must be written by recommenders in their own words, based on their knowledge of your work. We help you identify who can speak to it and organize the information they may ask for.",
      },
      {
        q: "Do you create publications, citations or recognition for clients?",
        a: "No. Achievements and recognition must be genuine. We help plan legitimate professional development and organize evidence of work you actually do; we do not fabricate credentials or guarantee recognition.",
      },
      {
        q: "Can I plan for NIW and EB-1A together?",
        a: "Often the same record supports planning for more than one category. We organize your evidence once, and your attorney advises which category, if any, fits your situation.",
      },
    ],
    pricingKey: "niw",
  },
  {
    slug: "visitor-visa",
    summary:
      "Organized preparation for family and friends visiting the US on a B1/B2 visitor visa: documents, a clear timeline and interview logistics, with attorney guidance for legal questions.",
    intro:
      "A visitor visa application goes more smoothly when the paperwork is complete, the story is consistent and the timeline is realistic. NRI360 helps you and your visiting family organize what the application needs and stay on top of appointments and deadlines. We coordinate and organize; we do not decide eligibility, and the decision on every visa is made by the US consular officer. Where a question needs legal advice, a licensed attorney partner provides it.",
    includes: [
      "A plain-language checklist of the documents and information the application and interview typically involve",
      "Help organizing the purpose of travel, itinerary, invitation details and supporting records into a clear, consistent set",
      "Application timeline planning, including appointment scheduling logistics and document deadlines",
      "Interview preparation on what to expect, how to organize your papers and how to present your plans clearly and truthfully",
      "Coordination for families applying together, including parents visiting for a birth, graduation or long stay",
      "Referral to a licensed immigration attorney partner for legal questions, prior refusals or complex travel history",
    ],
    steps: [
      { title: "Understand the trip", text: "Outline who is traveling, why, for how long and any past travel or visa history." },
      { title: "Build the checklist", text: "Confirm the documents and details to gather and who is responsible for each." },
      { title: "Organize and review", text: "Assemble the records into a clear set and check them for consistency before you apply." },
      { title: "Prepare for the appointment", text: "Plan the schedule and logistics, and walk through what the interview involves." },
    ],
    tags: ["Attorney-led", "B1/B2", "Interview preparation", "Document organization"],
    partnerNote:
      "NRI360 is not a law firm and does not provide immigration legal advice or representation. We do not submit applications for you, and no visa outcome is ever guaranteed. Licensed immigration attorneys provide legal advice.",
    faqs: [
      {
        q: "Can you guarantee that a visitor visa will be approved?",
        a: "No. Every visa decision is made by a US consular officer. We help you prepare an organized, accurate application and understand the process, but we cannot guarantee an outcome or a timeline.",
      },
      {
        q: "Does NRI360 give legal advice or file the application?",
        a: "No. NRI360 coordinates and organizes. You complete and submit the application yourself, and a licensed immigration attorney advises on legal questions where needed.",
      },
      {
        q: "Who pays the visa and appointment fees?",
        a: "Government and consular fees are paid directly to the government or its designated provider, not to NRI360.",
      },
      {
        q: "What if a previous application was refused?",
        a: "Share it with us up front. A prior refusal can raise legal questions, so we refer you to a licensed attorney partner for advice and keep the paperwork organized around their guidance.",
      },
    ],
  },
];

/** Identity (name, vertical) from the catalog for each page, in catalog order within each vertical. */
const identity = (slug: string): { pillar: Pillar; name: string } => {
  const found = catalogService(slug) ?? catalogPages.find((p) => p.slug === slug);
  if (!found) throw new Error(`Service page "${slug}" is not in catalog/catalog.json`);
  return { pillar: found.vertical, name: found.name };
};

const catalogOrder = allPillars;
export const services: Service[] = serviceContent
  .map((content) => ({ ...content, ...identity(content.slug) }))
  .sort((a, b) => catalogOrder.indexOf(a.pillar) - catalogOrder.indexOf(b.pillar));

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

export const niwFramework = [
  ["Substantial merit and national importance", "Why your proposed endeavor matters beyond one employer or place, such as to an industry, a field or the public."],
  ["Well positioned to advance it", "Your education, skills, track record, progress so far and plan, supported by evidence."],
  ["Waiver benefits the United States", "Why, on balance, waiving the job offer and labor certification would benefit the country."],
] as const;
