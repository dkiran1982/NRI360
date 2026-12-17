export type MediaHighlight = { title: string; text: string; icon: "media" | "document" | "pen" | "chat" | "mic" | "news" | "people" | "search" };

/** What the Media hub and the Community media services page put first. Coverage is never promised: outlets decide what to publish. */
export const mediaHighlights: MediaHighlight[] = [
  { title: "Media relations", text: "Pitch your story and follow up with journalists, editors and producers at Telugu and English channels, newspapers and digital outlets.", icon: "media" },
  { title: "Press materials", text: "Press releases, media advisories, fact sheets and event briefs, written for your review and approval.", icon: "document" },
  { title: "News articles and bylines", text: "Articles, opinion pieces and community news prepared for you to review, edit and submit under your own name.", icon: "pen" },
  { title: "Interviews", text: "Interview pitching and preparation: talking points, likely questions and practice for TV, print and digital interviews.", icon: "chat" },
  { title: "Podcasts and talk shows", text: "Guest pitches, outreach and preparation for podcasts, talk shows and online programs.", icon: "mic" },
  { title: "News coverage", text: "Track mentions, clippings and coverage, and share them across your own channels with permission.", icon: "news" },
  { title: "Social amplification", text: "Adapt approved announcements for social channels and community audiences.", icon: "people" },
  { title: "Visibility and web presence", text: "Clarify your message and improve how your organization or profile appears online.", icon: "search" },
];
