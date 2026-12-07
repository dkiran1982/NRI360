import type { Metadata } from "next";
import { IntakeForm } from "@/components/IntakeForm";
import { allServiceValues } from "@/lib/intake";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start your client profile",
  description: "Tell us who you are and pick the services you need. We reply within one business day.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ service?: string; plan?: string }> };

export default async function Contact({ searchParams }: Props) {
  const { service, plan } = await searchParams;
  const alias: Record<string, string> = { "property-in-india": "property-rental" };
  const wanted = service ? alias[service] ?? service : "";
  const preselect = wanted && allServiceValues.includes(wanted) ? [wanted] : [];
  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <section className="bg-navy text-white">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[.8fr_1.2fr]">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">Contact</p>
          <h1 className="text-4xl font-bold">Start your client profile</h1>
          <p className="text-mist">Tell us who you are and pick the services you need. We review every profile and reply within one business day to schedule your consultation.</p>
          <p className="text-mist">Immigration legal advice and filings are handled by licensed immigration attorneys we work with. Property work in India is handled through a RERA-registered partner.</p>
          <dl className="space-y-4 pt-4">
            {site.email && (
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-saffron-soft">Email</dt>
                <dd><a href={`mailto:${site.email}`} className="hover:text-saffron-soft">{site.email}</a></dd>
              </div>
            )}
            {site.phone && (
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-saffron-soft">Phone / WhatsApp</dt>
                <dd><a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="hover:text-saffron-soft">{site.phone}</a></dd>
              </div>
            )}
            <div><dt className="text-xs uppercase tracking-[0.14em] text-saffron-soft">Office</dt><dd>{site.office}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-3 pt-2">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 px-5 py-3 text-sm font-bold hover:bg-white/10">Chat on WhatsApp</a>}
            {site.bookingUrl && <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 px-5 py-3 text-sm font-bold hover:bg-white/10">Book a time</a>}
          </div>
        </div>
        <IntakeForm preselect={preselect} plan={plan ?? ""} />
      </div>
    </section>
  );
}
