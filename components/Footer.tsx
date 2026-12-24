import Link from "next/link";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";
import { disclaimer, site } from "@/lib/site";
import { allPillars, pillars, servicesByPillar, type Pillar } from "@/lib/services";

const serviceGroups: { heading: string; pillars: Pillar[] }[] = [
  { heading: "Services", pillars: allPillars.slice(0, 3) },
  { heading: "More services", pillars: allPillars.slice(3) },
];
const company = [
  { href: "/about", label: "About NRI360" },
  { href: "/who-we-help", label: "Who we help" },
  { href: "/pricing", label: "Pricing" },
  { href: "/resources", label: "Resources" },
  { href: "/blog", label: "Blog & news" },
  { href: "/media-desk", label: "For media managers" },
  { href: "/portal", label: "Client login" },
];
const legal = [
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/terms", label: "Terms" },
  { href: "/legal/refunds", label: "Refunds" },
  { href: "/legal/cookies", label: "Cookies" },
  { href: "/legal/disclaimer", label: "Disclaimer" },
];

const headingClass = "text-[0.68rem] font-bold uppercase tracking-[0.26em] text-saffron-soft";
const linkClass =
  "inline-flex min-h-10 items-center text-[0.98rem] text-mist transition-colors hover:text-white hover:underline hover:underline-offset-4";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-abyss text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60rem_26rem_at_85%_-10%,rgb(242_106_33/14%),transparent_62%),radial-gradient(ellipse_44rem_30rem_at_-8%_110%,rgb(14_127_192/40%),transparent_64%)]"
      />
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
      <div className="wrap relative grid gap-14 py-24 sm:py-28 lg:grid-cols-[1.25fr_1fr_1fr_0.7fr_0.85fr]">
        <div className="max-w-md">
          <div className="flex items-center gap-4">
            <Logo alt="NRI360" size={54} />
            <div>
              <p className="font-display text-[1.7rem] leading-none">NRI360</p>
              <p className="mt-1.5 text-[0.68rem] font-bold uppercase tracking-[0.24em] text-saffron-soft">
                US ↔ India
              </p>
            </div>
          </div>
          <p className="mt-9 font-display text-[2rem] leading-[1.15] text-white">{site.tagline}</p>
          <p className="mt-5 text-[0.98rem] leading-7 text-mist">
            One coordinated plan across career, education, wealth and property, immigration, and
            PR services — with licensed professionals where the work requires them.
          </p>
          <Link
            href="/contact"
            className="mt-9 inline-flex min-h-[3.3rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-8 py-3.5 text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]"
          >
            Book a consultation
          </Link>
        </div>

        {serviceGroups.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <h2 className={headingClass}>{group.heading}</h2>
            <div className="mt-6 space-y-7">
              {group.pillars.map((pillar) => (
                <div key={pillar}>
                  <h3 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white/85">
                    <a href={pillars[pillar].href} className="transition-colors hover:text-saffron-soft">
                      {pillars[pillar].label}
                    </a>
                  </h3>
                  <ul className="mt-2.5 space-y-0.5">
                    {servicesByPillar(pillar).map((service) => (
                      <li key={service.slug}>
                        <Link href={`/services/${service.slug}`} className="inline-flex min-h-8 items-center text-[0.92rem] text-mist transition-colors hover:text-white hover:underline hover:underline-offset-4">
                          {service.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        ))}

        <nav aria-label="Company">
          <h2 className={headingClass}>Company</h2>
          <ul className="mt-6 space-y-1">
            {company.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headingClass}>Contact</h2>
          <address className="mt-6 space-y-3.5 text-[0.98rem] not-italic leading-7 text-mist">
            <p>{site.office}</p>
            {site.email && (
              <p>
                <a href={`mailto:${site.email}`} className="break-all hover:text-white hover:underline hover:underline-offset-4">
                  {site.email}
                </a>
              </p>
            )}
            {site.phone && (
              <p>
                <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white hover:underline hover:underline-offset-4">
                  {site.phone}
                </a>
              </p>
            )}
            <p>
              <Link href="/contact" className="font-semibold text-white hover:underline hover:underline-offset-4">
                Start your client profile →
              </Link>
            </p>
          </address>
          <SocialLinks className="mt-6" />
        </div>
      </div>

      {/* Monument wordmark */}
      <div aria-hidden="true" className="wrap relative select-none">
        <p className="monument-fade text-center text-[19.5vw] lg:text-[16.5rem]">
          NRI360
        </p>
      </div>

      <div className="relative border-t border-white/[0.09]">
        <div className="wrap space-y-6 py-10">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-7 gap-y-2">
            {legal.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-9 items-center text-sm font-semibold text-mist transition-colors hover:text-white hover:underline hover:underline-offset-4"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="max-w-5xl text-[0.82rem] leading-6 text-mist/80">{disclaimer}</p>
          <p className="text-sm text-mist/70">© {new Date().getFullYear()} NRI360. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
