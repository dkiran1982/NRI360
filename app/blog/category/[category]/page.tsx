import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui";
import { BlogIndex } from "@/components/BlogIndex";
import { blogCategories, blogCategoryName } from "@/lib/catalog";
import { getPublishedPosts } from "@/lib/blog-server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const name = blogCategoryName(category);
  if (!name) return {};
  return {
    title: `${name}: NRI360 Articles`,
    description: `Articles on ${name.toLowerCase()} for Indians in the US, from the NRI360 team.`,
    alternates: { canonical: `/blog/category/${category}` },
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  if (!blogCategories.some((c) => c.slug === category)) notFound();
  const posts = await getPublishedPosts(category);
  return (
    <>
      <PageHero eyebrow="NRI360 insights" title={blogCategoryName(category)} text="Practical articles from the NRI360 team." />
      <BlogIndex posts={posts} category={category} />
    </>
  );
}
