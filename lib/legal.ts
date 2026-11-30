export type LegalDoc = { slug: string; title: string; sections: { h: string; p: string[] }[] };

export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    sections: [
      { h: "What we collect", p: ["Contact details, current visa status, the services you are interested in, and any documents you choose to share with us."] },
      { h: "How we use it", p: ["To respond to you, deliver the services you sign up for, and coordinate with partners you authorize, such as an immigration attorney, CPA, registered investment adviser or property partner."] },
      { h: "Sharing", p: ["We share your information only with partners you approve and with service providers that help us operate, such as payment, scheduling, CRM and email tools. We never sell your personal information."] },
      { h: "What we never ask for", p: ["We never ask for passwords, one-time codes, full card numbers or bank account numbers through this site."] },
      { h: "Security and retention", p: ["[Confirm before launch:] We use access controls and encryption, and keep information only as long as needed for your services and our legal obligations."] },
      { h: "Your choices", p: ["To access, correct or delete your information, email [privacy email]."] },
    ],
  },
  {
    slug: "terms",
    title: "Terms of service",
    sections: [
      { h: "Our services", p: ["NRI360 provides coordination, consulting, training and advocacy services. NRI360 is not a law firm, a registered investment adviser or a tax preparer. Legal, investment and tax services are provided by independent licensed partners under their own agreements with you."] },
      { h: "No guarantees", p: ["We do not guarantee any visa, admission, employment, investment or financial outcome. You agree to give us accurate information and to review decisions with the relevant licensed professional."] },
      { h: "Fees and agreements", p: ["Fees, scope and timelines for each package are set out in your service agreement."] },
      { h: "Governing law", p: ["These terms are governed by the laws of the State of Texas. [Attorney to complete liability, dispute and termination clauses.]"] },
    ],
  },
  {
    slug: "refunds",
    title: "Refund and cancellation policy",
    sections: [
      { h: "Consultations", p: ["[Your policy, for example: full refund if cancelled at least 24 hours before the scheduled time.]"] },
      { h: "Packages and retainers", p: ["[Your policy for work not yet started, partial refunds and monthly cancellations.]"] },
      { h: "Partner fees", p: ["Fees paid to partner attorneys, advisers, CPAs or property firms follow their own refund terms."] },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie policy",
    sections: [
      { h: "Cookies we use", p: ["This site uses only the cookies needed for it to work, if any. If analytics are enabled, we use a privacy-friendly tool that does not use cookies for tracking. If that changes, we will list the tools here and ask for your consent where required."] },
    ],
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    sections: [
      { h: "General information", p: ["Information on this site is general and may change. It is not legal, investment or tax advice."] },
      { h: "Licensed partners", p: ["Immigration legal services are provided by licensed attorneys, investment advice by a registered investment adviser partner, tax filings by qualified tax professionals, and property transactions by a RERA-registered partner."] },
      { h: "Testimonials", p: ["Any testimonials reflect individual experiences, shared with written permission, and are not a guarantee of any outcome."] },
    ],
  },
];

export const getLegal = (slug: string) => legalDocs.find((d) => d.slug === slug);
