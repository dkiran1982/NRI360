import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { audiences } from "@/lib/content";
import { legalDocs } from "@/lib/legal";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "", "/services", "/media", "/who-we-help", "/pricing", "/about", "/resources", "/resources/eb1a-evidence-checklist", "/blog", "/contact",
    ...services.map((s) => `/services/${s.slug}`),
    ...audiences.map((a) => `/who-we-help/${a.slug}`),
    ...legalDocs.map((d) => `/legal/${d.slug}`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
