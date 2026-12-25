import type { Metadata } from "next";
import { seoTitles } from "@/lib/seo";
import { ButtonLink, CtaBand, Notice, PageHero, SectionHead } from "@/components/ui";
import { IconTile, StepFlow } from "@/components/visuals";
import { SocialLinks } from "@/components/SocialLinks";
import { desksReceive, groundRules, mediaDesk, storyAudiences, storyJourney, waysToWork } from "@/lib/media-desk";
import { site } from "@/lib/site";

const canonical = `${mediaDesk.url}/`;

export const metadata: Metadata = {
  title: seoTitles.mediaDesk,
  description: mediaDesk.description,
  alternates: { canonical },
  openGraph: { title: `${seoTitles.mediaDesk} | NRI360`, description: mediaDesk.description, url: canonical, images: ["/opengraph-image"] },
};

export default function MediaDeskPage() {
  return (
    <>
      <PageHero
        art="media"
        eyebrow="For media managers"
        title="One desk for the stories of the NRI community"
        text="A single point of contact between Telugu and English media desks and the community groups, businesses and professionals of the US and India."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/contact?service=community-media-services">Contact the media desk</ButtonLink>
          <ButtonLink href={mediaDesk.summaryPdf} variant="light">Download the one-page summary</ButtonLink>
        </div>
      </PageHero>

      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="The problem we solve" title="Community stories reach your desk in every shape" text="Many senders, unchecked facts, late details and unclear paid-or-earned requests. We standardise what reaches you, so your team can spend its time editing." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {desksReceive.map((item) => (
              <article key={item.title} className="bento-card space-y-4">
                <IconTile name={item.icon} />
                <h3 className="text-lg text-navy-deep">{item.title}</h3>
                <p className="text-[0.95rem] leading-7 text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="How a story reaches you" title="Four steps, with your desk at the third" text="Tell us what you cover, how you like to be pitched and when, and we shape every pitch to fit." />
          <StepFlow items={storyJourney} label="How a story reaches your desk" />
        </div>
      </section>

      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Ground rules" title="Built for trust with editors" text="These apply to every story we send." />
          <div className="grid gap-4 sm:grid-cols-2">
            {groundRules.map((item) => (
              <article key={item.title} className="bento-card flex gap-5">
                <IconTile name={item.icon} size="sm" tone="saffron" />
                <div className="space-y-2">
                  <h3 className="text-lg text-navy-deep">{item.title}</h3>
                  <p className="text-[0.95rem] leading-7 text-muted">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dark-band py-24 sm:py-32">
        <div className="wrap">
          <SectionHead tone="dark" eyebrow="The stories we bring you" title="Stories worth sharing" text="The audience behind these stories lives between the US and India, and follows Telugu and English media on both sides." />
          <div className="grid gap-4 md:grid-cols-3">
            {storyAudiences.map((item) => (
              <article key={item.title} className="bento-card space-y-4">
                <IconTile name={item.icon} size="sm" tone="saffron" />
                <h3 className="text-lg text-navy-deep">{item.title}</h3>
                <p className="text-[0.95rem] leading-7 text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="light-backdrop py-24 sm:py-32">
        <div className="wrap">
          <SectionHead eyebrow="Ways to work together" title="Starting points for discussion" text="We adapt to how your desk already works, or build a model around you." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {waysToWork.map((item) => (
              <article key={item.title} className="bento-card space-y-4">
                <IconTile name={item.icon} />
                <h3 className="text-lg text-navy-deep">{item.title}</h3>
                <p className="text-[0.95rem] leading-7 text-muted">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 max-w-3xl">
            <Notice>Media outlets control editorial decisions and publication. Coverage is never guaranteed, any paid placement is clearly identified, and NRI360 is not affiliated with any media outlet.</Notice>
          </div>
        </div>
      </section>

      <section className="dark-band py-24 sm:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <SectionHead tone="dark" eyebrow="Media desk" title="Start with a 30-minute call" text="No commitment needed. Tell us how your desk works and we will take it from there." />
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/contact?service=community-media-services">Contact the media desk</ButtonLink>
              <ButtonLink href={mediaDesk.summaryPdf} variant="light">Download the summary (PDF)</ButtonLink>
            </div>
          </div>
          <div className="space-y-6">
            <dl className="glass-card space-y-4 !p-7 text-white">
              {site.email && (
                <div>
                  <dt className="eyebrow-light">Email</dt>
                  <dd className="mt-1"><a href={`mailto:${site.email}`} className="break-all font-semibold underline-offset-4 hover:text-saffron-soft hover:underline">{site.email}</a></dd>
                </div>
              )}
              {site.phone && (
                <div>
                  <dt className="eyebrow-light">Phone</dt>
                  <dd className="mt-1"><a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="font-semibold underline-offset-4 hover:text-saffron-soft hover:underline">{site.phone}</a></dd>
                </div>
              )}
              <div>
                <dt className="eyebrow-light">Office</dt>
                <dd className="mt-1 font-semibold">{site.office}</dd>
              </div>
            </dl>
            <div>
              <p className="eyebrow-light">Follow NRI360</p>
              <SocialLinks className="mt-3" />
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Let's make community news easier to report" text="Share how your desk takes community stories. We will reply within one business day." />
    </>
  );
}
