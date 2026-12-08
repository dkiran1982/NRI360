import Link from "next/link";
import { Logo } from "./Logo";
import { disclaimer, site } from "@/lib/site";
import { services } from "@/lib/services";

export function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo alt="NRI360" />
          <p className="text-sm text-muted">{site.tagline}</p>
          <p className="text-sm text-muted">{site.office}</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Services</h2>
          <ul className="space-y-2 text-sm text-muted">
            {services.slice(0, 5).map((s) => (
              <li key={s.slug}><Link className="hover:text-ink" href={`/services/${s.slug}`}>{s.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">More services</h2>
          <ul className="space-y-2 text-sm text-muted">
            {services.slice(5).map((s) => (
              <li key={s.slug}><Link className="hover:text-ink" href={`/services/${s.slug}`}>{s.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Company</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-ink" href="/about">About</Link></li>
            <li><Link className="hover:text-ink" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-ink" href="/resources">Resources</Link></li>
            <li><Link className="hover:text-ink" href="/blog">Blog & news</Link></li>
            <li><Link className="hover:text-ink" href="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap space-y-4 border-t border-line py-6 text-xs text-muted">
        <nav aria-label="Legal" className="flex flex-wrap gap-4 text-sm">
          <Link className="hover:text-ink" href="/legal/privacy">Privacy</Link>
          <Link className="hover:text-ink" href="/legal/terms">Terms</Link>
          <Link className="hover:text-ink" href="/legal/refunds">Refunds</Link>
          <Link className="hover:text-ink" href="/legal/cookies">Cookies</Link>
          <Link className="hover:text-ink" href="/legal/disclaimer">Disclaimer</Link>
        </nav>
        <p className="max-w-4xl leading-relaxed">{disclaimer}</p>
        <p>© {new Date().getFullYear()} NRI360. All rights reserved.</p>
      </div>
    </footer>
  );
}
