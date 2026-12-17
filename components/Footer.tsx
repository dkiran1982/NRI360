import Link from "next/link";
import { Logo } from "./Logo";
import { disclaimer, site } from "@/lib/site";
import { allPillars, pillars, servicesByPillar, type Pillar } from "@/lib/services";

export function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:py-16">
        <div className="space-y-4">
          <Logo alt="NRI360" />
          <p className="max-w-xs text-sm leading-6 text-muted">{site.tagline}</p>
          <p className="text-sm text-muted">{site.office}</p>
        </div>
        {[["Services", allPillars.slice(0, 3)], ["More services", allPillars.slice(3)]].map(([heading, group]) => (
          <div key={heading as string}>
            <h2 className="mb-4 text-sm font-bold">{heading as string}</h2>
            <div className="space-y-5">
              {(group as Pillar[]).map((p) => (
                <div key={p}>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.1em] text-saffron-ink">{pillars[p].label}</h3>
                  <ul className="space-y-2 text-sm text-muted">
                    {servicesByPillar(p).map((s) => (
                      <li key={s.slug}><Link className="transition-colors hover:text-navy" href={`/services/${s.slug}`}>{s.name}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div>
          <h2 className="mb-4 text-sm font-bold">Company</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="transition-colors hover:text-navy" href="/about">About</Link></li>
            <li><Link className="transition-colors hover:text-navy" href="/pricing">Pricing</Link></li>
            <li><Link className="transition-colors hover:text-navy" href="/resources">Resources</Link></li>
            <li><Link className="transition-colors hover:text-navy" href="/blog">Blog & news</Link></li>
            <li><Link className="transition-colors hover:text-navy" href="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap space-y-5 border-t border-line py-7 text-xs text-muted">
        <nav aria-label="Legal" className="flex flex-wrap gap-4 text-sm">
          <Link className="transition-colors hover:text-navy" href="/legal/privacy">Privacy</Link>
          <Link className="transition-colors hover:text-navy" href="/legal/terms">Terms</Link>
          <Link className="transition-colors hover:text-navy" href="/legal/refunds">Refunds</Link>
          <Link className="transition-colors hover:text-navy" href="/legal/cookies">Cookies</Link>
          <Link className="transition-colors hover:text-navy" href="/legal/disclaimer">Disclaimer</Link>
        </nav>
        <p className="max-w-4xl leading-relaxed">{disclaimer}</p>
        <p>© {new Date().getFullYear()} NRI360. All rights reserved.</p>
      </div>
    </footer>
  );
}
