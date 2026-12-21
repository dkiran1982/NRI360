import { HeroArt } from "@/components/visuals";
import type { Metadata } from "next";
import { IntakeForm } from "@/components/IntakeForm";
import { allServiceValues } from "@/lib/intake";
import { assessmentMessage, parseEvidenceParam } from "@/lib/eb1a";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start your client profile",
  description: "Tell us who you are and pick the services you need. We reply within one business day.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ service?: string; plan?: string; ev?: string; maj?: string }> };

export default async function Contact({ searchParams }: Props) {
  const { service, plan, ev, maj } = await searchParams;
  const wanted = service === "property-in-india" ? "" : service ?? "";
  const preselect = wanted && allServiceValues.includes(wanted) ? [wanted] : [];
  const initialMessage = wanted === "eb1a-profile-orchestration" ? assessmentMessage(parseEvidenceParam(ev), maj === "1") : "";
  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <section className="bg-paper text-ink">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[.8fr_1.2fr]">
        <div className="space-y-5">
          <p className="eyebrow">Contact</p>
          <div aria-hidden="true" className="hidden max-w-[16rem] md:block"><HeroArt variant="contact" /></div>
          <h1 className="text-4xl font-bold">Start your client profile</h1>
          <p className="text-muted">Tell us who you are and pick the services you need. We review every profile and reply within one business day to schedule your consultation.</p>
          <p className="text-muted">Immigration legal advice and filings are handled by licensed immigration attorneys we work with. Property work in India is handled through a RERA-registered partner.</p>
          <dl className="space-y-4 pt-4">
            {site.email && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-ink">Email</dt>
                <dd><a href={`mailto:${site.email}`} className="font-medium text-navy hover:underline">{site.email}</a></dd>
              </div>
            )}
            {site.phone && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-ink">Phone / WhatsApp</dt>
                <dd><a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-navy hover:underline">{site.phone}</a></dd>
              </div>
            )}
            <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-ink">Office</dt><dd>{site.office}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-3 pt-2">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition-colors hover:border-navy/35 hover:bg-white">Chat on WhatsApp</a>}
            {site.bookingUrl && <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition-colors hover:border-navy/35 hover:bg-white">Book a time</a>}
          </div>
        </div>
        <IntakeForm preselect={preselect} plan={plan ?? ""} initialMessage={initialMessage} />
      </div>
    </section>
  );
}
