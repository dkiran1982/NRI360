"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";
import { allPillars, pillars, serviceHref, servicesByPillar, type Pillar } from "@/lib/services";
import { audiences, plans, resourceGuides } from "@/lib/content";
import type { BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";

const pillarOrder: Pillar[] = allPillars;
const mediaMenu = [
  { title: "PR Services overview", text: "Community media and publicity for groups, businesses and professionals.", href: "/media" },
  { title: "What we coordinate", text: "Media relations, press materials, news articles, interviews, podcasts and news coverage.", href: "/media#coordinate" },
  { title: "Telugu channels, print and social", text: "The major Telugu satellite channels, newspapers and platforms we plan outreach around.", href: "/media#outlets" },
  { title: "Community media services", text: "Media relations, press materials, interviews, podcasts and news coverage.", href: "/services/community-media-services" },
  { title: "Personality building services", text: "Your story, voice, visibility and professional profile.", href: "/services/personality-building-services" },
  { title: "Digital marketing services", text: "Social media, website messaging, search visibility and campaigns.", href: "/services/pr-and-digital-marketing" },
  { title: "Branding strategies", text: "Positioning, message and a consistent brand for your business or practice.", href: "/services/branding-strategies" },
];
const aboutSections = [
  { title: "Our story", href: "/about#our-story" },
  { title: "Meet the founder", href: "/about#founder" },
  { title: "Meet our leadership", href: "/about#leadership" },
  { title: "Our values", href: "/about#values" },
  { title: "Partner network", href: "/about#partners" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogLoading, setBlogLoading] = useState(false);
  const [blogLoaded, setBlogLoaded] = useState(false);
  const [blogError, setBlogError] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const hoveredMenuRef = useRef<string | null>(null);
  const path = usePathname();

  const loadBlogPosts = useCallback(async () => {
    setBlogLoading(true);
    setBlogError("");
    try {
      const response = await fetch("/api/blog/posts", { cache: "no-store" });
      if (!response.ok) throw new Error(await responseError(response));
      setBlogPosts(await response.json());
    } catch (reason) {
      setBlogError(reason instanceof Error ? reason.message : "Could not load recent articles.");
    } finally {
      setBlogLoaded(true);
      setBlogLoading(false);
    }
  }, []);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (openMenu === "/blog" && !blogLoaded && !blogLoading) {
      void loadBlogPosts();
    }
  }, [openMenu, blogLoaded, blogLoading, loadBlogPosts]);

  function closeMenus() {
    setOpen(false);
    setOpenMenu(null);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-nav-deep/95 text-white shadow-lg shadow-nav-deep/10 backdrop-blur-xl">
      <div className="wrap flex items-center justify-between gap-4 py-3.5">
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 transition-colors hover:bg-white/10 focus-visible:outline-white lg:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => {
            setOpen((o) => !o);
            setOpenMenu(null);
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
        <Link href="/" aria-label="NRI360 home" onClick={closeMenus} className="ml-auto lg:ml-0">
          <Logo alt="" />
        </Link>
        <nav
          ref={navRef}
          id="site-nav"
          aria-label="Main"
          onPointerLeave={() => {
            hoveredMenuRef.current = null;
          }}
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b border-line bg-paper px-4 pb-4 text-ink shadow-xl lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 xl:gap-5 lg:border-0 lg:bg-transparent lg:p-0 lg:text-white lg:shadow-none`}
        >
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <div
                key={n.href}
                className="relative w-full lg:w-auto"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    hoveredMenuRef.current = n.href;
                    setOpenMenu(n.href);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setOpenMenu(null);
                    event.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === n.href}
                  aria-controls={`nav-menu-${n.href.slice(1).replaceAll("/", "-")}`}
                  onClick={() => {
                    if (hoveredMenuRef.current === n.href) {
                      setOpenMenu(n.href);
                    } else {
                      setOpenMenu((current) => current === n.href ? null : n.href);
                    }
                  }}
                  className={`relative flex w-full items-center justify-between rounded-lg border-b border-line px-3 py-3 text-left text-sm font-semibold transition-colors lg:w-auto lg:justify-start lg:gap-1 lg:whitespace-nowrap lg:border-0 lg:px-2 lg:py-2.5 xl:px-3 ${active || openMenu === n.href ? "bg-navy/5 text-navy lg:bg-white/10 lg:text-white lg:after:absolute lg:after:inset-x-3 lg:after:bottom-0 lg:after:h-0.5 lg:after:rounded-full lg:after:bg-saffron lg:after:content-['']" : "text-muted hover:bg-navy/5 hover:text-navy lg:text-mist lg:hover:bg-white/10 lg:hover:text-white"}`}
                >
                  {n.label}
                  <span aria-hidden="true" className={`text-xs transition-transform ${openMenu === n.href ? "rotate-180" : ""}`}>⌄</span>
                </button>
                <div
                  id={`nav-menu-${n.href.slice(1).replaceAll("/", "-")}`}
                  className={`${openMenu === n.href ? "block" : "hidden"} mt-2 rounded-2xl border border-line bg-white p-4 text-ink shadow-2xl shadow-navy/15 lg:fixed lg:left-1/2 lg:right-auto lg:top-[4.75rem] lg:z-50 lg:mt-0 lg:max-h-[calc(100vh-6rem)] lg:w-[min(90vw,68rem)] lg:-translate-x-1/2 lg:overflow-y-auto lg:p-6`}
                >
                  <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
                    <p className="text-sm font-bold text-ink">Explore {n.label.toLowerCase()}</p>
                    <Link href={n.href} onClick={closeMenus} className="text-sm font-semibold text-saffron-ink hover:underline">
                      All {n.label.toLowerCase()} →
                    </Link>
                  </div>
                  {n.href === "/services" && (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                      {pillarOrder.map((pillar) => (
                        <section key={pillar}>
                          <a href={pillars[pillar].href} onClick={closeMenus} className="mb-2 block text-sm font-bold text-saffron-ink hover:underline">
                            {pillars[pillar].label}
                          </a>
                          <ul className="space-y-1">
                            {servicesByPillar(pillar).map((service) => (
                              <li key={service.slug}>
                                <a
                                  href={serviceHref(pillar, service.slug)}
                                  onClick={closeMenus}
                                  aria-current={path === `/services/${service.slug}` ? "page" : undefined}
                                  className="block rounded-md py-1 text-sm text-muted transition-colors hover:text-navy"
                                >
                                  {service.name}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))}
                    </div>
                  )}
                  {n.href === "/media" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {mediaMenu.map((item) => (
                        <Link key={item.href} href={item.href} onClick={closeMenus} className="rounded-lg p-3 transition-colors hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{item.title}</span>
                          <span className="mt-1 block text-xs leading-5 text-muted">{item.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/who-we-help" && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {audiences.map((audience) => (
                        <Link key={audience.slug} href={`/who-we-help/${audience.slug}`} onClick={closeMenus} className="rounded-lg p-3 transition-colors hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{audience.name}</span>
                          <span className="mt-1 block text-xs leading-5 text-muted">{audience.summary}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/pricing" && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {plans.map((plan) => (
                        <Link key={plan.key} href={`/pricing#plan-${plan.key}`} onClick={closeMenus} className="rounded-lg p-3 transition-colors hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{plan.name}</span>
                          <span className="mt-1 block text-xs leading-5 text-muted">{plan.desc}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/resources" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {resourceGuides.map((resource) => (
                        <Link key={resource.slug} href={`/resources#resource-${resource.slug}`} onClick={closeMenus} className="rounded-lg p-3 transition-colors hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{resource.title}</span>
                          <span className="mt-1 block text-xs leading-5 text-muted">{resource.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/blog" && (
                    <div className="space-y-2">
                      {blogLoading && <p className="px-3 py-2 text-sm text-muted">Loading latest articles…</p>}
                      {blogError && (
                        <div className="flex flex-wrap items-center gap-3 px-3 py-2">
                          <p role="alert" className="text-sm text-red-700">{blogError}</p>
                          <button type="button" onClick={() => { setBlogLoaded(false); setBlogError(""); }} className="text-sm font-semibold text-saffron-ink hover:underline">Try again</button>
                        </div>
                      )}
                      {!blogLoading && !blogError && blogPosts.length === 0 && <p className="px-3 py-2 text-sm text-muted">No published articles yet.</p>}
                      {blogPosts.slice(0, 5).map((post) => (
                        <Link key={post.id} href={`/blog/${post.slug}`} onClick={closeMenus} className="block rounded-lg p-3 transition-colors hover:bg-paper">
                          <span className="block text-sm font-semibold text-ink">{post.title}</span>
                          {post.excerpt && <span className="mt-1 block text-xs leading-5 text-muted">{post.excerpt}</span>}
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/about" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {aboutSections.map((section) => (
                        <Link key={section.href} href={section.href} onClick={closeMenus} className="rounded-lg p-3 text-sm font-semibold text-ink transition-colors hover:bg-paper">
                          {section.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <Link
            href="/contact"
            onClick={closeMenus}
            className="mt-3 rounded-xl bg-saffron px-4 py-3 text-center text-sm font-bold text-navy-deep shadow-md shadow-black/10 transition-colors hover:bg-saffron-soft lg:mt-0"
          >
            Book a consultation
          </Link>
          <Link
            href="/portal"
            onClick={closeMenus}
            aria-current={path === "/portal" || path.startsWith("/portal/") ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-center text-sm font-semibold transition-colors lg:px-3 lg:py-2.5 ${path === "/portal" || path.startsWith("/portal/") ? "bg-navy/5 text-navy lg:bg-white/10 lg:text-white lg:shadow-[inset_0_-2px_0_var(--color-saffron)]" : "text-muted hover:bg-navy/5 hover:text-navy lg:text-mist lg:hover:bg-white/10 lg:hover:text-white"}`}
          >
            Client login
          </Link>
        </nav>
      </div>
    </header>
  );
}
