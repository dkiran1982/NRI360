import { IconTile } from "@/components/visuals";
import { outletKinds, outlets, type Outlet, type OutletKind } from "@/lib/media-outlets";

const dot: Record<OutletKind, string> = { tv: "bg-saffron", print: "bg-nav", digital: "bg-navy-soft" };

function Chip({ o }: { o: Outlet }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-white px-5 py-2.5 shadow-sm">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot[o.kind]}`} />
      <span className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-navy">{o.name}</span>
    </li>
  );
}

/** A slow, pausable scrolling strip of outlet names, plus a static list for screen readers and reduced motion. */
export function OutletStrip() {
  const kinds = Object.keys(outletKinds) as OutletKind[];
  return (
    <div className="space-y-8">
      <div className="outlet-marquee relative overflow-hidden py-2" role="group" aria-label="Telugu media outlets and platforms, scrolling">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-panel to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-panel to-transparent" />
        <div className="outlet-track flex w-max gap-3">
          <ul className="flex shrink-0 gap-3">{outlets.map((o) => <Chip key={o.name} o={o} />)}</ul>
          <ul aria-hidden="true" className="flex shrink-0 gap-3">{outlets.map((o) => <Chip key={`dup-${o.name}`} o={o} />)}</ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {kinds.map((k) => (
          <section key={k} className="card space-y-3">
            <div className="flex items-center gap-3">
              <IconTile name={k === "tv" ? "media" : k === "print" ? "document" : "people"} size="sm" tone={k === "tv" ? "saffron" : "nav"} />
              <h3 className="text-base font-semibold">{outletKinds[k].label}</h3>
            </div>
            <p className="text-sm text-muted">{outletKinds[k].text}</p>
            <ul className="flex flex-wrap gap-1.5">
              {outlets.filter((o) => o.kind === k).map((o) => <li key={o.name} className="chip">{o.name}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <p className="max-w-3xl text-xs leading-5 text-muted">
        Outlet and platform names are shown only to describe the kinds of media we plan outreach around. NRI360 is not affiliated with,
        endorsed by or sponsored by any of them, all names belong to their owners, and publication is always each outlet&apos;s own decision.
      </p>
    </div>
  );
}
