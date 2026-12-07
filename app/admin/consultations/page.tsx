import type { Metadata } from "next";
import { AdminConsultations } from "@/components/AdminConsultations";

export const metadata: Metadata = {
  title: "Consultation requests",
  robots: { index: false, follow: false },
};

export default function AdminConsultationsPage() {
  return <AdminConsultations />;
}
