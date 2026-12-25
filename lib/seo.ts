// Search titles and descriptions, kept in one place so they can be reviewed together.
// Titles are the text shown in search results: put the words people search for first, and keep each
// to about 50 characters, because the layout adds " | NRI360" (60 characters in all is the target).

export const seoTitles = {
  home: "NRI360: Career, Money and Property Services for NRIs",
  services: "Services: Career, Education, Wealth and Immigration",
  whoWeHelp: "Who We Help: NRI Services by Life Stage",
  pricing: "Pricing and Packages for NRI Services",
  about: "About NRI360: Built by an NRI, for NRIs",
  resources: "NRI Guides, Checklists and Webinars",
  blog: "NRI Blog: Career, Money, Property and Status",
  contact: "Book a Consultation: Start Your Client Profile",
  media: "PR Services for Community Groups and Businesses",
  mediaDesk: "Media Desk: One Contact for Community Stories",
} as const;

export const serviceTitles: Record<string, string> = {
  "career-orchestration": "Career Planning for Indians in the US",
  "training-and-job-search": "Job Search and Skills Training in the US",
  admissions: "US University Admissions Guidance",
  "research-academic-projects": "Research Projects for College Applications",
  "ivy-league-pathway": "Ivy League Pathway Program for Students",
  "wealth-management": "NRI Wealth Planning for US and India",
  "financial-advocacy": "Financial Advocacy for NRIs in the US",
  "financial-management": "US and India Financial Management for NRIs",
  "tax-filing-help": "US and India Tax Filing Help for NRIs",
  "property-in-india": "NRI Property Services in India",
  "immigration-coordination": "Immigration Coordination with Attorneys",
  "eb1a-profile-orchestration": "EB-1A Profile Planning for Attorney Review",
  "niw-profile-building": "NIW Profile Planning for Attorney Review",
  "visitor-visa": "B1/B2 Visitor Visa Preparation Help",
  "community-media-services": "Community Media and Press Services",
  "personality-building-services": "Professional Presence and Personal Branding",
  "pr-and-digital-marketing": "Digital Marketing and Social Media Services",
  "branding-strategies": "Brand Strategy for Businesses and Practices",
};

export const audienceTitles: Record<string, string> = {
  "f1-students": "F-1 Students and OPT: Career and Admissions Plan",
  "h1b-professionals": "H-1B Professionals: Career, Money and Status Plan",
  "h4-spouses": "H-4 Spouses: Restart Your Career in the US",
  "green-card-holders": "Green Card Holders: Career and Wealth Planning",
  "us-citizens": "US Citizens with Family and Property in India",
  "property-owners": "Managing Property in India from the US",
  "returning-to-india": "Returning to India: Moving-Back Plan for NRIs",
};

// Each legal page gets its own description (they used to repeat the homepage text).
export const legalDescriptions: Record<string, string> = {
  privacy: "How NRI360 collects, uses and shares your information, what we never ask for, and how to access or delete your data.",
  terms: "The terms for using NRI360's coordination, consulting, training and advocacy services, including what we do not guarantee.",
  refunds: "NRI360's refund and cancellation policy for consultations, packages and retainers, and how partner fees are handled.",
  cookies: "Which cookies and analytics NRI360 uses on this website, and how to control them.",
  disclaimer: "NRI360 is not a law firm, investment adviser or tax preparer. How we work with licensed partners and what our information covers.",
};
