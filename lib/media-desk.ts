import { rootDomain } from "./catalog";
import type { IconName } from "../components/visuals";

/** The media-managers landing page lives at media.<root domain> (rewritten from "/" in proxy.ts) and at /media-desk on any host. */
export const mediaDesk = {
  host: `media.${rootDomain}`,
  url: `https://media.${rootDomain}`,
  path: "/media-desk",
  summaryPdf: "/media-desk/NRI360-PR-Services-Summary.pdf",
  title: "For media managers",
  description:
    "One desk for the stories of the NRI community. NRI360 gives Telugu and English media desks a single point of contact for community, business and professional news in the US and India. Coverage is never guaranteed.",
};

type Item = { title: string; text: string; icon: IconName };

export const desksReceive: Item[] = [
  { title: "Ready press materials", text: "Press releases, media advisories, fact sheets and event briefs in one clear format.", icon: "document" },
  { title: "Checked facts", text: "Names, dates, venues and quotes confirmed with the sender before they reach you.", icon: "check" },
  { title: "One named coordinator", text: "A single person to call for clarifications, visuals and spokespeople.", icon: "people" },
  { title: "Early, dated briefs", text: "Event details shared in advance, with updates if anything changes.", icon: "calendar" },
  { title: "Guests ready to talk", text: "Interview, panel and podcast guests with talking points, briefed in advance.", icon: "mic" },
  { title: "Paid or earned, labeled", text: "Any placement request is flagged as such, up front. News stays news.", icon: "shield" },
];

export const storyJourney: Item[] = [
  { title: "Understand the story", text: "We meet the client, clarify goals and audience, and decide what is worth announcing.", icon: "compass" },
  { title: "Prepare the materials", text: "Press and social content is drafted, checked and approved by the client before anything is sent.", icon: "document" },
  { title: "Reach the right desk", text: "The pitch goes to the editor, producer or host who covers it, with visuals and a named contact.", icon: "media" },
  { title: "Follow up and review", text: "We answer questions fast, then track coverage and share what worked.", icon: "repeat" },
];

export const groundRules: Item[] = [
  { title: "Editorial independence", text: "You decide what to publish or broadcast. We never promise coverage to a client.", icon: "shield" },
  { title: "Paid placements are labeled", text: "If a channel charges, it is identified before anyone commits, apart from earned coverage.", icon: "flag" },
  { title: "Client-approved content", text: "Materials are reviewed and approved by the client before we send them.", icon: "check" },
  { title: "No false affiliations", text: "We are not affiliated with or endorsed by any outlet, and we never imply it.", icon: "scale" },
];

export const storyAudiences: Item[] = [
  { title: "Community groups and associations", text: "Cultural events, fundraisers, temple and school programs, and announcements that deserve wider reach.", icon: "people" },
  { title: "Small businesses and professionals", text: "Openings, milestones and expert voices with a clear story, backed by steady content.", icon: "career" },
  { title: "Founders and thought leaders", text: "Bylines, speaking and interview-ready guests who can explain their field to your audience.", icon: "star" },
];

export const waysToWork: Item[] = [
  { title: "Preferred contact desk", text: "Your team names NRI360 as a contact for community submissions, with an agreed format and lead time.", icon: "chat" },
  { title: "Event briefings", text: "Advance briefs for community events and launches, with access to organizers and spokespeople.", icon: "calendar" },
  { title: "Guests and interviews", text: "Briefed guests for interviews, talk shows and podcasts on topics your audience asks about.", icon: "mic" },
  { title: "Columns and features", text: "Articles and opinion pieces from community experts, written for your editor's review.", icon: "pen" },
  { title: "Sponsored content", text: "Where a channel offers paid placements, rates and labels are agreed in advance and kept separate from news.", icon: "news" },
];
