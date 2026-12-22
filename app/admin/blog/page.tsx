import type { Metadata } from "next";
import { BlogAdmin } from "@/components/BlogAdmin";
import { BrandShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Blog administration",
  robots: { index: false, follow: false },
};

export default function BlogAdminPage() {
  return (
    <BrandShell eyebrow="Blog administration">
      <BlogAdmin />
    </BrandShell>
  );
}
