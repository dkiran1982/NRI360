import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import { IntakeForm } from "@/components/IntakeForm";
import { MonumentWordmark } from "@/components/ui";
import { allServiceValues } from "@/lib/intake";
import { site } from "@/lib/site";
import { SocialLinks } from "@/components/SocialLinks";
export const metadata: Metadata = {
  title: seoTitles.contact,
  description: "Tell us who you are and pick the services you need. We reply within one business day.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ service?: string; plan?: string }> };

export default async function Contact({ searchParams }: Props) {
  const { service, plan } = await searchParams;
  const wanted = service === "property-in-india" ? "" : service ?? "";
  const preselect = wanted && allServiceValues.includes(wanted) ? [wanted] : [];
  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <section className="hero-backdrop relative overflow-hidden text-white">
      <div className="wrap-wide relative pb-24 pt-14 sm:pb-32 sm:pt-16">
        <MonumentWordmark />
        <div className="mt-12 grid gap-14 sm:mt-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div>
            <p className="eyebrow-light rise flex items-center gap-3" style={{ animationDelay: "120ms" }}>
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
              Contact · US ↔ India
            </p>
            <h1 className="rise mt-7 text-[3.4rem] leading-[0.98] sm:text-7xl lg:text-[5.2rem]" style={{ animationDelay: "210ms" }}>
              Start your client profile
            </h1>
            <p className="rise mt-8 max-w-xl text-lg leading-8 text-mist sm:text-[1.3rem] sm:leading-9" style={{ animationDelay: "310ms" }}>
              Tell us who you are and pick the services you need. We review every profile and reply within one business day to schedule your consultation.
            </p>
            <p className="rise mt-6 max-w-xl leading-8 text-mist/85" style={{ animationDelay: "400ms" }}>
              Immigration legal advice and filings are handled by licensed immigration attorneys we work with. Property work in India is handled through a RERA-registered partner.
            </p>
            <dl className="glass-card rise mt-12 space-y-0 !p-0" style={{ animationDelay: "490ms" }}>
              {site.email && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.09] px-7 py-5">
                  <dt className="eyebrow-light">Email</dt>
                  <dd><a href={`mailto:${site.email}`} className="break-all font-semibold text-white underline-offset-4 hover:text-saffron-soft hover:underline">{site.email}</a></dd>
                </div>
              )}
              {site.phone && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.09] px-7 py-5">
                  <dt className="eyebrow-light">Phone / WhatsApp</dt>
                  <dd><a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-white underline-offset-4 hover:text-saffron-soft hover:underline">{site.phone}</a></dd>
                </div>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-7 py-5">
                <dt className="eyebrow-light">Office</dt>
                <dd className="font-semibold text-white">{site.office}</dd>
              </div>
            </dl>
            <div className="rise mt-8" style={{ animationDelay: "540ms" }}>
              <p className="eyebrow-light">Follow NRI360</p>
              <SocialLinks className="mt-3" />
            </div>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "570ms" }}>
              {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full border border-white/30 bg-white/[0.05] px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/[0.11]">Chat on WhatsApp</a>}
              {site.bookingUrl && <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full border border-white/30 bg-white/[0.05] px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/[0.11]">Book a time</a>}
            </div>
          </div>
          <div className="rise" style={{ animationDelay: "380ms" }}>
            <IntakeForm preselect={preselect} plan={plan ?? ""} />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
    </section>
  );
}
