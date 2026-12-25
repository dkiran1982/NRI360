"use client";

import { useEffect } from "react";
import { eventForLink, track } from "@/lib/analytics";

// Counts clicks on phone, email, WhatsApp, social and PDF links, so reports show which channels bring enquiries.
export function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const hit = eventForLink(a.getAttribute("href") ?? "");
      if (hit) track(hit.event, hit.props);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
