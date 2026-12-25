// The one definition of NRI360's verticals and services. Everything else reads from here:
// the site pages, booking form, footer, admin screens, API access rules, emails and the blog.
// The API has an identical copy at backend/app/catalog.json: edit catalog/catalog.json, then run `npm run sync:catalog`.
import raw from "../catalog/catalog.json";

export type VerticalKey = "career" | "education" | "wealth" | "immigration" | "media";
export type IntakeMore = "eb1a" | "niw" | "research" | "ivy" | "admissions" | "property";

export type CatalogVertical = {
  key: VerticalKey;
  label: string;
  title: string;
  text: string;
  /** Subdomain for the four verticals that have their own landing site; Media lives at `path` on the main site. */
  subdomain?: string;
  path?: string;
};

export type CatalogService = {
  slug: string;
  vertical: VerticalKey;
  /** One name, used everywhere (pages, form, portal, emails). */
  name: string;
  /** Partner or scope disclosure shown beside the name on the booking form. */
  note?: string;
  /** Slug of the marketing page when this service shares another service's page. */
  page?: string;
  /** Follow-up question block shown on the booking form. */
  more?: IntakeMore;
};

export type CatalogPage = { slug: string; vertical: VerticalKey; name: string };

export const rootDomain: string = process.env.NEXT_PUBLIC_ROOT_DOMAIN || raw.rootDomain;
export const catalogVerticals = raw.verticals as CatalogVertical[];
export const catalogServices = raw.services as CatalogService[];
export const catalogPages = raw.pages as CatalogPage[];
export const blogCategories = raw.blogCategories as { slug: string; name: string }[];
export const blogCategoryName = (slug: string) => blogCategories.find((c) => c.slug === slug)?.name ?? "";

export const verticalKeys = catalogVerticals.map((v) => v.key);
export const serviceSlugs = catalogServices.map((s) => s.slug);

export const catalogVertical = (key: string) => catalogVerticals.find((v) => v.key === key);
export const catalogService = (slug: string) => catalogServices.find((s) => s.slug === slug);
export const servicesOf = (key: VerticalKey) => catalogServices.filter((s) => s.vertical === key);

/** Human name for any service or marketing-page slug. Falls back to the slug itself. */
export function serviceName(slug: string): string {
  return catalogService(slug)?.name ?? catalogPages.find((p) => p.slug === slug)?.name ?? slug;
}

/** Name plus partner note, as shown on the booking form. */
export function serviceFormLabel(s: CatalogService): string {
  return s.note ? `${s.name} (${s.note})` : s.name;
}
