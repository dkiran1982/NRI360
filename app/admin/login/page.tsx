import type { Metadata } from "next";
import { AdminLogin } from "@/components/AdminLogin";
import { BrandShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <BrandShell eyebrow="Admin sign in">
      <AdminLogin />
    </BrandShell>
  );
}
