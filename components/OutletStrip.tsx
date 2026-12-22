import { existsSync } from "node:fs";
import path from "node:path";
import { IconTile } from "@/components/visuals";
import { outletKinds, outletSlug, outlets, type OutletKind } from "@/lib/media-outlets";

/** Finds a logo file the site owner has added for this outlet, if any. */
function logoFor(name: string): string | null {
  const slug = outletSlug(name);
  for (const ext of ["svg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", "media-logos", `${slug}.${ext}`))) return `/media-logos/${slug}.${ext}`;
  }
  return null;
}

function LogoTile({ name, src }: { name: string; src: string }) {
  return (
    <li className="flex h-28 shrink-0 items-center rounded-[1.75rem] border border-white/40 bg-panel px-7 shadow-[0_30px_60px_-30px_rgb(0_0_0/70%)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={name} loading="lazy" className="h-20 w-auto max-w-[15rem] object-contain" />
    </li>
  );
}

/** A slow, pausable scrolling strip of outlet names, plus a static list for screen readers and reduced motion. */
export function OutletStrip({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const kinds = Object.keys(outletKinds) as OutletKind[];
  const logos = outlets.flatMap((o) => { const src = logoFor(o.name); return src ? [{ name: o.name, src }] : []; });
  return (
    <div className="space-y-8">
      {logos.length > 0 && <div className="outlet-marquee relative overflow-hidden py-3" role="group" aria-label="Telugu media outlets and platforms, scrolling">
        <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r ${dark ? "from-abyss" : "from-panel"} to-transparent`} />
        <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l ${dark ? "from-abyss" : "from-panel"} to-transparent`} />
        <div className="outlet-track flex w-max gap-3" style={{ animationDuration: `${Math.max(40, logos.length * 3)}s` }}>
          <ul className="flex shrink-0 gap-3">{logos.map((l) => <LogoTile key={l.name} {...l} />)}</ul>
          <ul aria-hidden="true" className="flex shrink-0 gap-3">{logos.map((l) => <LogoTile key={`dup-${l.name}`} {...l} />)}</ul>
        </div>
      </div>}

      <div className="grid gap-4 md:grid-cols-3">
        {kinds.map((k) => (
          <section key={k} className={dark ? "glass-card space-y-4" : "bento-card space-y-4"}>
            <div className="flex items-center gap-4">
              <IconTile name={k === "tv" ? "media" : k === "print" ? "document" : "people"} tone={dark || k === "tv" ? "saffron" : "nav"} />
              <h3 className={`font-display text-2xl font-medium ${dark ? "text-white" : "text-navy-deep"}`}>{outletKinds[k].label}</h3>
            </div>
            <p className={`leading-7 ${dark ? "text-mist" : "text-muted"}`}>{outletKinds[k].text}</p>
            <ul className="flex flex-wrap gap-1.5">
              {outlets.filter((o) => o.kind === k).map((o) => <li key={o.name} className={dark ? "chip-dark" : "chip"}>{o.name}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <p className={`max-w-3xl text-sm leading-6 ${dark ? "text-mist/85" : "text-muted"}`}>
        Outlet and platform names and logos are shown only to describe the kinds of media we plan outreach around. They are the property of
        their owners. NRI360 is not affiliated with, endorsed by or sponsored by any of them, and publication is always each outlet&apos;s own decision.
      </p>
    </div>
  );
}
