export const site = {
  name: "NRI360",
  tagline: "Your one-stop partner for life across borders.",
  description:
    "Career orchestration and professional growth, US education and admissions, wealth and property services, and attorney-led immigration coordination for Indians in the US.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  office: process.env.NEXT_PUBLIC_OFFICE || "Dallas, TX",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
};

export const socials = [
  { name: "YouTube", href: "https://www.youtube.com/@NRI360hub" },
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61596665083662" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/nri360-services/" },
  { name: "X", href: "https://x.com/nri360" },
  { name: "WhatsApp channel", href: "https://whatsapp.com/channel/0029VbEPxEm5vKACqZO6Bh2E" },
] as const;

export const disclaimer =
  "NRI360 is not a law firm, a registered investment adviser or a tax preparer, and does not provide legal, investment or tax advice. Immigration legal services are provided by licensed attorneys, investment advice by a registered investment adviser partner, and tax filings by qualified tax professionals. Information on this site is general and may change; check current USCIS and Indian regulatory guidance for your situation.";

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/media", label: "PR Services" },
  { href: "/who-we-help", label: "Who we help" },
  { href: "/pricing", label: "Pricing" },
  { href: "/resources", label: "Resources" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];
