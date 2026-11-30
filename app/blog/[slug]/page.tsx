import type { Metadata } from "next";
import { BlogArticle } from "@/components/BlogArticle";

export const metadata: Metadata = {
  title: "Article",
};

export default function BlogArticlePage() {
  return <BlogArticle />;
}
