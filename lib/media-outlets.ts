export type OutletKind = "tv" | "print" | "digital";

export type Outlet = { name: string; kind: OutletKind; note?: string };

export const outletKinds: Record<OutletKind, { label: string; text: string }> = {
  tv: { label: "Satellite and news channels", text: "Telugu television news and entertainment channels." },
  print: { label: "Print media", text: "Telugu daily newspapers." },
  digital: { label: "Digital and social platforms", text: "Telugu digital news brands and the social platforms where communities share stories." },
};

/**
 * Names are shown as plain text to help community groups picture where stories can reach.
 * They are NOT logos, partnerships or endorsements, and publication is always the outlet's decision.
 */
export const outlets: Outlet[] = [
  { name: "ETV Telugu", kind: "tv" },
  { name: "TV9 Telugu", kind: "tv" },
  { name: "V6 News", kind: "tv" },
  { name: "T News", kind: "tv" },
  { name: "ABN Andhra Jyothy", kind: "tv" },
  { name: "Zee Telugu", kind: "tv" },
  { name: "RTV", kind: "tv" },
  { name: "Kaloji TV", kind: "tv" },
  { name: "Eenadu", kind: "print" },
  { name: "Sakshi", kind: "print" },
  { name: "Andhra Jyothy", kind: "print" },
  { name: "Namasthe Telangana", kind: "print" },
  { name: "V6 Velugu", kind: "print" },
  { name: "Disha", kind: "print" },
  { name: "Tolivelugu", kind: "digital" },
  { name: "Mana Tolivelugu", kind: "digital" },
  { name: "YouTube", kind: "digital" },
  { name: "Facebook", kind: "digital" },
  { name: "Instagram", kind: "digital" },
  { name: "X", kind: "digital" },
  { name: "WhatsApp Channels", kind: "digital" },
];
