import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { BlogIndex } from "@/components/BlogIndex";
import { getPublishedPosts } from "@/lib/blog-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: seoTitles.blog,
  description: "Articles, updates and practical insights for Indians building their lives across the US and India.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  return (
    <>
      <PageHero eyebrow="NRI360 insights" title="Articles & news" text="Ideas, updates and useful perspectives for life across the US and India." />
      <BlogIndex posts={posts} />
    </>
  );
}
