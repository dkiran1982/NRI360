import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, Notice, PageHero, SectionHead, ServiceCard } from "@/components/ui";
import { OutletStrip } from "@/components/OutletStrip";
import { IconTile, StepFlow, type IconName } from "@/components/visuals";
import { pillars, servicesByPillar } from "@/lib/services";

const title = "Community Media & Publicity";
const description =
  "Coordinate publicity for community groups, businesses and professionals with media outlets and social platforms in India and the US. Coverage is never guaranteed.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/media" },
  openGraph: { title: `${title} | NRI360`, description, url: "/media" },
};

const offerings: { title: string; text: string; icon: IconName }[] = [
  { title: "Press materials", text: "Prepare press releases, community announcements and event briefs for your review.", icon: "document" },
  { title: "Media outreach", text: "Coordinate story pitches, interview planning and follow-up with relevant Telugu channels, newspapers and digital outlets.", icon: "media" },
  { title: "Social amplification", text: "Adapt approved announcements for social channels and community audiences.", icon: "people" },
  { title: "Visibility and web presence", text: "Clarify your message and improve how your organization or profile appears online.", icon: "search" },
];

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
      <PageHero art="media" eyebrow="Media hub" title={title} text={pillars.media.text}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/contact?service=pr-and-digital-marketing" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-saffron px-5 py-3 text-sm font-bold text-navy-deep shadow-sm shadow-black/10 transition-colors hover:bg-saffron-soft">
            Start your client profile
          </Link>
          <Link href="/services/pr-and-digital-marketing" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition-colors hover:border-navy/35 hover:bg-navy/5">
            See the PR service
          </Link>
        </div>
      </PageHero>

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="What we coordinate" title="From announcement to audience" text="Publicity works best as a connected plan: a clear message, the right outlets and content you have approved." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {offerings.map((o) => (
              <article key={o.title} className="card space-y-3">
                <IconTile name={o.icon} />
                <h3 className="text-base font-semibold">{o.title}</h3>
                <p className="text-sm text-muted">{o.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="outlets" className="scroll-mt-24 border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead
            eyebrow="Telugu media landscape"
            title="Satellite channels, print and social platforms"
            text="We focus on the Telugu media your community actually watches and reads: major news channels, leading dailies, digital brands and social platforms."
          />
          <OutletStrip />
        </div>
      </section>

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="Who it is for" title="Stories worth sharing" />
          <div className="grid gap-4 md:grid-cols-3">
            {audiences.map((a) => (
              <article key={a.title} className="card space-y-3">
                <IconTile name={a.icon} size="sm" tone="saffron" />
                <h3 className="text-base font-semibold">{a.title}</h3>
                <p className="text-sm text-muted">{a.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-panel py-16">
        <div className="wrap">
          <SectionHead eyebrow="How it works" title="A simple, reviewed process" />
          <StepFlow items={journey} label="How media support works" />
        </div>
      </section>

      <section id="services" className="scroll-mt-24 py-16">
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

      <section className="py-16">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Questions about media and publicity" />
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand title="Tell us what you want to announce" text="Share your goals and audience. We will review your profile and reply within one business day." />
    </>
  );
}
