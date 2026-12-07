import type { Metadata } from "next";
import { ClientPortal } from "@/components/ClientPortal";

export const metadata: Metadata = {
  title: "Client portal",
  description: "Sign in securely to view your NRI360 consultation requests.",
  robots: { index: false, follow: false },
};

export default function ClientPortalPage() {
  return <ClientPortal />;
}
