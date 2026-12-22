import type { Metadata } from "next";
import { AdminConsultations } from "@/components/AdminConsultations";
import { BrandShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Consultation requests",
  robots: { index: false, follow: false },
};

export default function AdminConsultationsPage() {
  return (
    <BrandShell eyebrow="Consultation requests">
      <AdminConsultations />
    </BrandShell>
  );
}
