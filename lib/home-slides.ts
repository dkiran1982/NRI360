import { allPillars, pillars, type Pillar } from "@/lib/services";

export type HomeSlide = {
  key: Pillar;
  label: string;
  title: string;
  text: string;
  /** Where "Explore" goes: the vertical's subdomain site, or /media for PR Services. */
  href: string;
  subcategories: string[];
};

const subcategories: Record<Pillar, string[]> = {
  career: ["Career strategy", "Training and job search"],
  education: ["Admissions", "Academic research", "Ivy League pathway"],
  wealth: ["Wealth and finance", "Financial advocacy", "Property in India", "Tax filing"],
  immigration: ["Visa coordination", "EB-1A profile", "NIW profile"],
  media: ["Community media", "Personal branding", "Digital marketing", "Brand strategy"],
};

/** One slide per vertical, in catalog order, all taken from the shared catalog. */
export function homeSlides(): HomeSlide[] {
  return allPillars.map((key) => ({
    key,
    label: pillars[key].label,
    title: pillars[key].title,
    text: pillars[key].text,
    href: pillars[key].href,
    subcategories: subcategories[key],
  }));
}
