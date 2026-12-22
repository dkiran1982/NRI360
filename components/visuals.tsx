import type { ReactNode } from "react";
import type { Pillar } from "@/lib/services";

/* ------------------------------------------------------------------ icons */

export type IconName =
  | "career" | "education" | "wealth" | "property" | "immigration" | "media" | "research" | "star"
  | "compass" | "shield" | "calculator" | "laptop" | "document" | "people" | "chat" | "check"
  | "mic" | "news" | "pen" | "calendar" | "plan" | "search" | "repeat" | "landmark" | "plane" | "flag" | "scale";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const glyphs: Record<IconName, ReactNode> = {
  career: (<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>),
  education: (<><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" /></>),
  wealth: (<><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>),
  property: (<><path d="M3 11 12 3l9 8" /><path d="M5 10v10h14V10M10 20v-6h4v6" /></>),
  immigration: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></>),
  media: (<><path d="M3 11v3l12 5V6L3 11Z" /><path d="M6 14v4a2 2 0 0 0 4 0v-2M18 9a4 4 0 0 1 0 6" /></>),
  research: (<><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3" /><path d="M7.5 15h9" /></>),
  star: (<><path d="m12 3 2.7 5.4 6 .9-4.3 4.2 1 5.9-5.4-2.8-5.4 2.8 1-5.9-4.3-4.2 6-.9L12 3Z" /></>),
  compass: (<><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>),
  shield: (<><path d="M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>),
  calculator: (<><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4" /></>),
  laptop: (<><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></>),
  document: (<><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M10 13h5M10 17h5" /></>),
  people: (<><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c3 .3 5 2.4 5 5.8" /></>),
  chat: (<><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9.5h8M8 12.5h5" /></>),
  check: (<><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.8L16 9.5" /></>),
  mic: (<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" /></>),
  news: (<><path d="M5 4h11v16H7a2 2 0 0 1-2-2V4Z" /><path d="M16 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3" /></>),
  pen: (<><path d="M4 20l1-4L16 5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z" /><path d="m14 7 3 3" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  plan: (<><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" /></>),
  search: (<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  repeat: (<><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" /></>),
  landmark: (<><path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" /></>),
  plane: (<><path d="M3 13 21 4l-7 18-3-8-8-1Z" /></>),
  flag: (<><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></>),
  scale: (<><path d="M12 4v16M6 20h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7ZM19 7l-3 7a3 3 0 0 0 6 0l-3-7Z" /></>),
};

export function Icon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" {...stroke}>
      {glyphs[name]}
    </svg>
  );
}

/** Icon drawn inside another SVG at a given centre. */
function Glyph({ name, cx, cy, size = 22, className = "text-nav" }: { name: IconName; cx: number; cy: number; size?: number; className?: string }) {
  return (
    <svg x={cx - size / 2} y={cy - size / 2} width={size} height={size} viewBox="0 0 24 24" className={className} {...stroke}>
      {glyphs[name]}
    </svg>
  );
}

export function IconTile({ name, size = "md", tone = "nav" }: { name: IconName; size?: "sm" | "md" | "lg"; tone?: "nav" | "saffron" }) {
  const box = { sm: "h-11 w-11 rounded-2xl", md: "h-14 w-14 rounded-[1.15rem]", lg: "h-16 w-16 rounded-[1.3rem]" }[size];
  const icon = { sm: "h-5 w-5", md: "h-6 w-6", lg: "h-7 w-7" }[size];
  const color =
    tone === "saffron"
      ? "border-saffron/35 bg-gradient-to-br from-saffron/25 to-saffron/5 text-saffron-soft shadow-[0_14px_30px_-14px_rgb(242_106_33/70%)]"
      : "border-navy/10 bg-gradient-to-br from-white to-ivory text-navy shadow-[0_14px_30px_-18px_rgb(8_26_64/45%)]";
  return (
    <span className={`grid shrink-0 place-items-center border ${box} ${color}`}>
      <Icon name={name} className={icon} />
    </span>
  );
}

const serviceIcons: Record<string, IconName> = {
  "career-orchestration": "career",
  "training-and-job-search": "laptop",
  "community-media-services": "news",
  "personality-building-services": "star",
  "pr-and-digital-marketing": "search",
  "branding-strategies": "pen",
  admissions: "education",
  "research-academic-projects": "research",
  "ivy-league-pathway": "landmark",
  "wealth-management": "wealth",
  "financial-advocacy": "shield",
  "financial-management": "calculator",
  "tax-filing-help": "document",
  "property-in-india": "property",
  "immigration-coordination": "immigration",
  "eb1a-profile-orchestration": "star",
  "niw-profile-building": "compass",
};
const audienceIcons: Record<string, IconName> = {
  "f1-students": "education",
  "h1b-professionals": "career",
  "h4-spouses": "people",
  "green-card-holders": "document",
  "us-citizens": "flag",
  "property-owners": "property",
  "returning-to-india": "plane",
};
const planIcons: Record<string, IconName> = {
  consultation: "chat",
  career: "career",
  eb1a: "star",
  niw: "compass",
  research: "research",
  ivy: "landmark",
  admissions: "education",
  property: "property",
  advocacy: "shield",
};
const pillarIcons: Record<Pillar, IconName> = {
  media: "media",
  career: "career",
  education: "education",
  wealth: "wealth",
  immigration: "immigration",
};

const partnerIcons: Record<string, IconName> = { Immigration: "scale", Investments: "wealth", Tax: "calculator", "Property in India": "property" };
const valueIcons: Record<string, IconName> = {
  "One plan, not five vendors": "plan",
  "Licensed where it matters": "shield",
  "Honest about outcomes": "check",
  "Two countries by default": "immigration",
};
export const partnerIcon = (area: string): IconName => partnerIcons[area] ?? "shield";
export const valueIcon = (title: string): IconName => valueIcons[title] ?? "check";
export const serviceIcon = (slug: string): IconName => serviceIcons[slug] ?? "compass";
export const audienceIcon = (slug: string): IconName => audienceIcons[slug] ?? "people";
export const planIcon = (key: string): IconName => planIcons[key] ?? "document";
export const pillarIcon = (p: Pillar): IconName => pillarIcons[p];

/* --------------------------------------------------------------- hero art */

export type ArtVariant = Pillar | "hub" | "people" | "pricing" | "contact" | "resources";

const frame = "h-auto w-full max-w-sm";

export function HeroArt({ variant }: { variant: ArtVariant }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 300" className={frame}>
      <circle cx="180" cy="150" r="128" className="fill-nav/5" />
      <circle cx="180" cy="150" r="104" fill="none" className="stroke-nav/20" strokeDasharray="4 6" />
      {variant === "career" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={74 + i * 56} y={230 - (i + 1) * 40} width="44" height={(i + 1) * 40} rx="6" className={["fill-nav/25", "fill-nav/45", "fill-nav/70", "fill-nav"][i]} />
          ))}
          <path d="M96 150 150 118 206 98 262 62" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" className="stroke-saffron" />
          <path d="M262 62V32" strokeWidth="3" strokeLinecap="round" className="stroke-navy" />
          <path d="M262 32h26l-7 8 7 8h-26z" className="fill-saffron" />
          <Glyph name="career" cx={96} cy={196} size={24} className="text-white" />
        </>
      )}
      {variant === "education" && (
        <>
          <path d="M180 120 120 140v-4l60-18 60 18v4l-60-20Z" className="fill-nav/10" />
          <path d="M70 168c36-8 70-4 110 12v58c-40-16-74-20-110-12V168Z" className="fill-white stroke-nav" strokeWidth="3" strokeLinejoin="round" />
          <path d="M290 168c-36-8-70-4-110 12v58c40-16 74-20 110-12V168Z" className="fill-white stroke-nav" strokeWidth="3" strokeLinejoin="round" />
          <path d="M88 192c24-4 48 0 74 10M88 210c24-4 48 0 74 10M272 192c-24-4-48 0-74 10M272 210c-24-4-48 0-74 10" fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/40" />
          <path d="m180 66 76 34-76 34-76-34 76-34Z" className="fill-nav" />
          <path d="M122 118v28c0 10 26 20 58 20s58-10 58-20v-28l-58 26-58-26Z" className="fill-nav/70" />
          <path d="M256 100v44" strokeWidth="3" strokeLinecap="round" className="stroke-saffron" />
          <circle cx="256" cy="150" r="7" className="fill-saffron" />
        </>
      )}
      {variant === "wealth" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={52 + i * 36} y={220 - [50, 80, 70, 120][i]} width="26" height={[50, 80, 70, 120][i]} rx="5" className="fill-nav/40" />
          ))}
          <path d="M65 168 101 142 137 152 173 108" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-saffron" />
          <circle cx="173" cy="108" r="6" className="fill-saffron" />
          <path d="M222 140 276 96l54 44" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-navy" />
          <path d="M234 134v86h84v-86" className="fill-white stroke-navy" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="266" y="176" width="20" height="44" rx="3" className="fill-nav" />
          <rect x="244" y="150" width="16" height="16" rx="2" className="fill-saffron/30" />
          <rect x="292" y="150" width="16" height="16" rx="2" className="fill-saffron/30" />
          <path d="M40 232h290" strokeWidth="3" strokeLinecap="round" className="stroke-navy/30" />
        </>
      )}
      {variant === "immigration" && (
        <>
          <circle cx="180" cy="150" r="76" className="fill-white stroke-nav" strokeWidth="3" />
          <path d="M104 150h152M180 74c28 32 28 120 0 152M180 74c-28 32-28 120 0 152M116 108h128M116 192h128" fill="none" strokeWidth="2.2" className="stroke-nav/40" />
          <ellipse cx="180" cy="150" rx="132" ry="46" fill="none" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" transform="rotate(-18 180 150)" className="stroke-saffron" />
          <g transform="translate(266 96) rotate(-18)"><path d="M0 0 22 6 0 12 4 6Z" className="fill-saffron" /></g>
          <circle cx="138" cy="130" r="8" className="fill-saffron" />
          <circle cx="226" cy="150" r="8" className="fill-nav" />
          <rect x="24" y="214" width="58" height="42" rx="6" className="fill-nav" transform="rotate(-8 53 235)" />
          <circle cx="53" cy="233" r="10" fill="none" strokeWidth="2.5" className="stroke-white" transform="rotate(-8 53 235)" />
        </>
      )}
      {variant === "media" && (
        <>
          <path d="M70 150 190 98v104L70 150Z" className="fill-nav" />
          <rect x="52" y="132" width="28" height="36" rx="6" className="fill-nav-deep" />
          <path d="M104 190l14 44a8 8 0 0 0 15-5l-10-34" className="fill-nav/70" />
          <path d="M190 98v104" strokeWidth="6" strokeLinecap="round" className="stroke-saffron" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${214 + i * 26} ${126 - i * 10}a${40 + i * 14} ${40 + i * 14} 0 0 1 0 ${48 + i * 20}`} fill="none" strokeWidth="4" strokeLinecap="round" className={i === 0 ? "stroke-saffron" : i === 1 ? "stroke-saffron/60" : "stroke-saffron/30"} />
          ))}
          <rect x="226" y="218" width="96" height="48" rx="8" className="fill-white stroke-nav" strokeWidth="3" />
          <path d="M240 234h44M240 246h30" strokeWidth="3.5" strokeLinecap="round" className="stroke-nav/40" />
          <rect x="296" y="232" width="14" height="20" rx="3" className="fill-saffron/70" />
        </>
      )}
      {variant === "hub" && (
        <>
          {[[180, 52, "career"], [308, 150, "wealth"], [180, 248, "education"], [52, 150, "immigration"]].map(([x, y, n]) => (
            <g key={n as string}>
              <path d={`M180 150 ${x} ${y}`} fill="none" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" className="stroke-nav/40" />
              <circle cx={x as number} cy={y as number} r="32" className="fill-white stroke-nav" strokeWidth="3" />
              <Glyph name={n as IconName} cx={x as number} cy={y as number} size={26} />
            </g>
          ))}
          <circle cx="180" cy="150" r="46" className="fill-nav" />
          <circle cx="180" cy="150" r="54" fill="none" strokeWidth="2.5" className="stroke-saffron" />
          <text x="180" y="147" textAnchor="middle" fontSize="19" fontWeight="700" className="fill-white">NRI</text>
          <text x="180" y="168" textAnchor="middle" fontSize="19" fontWeight="700" className="fill-saffron-soft">360</text>
        </>
      )}
      {variant === "people" && (
        <>
          <path d="M96 190 180 120 264 190" fill="none" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" className="stroke-nav/40" />
          {[[96, 186, "fill-nav"], [180, 112, "fill-saffron"], [264, 186, "fill-nav-deep"]].map(([x, y, c]) => (
            <g key={x as number}>
              <circle cx={x as number} cy={(y as number) - 8} r="20" className={c as string} />
              <path d={`M${(x as number) - 38} ${(y as number) + 52}c0-26 17-40 38-40s38 14 38 40Z`} className={`${c as string} opacity-80`} />
            </g>
          ))}
          <path d="M60 252h240" strokeWidth="3" strokeLinecap="round" className="stroke-navy/25" />
        </>
      )}
      {variant === "pricing" && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={62 + i * 76} y={190 - i * 44} width="64" height={70 + i * 44} rx="8" className={i === 1 ? "fill-white stroke-saffron" : "fill-white stroke-nav"} strokeWidth="3" />
              <rect x={74 + i * 76} y={204 - i * 44} width="40" height="6" rx="3" className={i === 1 ? "fill-saffron" : "fill-nav/50"} />
              <path d={`M${74 + i * 76} ${224 - i * 44}h40M${74 + i * 76} ${238 - i * 44}h30`} strokeWidth="3" strokeLinecap="round" className="stroke-nav/25" />
              <circle cx={94 + i * 76} cy={266 - i * 44 + (i + 1) * 0} r="7" className={i === 1 ? "fill-saffron" : "fill-nav"} />
            </g>
          ))}
        </>
      )}
      {variant === "contact" && (
        <>
          <path d="M60 80h170a10 10 0 0 1 10 10v70a10 10 0 0 1-10 10h-92l-34 28v-28H60a10 10 0 0 1-10-10V90a10 10 0 0 1 10-10Z" className="fill-white stroke-nav" strokeWidth="3" strokeLinejoin="round" />
          <path d="M78 108h120M78 128h76" strokeWidth="3.5" strokeLinecap="round" className="stroke-nav/35" />
          <path d="M300 150H190a10 10 0 0 0-10 10v56a10 10 0 0 0 10 10h72l32 24v-24h6a10 10 0 0 0 10-10v-56a10 10 0 0 0-10-10Z" className="fill-saffron/15 stroke-saffron" strokeWidth="3" strokeLinejoin="round" />
          <path d="M206 182h84M206 202h56" strokeWidth="3.5" strokeLinecap="round" className="stroke-saffron" />
        </>
      )}
      {variant === "resources" && (
        <>
          <rect x="84" y="62" width="150" height="190" rx="10" transform="rotate(-8 159 157)" className="fill-nav/15" />
          <rect x="102" y="54" width="150" height="190" rx="10" transform="rotate(4 177 149)" className="fill-white stroke-nav/50" strokeWidth="2.5" />
          <rect x="120" y="50" width="150" height="196" rx="10" className="fill-white stroke-nav" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="140" y={82 + i * 36} width="16" height="16" rx="4" className={i < 2 ? "fill-saffron" : "fill-nav/20"} />
              {i < 2 && <path d={`m143.5 ${90 + i * 36} 4 4 6-8`} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-white" />}
              <rect x="166" y={86 + i * 36} width={[84, 72, 90, 60][i]} height="8" rx="4" className="fill-nav/30" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

/** Wraps a hero illustration for PageHero: hidden on small screens, purely decorative. */
export function HeroArtSlot({ variant }: { variant: ArtVariant }) {
  return (
    <div aria-hidden="true" className="grid place-items-center [&>svg]:w-full [&>svg]:max-w-md">
      <HeroArt variant={variant} />
    </div>
  );
}

/* -------------------------------------------------------- home hero graphic */

export function CrossBorderArc({ nodes }: { nodes: IconName[] }) {
  const points = [[112, 85], [184, 63], [256, 63], [328, 85]];
  return (
    <svg role="img" aria-label="One plan connecting life in the US and in India" viewBox="0 0 440 175" className="h-auto w-full">
      <path d="M40 132Q220 -12 400 132" fill="none" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" className="stroke-saffron" />
      {points.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="19" className="fill-white stroke-nav" strokeWidth="2.5" />
          <Glyph name={nodes[i] ?? "compass"} cx={x} cy={y} size={20} />
        </g>
      ))}
      {[[40, "US", "where you live"], [400, "India", "home and family"]].map(([x, t, s]) => (
        <g key={t as string}>
          <circle cx={x as number} cy="132" r="10" className="fill-nav" />
          <circle cx={x as number} cy="132" r="4" className="fill-white" />
          <text x={x as number} y="156" textAnchor="middle" fontSize="15" fontWeight="700" className="fill-navy">{t as string}</text>
          <text x={x as number} y="171" textAnchor="middle" fontSize="11" className="fill-muted">{s as string}</text>
        </g>
      ))}
    </svg>
  );
}

/** Home page hero picture: the US and India joined by one hub, with the five verticals around it. Decorative. */
export function HomeHeroArt() {
  const windows = (x: number, y: number, w: number, h: number) =>
    Array.from({ length: Math.floor((h - 12) / 24) }).flatMap((_, r) =>
      [0, 1].map((c) => <rect key={`${x}-${r}-${c}`} x={x + 8 + c * (w / 2 - 2)} y={y + 10 + r * 24} width={w / 2 - 12} height="12" rx="2" className="fill-white/85" />),
    );
  return (
    <svg role="img" aria-label="The US and India joined by one NRI360 plan covering career, education, wealth, immigration and PR services" viewBox="0 0 560 420" className="h-auto w-full">
      <circle cx="280" cy="206" r="196" className="fill-nav/5" />
      <circle cx="280" cy="206" r="170" fill="none" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" className="stroke-nav/20" />
      {/* US skyline */}
      <rect x="14" y="240" width="52" height="92" rx="3" className="fill-nav/30" />
      <rect x="72" y="176" width="58" height="156" rx="3" className="fill-nav/50" />
      <path d="M101 176v-34" strokeWidth="3" strokeLinecap="round" className="stroke-nav/50" />
      <rect x="136" y="214" width="46" height="118" rx="3" className="fill-nav/35" />
      {windows(14, 240, 52, 92)}
      {windows(72, 176, 58, 156)}
      {windows(136, 214, 46, 118)}
      {/* India monument */}
      <rect x="388" y="262" width="124" height="70" className="fill-nav/40" />
      <path d="M404 262a46 46 0 0 1 92 0z" className="fill-nav/65" />
      <path d="M450 216v-16" strokeWidth="3" strokeLinecap="round" className="stroke-saffron" />
      <circle cx="450" cy="196" r="5" className="fill-saffron" />
      {[[372, 0], [514, 0]].map(([x]) => (
        <g key={x}>
          <rect x={x} y="226" width="12" height="106" rx="2" className="fill-nav/50" />
          <path d={`M${x - 1} 226a7 7 0 0 1 14 0z`} className="fill-nav/70" />
        </g>
      ))}
      {[412, 440, 468].map((x) => (
        <path key={x} d={`M${x} 332v-30a10 10 0 0 1 20 0v30z`} className="fill-white/85" />
      ))}
      <rect x="388" y="262" width="124" height="6" className="fill-nav/70" />
      <rect x="8" y="330" width="544" height="7" rx="3.5" className="fill-navy/85" />
      {/* hub and verticals */}
      <circle cx="280" cy="208" r="80" fill="none" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" className="stroke-saffron" />
      <path d="M218 185L190 175" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/25" />
      <path d="M242 154L225 129" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/25" />
      <path d="M280 142L280 112" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/25" />
      <path d="M318 154L335 129" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/25" />
      <path d="M342 185L370 175" strokeWidth="2.5" strokeLinecap="round" className="stroke-nav/25" />
      <circle cx="280" cy="208" r="62" className="fill-navy-deep" />
      <circle cx="280" cy="208" r="54" fill="none" strokeWidth="1.5" className="stroke-white/25" />
      <text x="280" y="212" textAnchor="middle" fontSize="23" fontWeight="800" className="fill-white">NRI360</text>
      <text x="280" y="232" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.6" className="fill-saffron-soft">ONE PLAN</text>
      <circle cx="165" cy="166" r="27" className="fill-white stroke-nav/25" strokeWidth="2.5" />
      <circle cx="165" cy="166" r="21" className="fill-saffron/15" />
      <Glyph name="career" cx={165} cy={166} size={24} className="text-saffron-ink" />
      <circle cx="210" cy="108" r="27" className="fill-white stroke-nav/25" strokeWidth="2.5" />
      <circle cx="210" cy="108" r="21" className="fill-nav/10" />
      <Glyph name="education" cx={210} cy={108} size={24} className="text-nav" />
      <circle cx="280" cy="86" r="27" className="fill-white stroke-nav/25" strokeWidth="2.5" />
      <circle cx="280" cy="86" r="21" className="fill-saffron/15" />
      <Glyph name="wealth" cx={280} cy={86} size={24} className="text-saffron-ink" />
      <circle cx="350" cy="108" r="27" className="fill-white stroke-nav/25" strokeWidth="2.5" />
      <circle cx="350" cy="108" r="21" className="fill-nav/10" />
      <Glyph name="immigration" cx={350} cy={108} size={24} className="text-nav" />
      <circle cx="395" cy="166" r="27" className="fill-white stroke-nav/25" strokeWidth="2.5" />
      <circle cx="395" cy="166" r="21" className="fill-saffron/15" />
      <Glyph name="media" cx={395} cy={166} size={24} className="text-saffron-ink" />
      {/* the journey between the two countries */}
      {[[98, "US", "where you live"], [462, "India", "home and family"]].map(([x, t, sub]) => (
        <g key={t as string}>
          <circle cx={x as number} cy="372" r="9" className="fill-saffron" />
          <circle cx={x as number} cy="372" r="3.5" className="fill-white" />
          <text x={(x as number) + (x === 98 ? 18 : -18)} y="371" textAnchor={x === 98 ? "start" : "end"} fontSize="15" fontWeight="700" className="fill-navy">{t as string}</text>
          <text x={(x as number) + (x === 98 ? 18 : -18)} y="387" textAnchor={x === 98 ? "start" : "end"} fontSize="11" className="fill-muted">{sub as string}</text>
        </g>
      ))}
      <path d="M156 372H404" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" className="stroke-saffron" />
      <g transform="translate(280 360) rotate(4)">
        <path d="M-16 4 20-8 6 16 0 4Z" className="fill-saffron stroke-saffron-ink" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------ infographics */

export function StatStrip({ stats }: { stats: { value: string; label: string; icon: IconName }[] }) {
  return (
    <section aria-label="NRI360 at a glance" className="relative overflow-hidden bg-abyss text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50rem_16rem_at_50%_-30%,rgb(242_106_33/16%),transparent_65%)]"
      />
      <dl className="wrap relative grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-2 py-12 sm:px-8 sm:py-16 ${i > 0 ? "border-l border-white/[0.08]" : ""} ${i >= 2 ? "max-lg:border-t max-lg:border-white/[0.08]" : ""} ${i === 2 ? "max-lg:border-l-0" : ""}`}
          >
            <dd className="flex items-baseline gap-3">
              <span className="font-display text-6xl leading-none tracking-[-0.03em] text-white sm:text-7xl">{s.value}</span>
              <Icon name={s.icon} className="h-5 w-5 shrink-0 self-center text-saffron-soft" />
            </dd>
            <dt className="mt-4 max-w-[13rem] text-[0.7rem] font-bold uppercase leading-5 tracking-[0.18em] text-mist">
              {s.label}
            </dt>
          </div>
        ))}
      </dl>
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </section>
  );
}

