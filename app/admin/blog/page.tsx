import type { Metadata } from "next";
import { BlogAdmin } from "@/components/BlogAdmin";

export const metadata: Metadata = {
  title: "Blog administration",
  robots: { index: false, follow: false },
};

export default function BlogAdminPage() {
  return <BlogAdmin />;
}
