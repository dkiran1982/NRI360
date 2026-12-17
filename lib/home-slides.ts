import { allPillars, pillars, serviceHref, servicesByPillar, type Pillar } from "@/lib/services";

export type HomeSlide = {
  key: Pillar;
  label: string;
  title: string;
  text: string;
  /** Where "Explore" goes: the vertical's subdomain site, or /media for PR Services. */
  href: string;
  services: { name: string; href: string }[];
};

/** One slide per vertical, in catalog order, all taken from the shared catalog. */
export function homeSlides(): HomeSlide[] {
  return allPillars.map((key) => ({
    key,
    label: pillars[key].label,
    title: pillars[key].title,
    text: pillars[key].text,
    href: pillars[key].href,
    services: servicesByPillar(key).map((s) => ({ name: s.name, href: serviceHref(key, s.slug) })),
  }));
}