export function ProcessTimeline({ steps }: { steps: { title: string; text: string }[] }) {
  const icons: IconName[] = ["chat", "search", "plan", "repeat"];
  return (
    <ol className="relative grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      <div
        aria-hidden="true"
        className="absolute left-8 right-[20%] top-8 hidden h-px bg-gradient-to-r from-saffron via-nav/35 to-nav/10 lg:block"
      />
      {steps.map((s, i) => (
        <li key={s.title} className="group relative">
          <span className="relative z-10 grid h-16 w-16 place-items-center rounded-full border border-saffron/50 bg-gradient-to-br from-navy to-abyss text-white shadow-[0_22px_44px_-18px_rgb(8_26_64/70%)] ring-8 ring-paper transition duration-300 group-hover:border-saffron group-hover:shadow-[0_22px_48px_-16px_rgb(242_106_33/65%)]">
            <Icon name={icons[i] ?? "check"} className="h-7 w-7" />
          </span>
          <p className="eyebrow mt-8">Step {String(i + 1).padStart(2, "0")}</p>
          <h3 className="mt-3 text-2xl">{s.title}</h3>
          <p className="mt-3 max-w-xs text-[0.98rem] leading-7 text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

type FlowItem = { title: string; text: string; icon: IconName };

export function StepFlow({ items, cols = 4, label }: { items: FlowItem[]; cols?: 3 | 4; label?: string }) {
  const grid = cols === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <ol aria-label={label} className={`grid gap-4 ${grid}`}>
      {items.map((it, i) => (
        <li key={it.title} className="bento-card relative flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <IconTile name={it.icon} />
            <span className="number-display text-2xl">{String(i + 1).padStart(2, "0")}</span>
          </div>
          <h3 className="font-display text-[1.45rem] font-medium leading-[1.15] text-navy-deep">{it.title}</h3>
          <p className="leading-7 text-muted">{it.text}</p>
          {i < items.length - 1 && (
            <span aria-hidden="true" className={`absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-navy-deep text-xs font-bold text-white shadow-card ${cols === 3 ? "md:grid" : "lg:grid"}`}>
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

const journeys: Partial<Record<Pillar, FlowItem[]>> = {
  career: [
    { title: "Clarify your goals", text: "Define the role, income and timing you want, and what is holding you back.", icon: "compass" },
    { title: "Build skills and visibility", text: "Close skill gaps with projects, training and a clear professional profile.", icon: "laptop" },
    { title: "Search and switch with timing", text: "Run a focused search and plan job moves around your visa and finances.", icon: "search" },
    { title: "Grow and review", text: "Check progress each quarter and adjust the plan as your career moves.", icon: "repeat" },
  ],
  education: [
    { title: "Explore goals and fit", text: "Match interests, budget and timeline to the right programs and schools.", icon: "compass" },
    { title: "Build the profile", text: "Develop coursework, projects, research and activities that are truly yours.", icon: "research" },
    { title: "Apply with a plan", text: "Follow a calendar, shape student-authored essays and prepare for interviews.", icon: "document" },
    { title: "Compare and decide", text: "Weigh offers, funding and cost before you commit.", icon: "check" },
  ],
  wealth: [
    { title: "Map accounts and goals", text: "List what you hold in the US and India and what you want it to do.", icon: "search" },
    { title: "Plan across both countries", text: "Line up investing, taxes, remittances and property decisions.", icon: "plan" },
    { title: "Act with licensed partners", text: "Registered advisers, CPAs and local partners handle regulated work.", icon: "shield" },
    { title: "Review regularly", text: "Revisit the plan as rules, markets and your life change.", icon: "repeat" },
  ],
};

export function PillarJourney({ pillar }: { pillar: Pillar }) {
  const items = journeys[pillar];
  if (!items) return null;
  return <StepFlow items={items} label="Typical journey" />;
}

export function StatusJourney() {
  const items: FlowItem[] = [
    { title: "Student status", text: "F-1 study in the US, often followed by work authorization after graduation.", icon: "education" },
    { title: "Practical training", text: "OPT or STEM OPT while you build experience with a US employer.", icon: "laptop" },
    { title: "Work status", text: "Employer-sponsored status such as H-1B, with family on dependent status.", icon: "career" },
    { title: "Permanent residence", text: "A green card through an employer, self-petition or family route.", icon: "landmark" },
  ];
  return (
    <div className="space-y-4">
      <StepFlow items={items} label="An illustrative immigration journey" />
      <p className="glass-card text-[0.98rem] leading-7 text-mist">
        Illustration only. Paths differ by person, and many people take a different route. A licensed immigration attorney
        advises on your options, eligibility and filings; NRI360 helps you stay organized around their guidance.
      </p>
    </div>
  );
}

export function TwoCountryPlan() {
  const us = ["Income and retirement accounts", "US taxes and filings", "Savings and investments"];
  const india = ["Property and rent", "NRE and NRO accounts", "Family and long-term plans"];
  const column = (title: string, flag: IconName, rows: string[]) => (
    <div className="glass-card space-y-5">
      <div className="flex items-center gap-4">
        <IconTile name={flag} tone="saffron" />
        <h3 className="font-display text-2xl font-medium text-white">{title}</h3>
      </div>
      <ul className="divide-y divide-white/[0.09]">
        {rows.map((r) => (
          <li key={r} className="flex items-center gap-3 py-3.5 text-[1.02rem] text-mist">
            <span aria-hidden="true" className="h-0.5 w-3 shrink-0 bg-saffron" />{r}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
      {column("In the US", "flag", us)}
      <div className="mx-auto grid h-36 w-36 place-items-center rounded-full border border-saffron/60 bg-gradient-to-br from-navy to-abyss text-center text-white shadow-[0_0_80px_-14px_rgb(242_106_33/70%)]">
        <span className="px-3 text-sm font-bold leading-tight">One coordinated plan<span aria-hidden="true" className="block pt-1 text-saffron-soft">⇄</span></span>
      </div>
      {column("In India", "property", india)}
    </div>
  );
}
