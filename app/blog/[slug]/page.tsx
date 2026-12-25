import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/BlogArticle";
import { JsonLd } from "@/components/ui";
import { getPublishedPost } from "@/lib/blog-server";
import { blogCategoryName } from "@/lib/catalog";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt || undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: `${title} | ${site.name}`,
      description,
      url: `/blog/${post.slug}`,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      authors: [post.author],
      tags: post.tags,
      images: ["/opengraph-image"],
    },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  const url = `${site.url}/blog/${post.slug}`;
  const category = blogCategoryName(post.category);
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.meta_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    mainEntityOfPage: url,
    image: `${site.url}/opengraph-image`,
    ...(category ? { articleSection: category } : {}),
    ...(post.tags.length ? { keywords: post.tags.join(", ") } : {}),
  };
  const crumbs = [
    { name: "Home", url: site.url },
    { name: "Blog", url: `${site.url}/blog` },
    ...(category ? [{ name: category, url: `${site.url}/blog/category/${post.category}` }] : []),
    { name: post.title, url },
  ];
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };
  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <BlogArticle post={post} />
    </>
  );
}
