// Sends a named event to Plausible when analytics are enabled (NEXT_PUBLIC_PLAUSIBLE_DOMAIN).
// Plausible sets no cookies, which matches the cookie policy. Without the script this does nothing.
type Plausible = (event: string, options?: { props?: Record<string, string> }) => void;

export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined") return;
  const plausible = (window as unknown as { plausible?: Plausible }).plausible;
  plausible?.(event, props ? { props } : undefined);
}

// Decides which event, if any, a clicked link counts as. Kept separate so it can be tested.
export function eventForLink(href: string): { event: string; props?: Record<string, string> } | null {
  const h = href.trim();
  if (h.startsWith("tel:")) return { event: "Phone click" };
  if (h.startsWith("mailto:")) return { event: "Email click" };
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(h)) return { event: "WhatsApp chat click" };
  if (/^https?:\/\/(www\.)?whatsapp\.com\/channel\//i.test(h)) return { event: "Social click", props: { network: "WhatsApp channel" } };
  const social = /^https?:\/\/(www\.)?(youtube\.com|facebook\.com|linkedin\.com|x\.com)\//i.exec(h);
  if (social) return { event: "Social click", props: { network: social[2].toLowerCase() } };
  if (/\.pdf($|\?)/i.test(h)) return { event: "PDF download", props: { file: h.split("/").pop()?.split("?")[0] ?? "" } };
  return null;
}
