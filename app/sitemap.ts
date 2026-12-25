import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { audiences } from "@/lib/content";
import { legalDocs } from "@/lib/legal";
import { site } from "@/lib/site";
import { getPublishedPosts } from "@/lib/blog-server";

// Built on request, so newly published articles appear without a new deploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    "", "/services", "/media", "/who-we-help", "/pricing", "/about", "/resources", "/blog", "/contact",
    ...services.map((s) => `/services/${s.slug}`),
    ...audiences.map((a) => `/who-we-help/${a.slug}`),
    ...legalDocs.map((d) => `/legal/${d.slug}`),
  ];
  const pages: MetadataRoute.Sitemap = paths.map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));

  const posts = await getPublishedPosts();
  const articles: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  const categories = [...new Set(posts.map((p) => p.category).filter(Boolean))].map((slug) => ({
    url: `${site.url}/blog/category/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));
  return [...pages, ...articles, ...categories];
}
