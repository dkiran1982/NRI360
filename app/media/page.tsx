import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import Link from "next/link";
import { ButtonLink, CtaBand, FaqList, Notice, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { OutletStrip } from "@/components/OutletStrip";
import { IconTile, StepFlow, type IconName } from "@/components/visuals";
import { mediaHighlights } from "@/lib/media-highlights";
import { pillars, servicesByPillar } from "@/lib/services";

const title = seoTitles.media;
const description =
  "Coordinate publicity for community groups, businesses and professionals with media outlets and social platforms in India and the US. Coverage is never guaranteed.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/media" },
  openGraph: { title: `${title} | NRI360`, description, url: "/media", images: ["/opengraph-image"] },
};


const audiences = [
  { title: "Community groups and associations", text: "Cultural events, fundraisers, temple and school programs, and announcements that deserve wider reach.", icon: "people" as IconName },
  { title: "Small businesses and professionals", text: "A clear story, steady content and a practical mix of PR and digital activity to build trust.", icon: "career" as IconName },
  { title: "Founders and thought leaders", text: "Bylines, speaking and interview preparation to share your expertise with the right audience.", icon: "star" as IconName },
];

const journey: { title: string; text: string; icon: IconName }[] = [
  { title: "Understand the story", text: "Clarify your goals, audience, strengths and what is worth announcing.", icon: "compass" },
  { title: "Prepare the materials", text: "Draft press and social content for your review and approval.", icon: "document" },
  { title: "Reach the right outlets", text: "Coordinate outreach with relevant media and platforms, with any paid placement clearly labeled.", icon: "media" },
  { title: "Review and refine", text: "Look at reach and engagement together and adjust the plan.", icon: "repeat" },
];

const faqs = [
  {
    q: "Do you guarantee press coverage?",
    a: "No. Media outlets control editorial decisions and publication. We prepare and coordinate the work, but coverage is never guaranteed.",
  },
  {
    q: "Are any placements paid?",
    a: "Some channels charge for placements. Any paid placement is clearly identified before you commit, so you can tell it from earned coverage.",
  },
  {
    q: "Are you affiliated with the channels and newspapers you list?",
    a: "No. We list major Telugu outlets and platforms to show the kinds of media we plan outreach around. We are not affiliated with or endorsed by them, and each decides for itself what to publish or broadcast.",
  },
  {
    q: "Do you work in both India and the US?",
    a: "Yes. Our focus is Telugu media in Andhra Pradesh and Telangana, and we also coordinate with social platforms and with outlets in the US.",
  },
  {
    q: "Can media coverage help my immigration case?",
    a: "We do not sell coverage as immigration evidence, and paid placements are not independent recognition. A licensed immigration attorney decides whether any material is relevant to a petition.",
  },
];

export default function MediaHub() {
  const hubServices = servicesByPillar("media");
  return (
    <>
      <PageHero art="media" eyebrow="PR Services" title={title} text={pillars.media.text}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact?service=community-media-services">Start your client profile</ButtonLink>
          <ButtonLink href="/services#pillar-media" variant="light">
            See our PR services
          </ButtonLink>
          <ButtonLink href="/media-desk" variant="ghost">For media managers</ButtonLink>
        </div>
      </PageHero>

      <section id="coordinate" className="light-backdrop scroll-mt-24 py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="What we coordinate" title="Media relations, press materials, interviews, podcasts and news coverage" text="Publicity works best as a connected plan: a clear message, the right outlets and content you have approved. Coverage is never guaranteed." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mediaHighlights.map((o) => (
              <article key={o.title} className="bento-card space-y-4">
                <IconTile name={o.icon} />
                <h3 className="text-lg text-navy-deep">{o.title}</h3>
                <p className="text-[0.95rem] leading-7 text-muted">{o.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="outlets" className="dark-band scroll-mt-24 py-24 sm:py-32">
        <div className="wrap">
          <SectionHead
            tone="dark"
            eyebrow="Telugu media landscape"
            title="Satellite channels, print and social platforms"
            text="We focus on the Telugu media your community actually watches and reads: major news channels, leading dailies, digital brands and social platforms."
          />
          <OutletStrip tone="dark" />
        </div>
      </section>

      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Who it is for" title="Stories worth sharing" />
          <div className="grid gap-4 md:grid-cols-3">
            {audiences.map((a) => (
              <article key={a.title} className="bento-card space-y-4">
                <IconTile name={a.icon} size="sm" tone="saffron" />
                <h3 className="text-lg text-navy-deep">{a.title}</h3>
                <p className="text-[0.95rem] leading-7 text-muted">{a.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="How it works" title="A simple, reviewed process" />
          <StepFlow items={journey} label="How media support works" />
        </div>
      </section>

      <section id="services" className="light-backdrop scroll-mt-24 py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Services" title="Our media and publicity services" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hubServices.map((s) => <ServiceCard key={s.slug} s={s} />)}
          </div>
          <div className="mt-6 max-w-3xl">
            <Notice>Media outlets control editorial decisions and publication. Coverage is not guaranteed, and any paid placement will be clearly identified.</Notice>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-panel py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Questions about media and publicity" />
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand title="Tell us what you want to announce" text="Share your goals and audience. We will review your profile and reply within one business day." />
    </>
  );
}
