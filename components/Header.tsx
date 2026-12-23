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
  { title: "Meet the founders", href: "/about#founder" },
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
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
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

  // Mouse only: hovering the menu symbol opens the dropdown; leaving the symbol and the dropdown closes it after a short delay.
  function hoverOpen(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    if (!open) openedByHover.current = true;
    setOpen(true);
  }
  function hoverLeave(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      openedByHover.current = false;
      itemOpenedByHover.current = null;
      setOpen(false);
      setOpenMenu(null);
    }, 300);
  }

  // Desktop mouse only: hovering a main-menu item opens its dropdown; a click right after that hover keeps it open.
  const itemOpenedByHover = useRef<string | null>(null);
  function itemHover(event: React.PointerEvent, href: string) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(min-width: 1280px)").matches) return;
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    if (openMenu !== href) itemOpenedByHover.current = href;
    setOpenMenu(href);
  }

  function closeMenus() {
    openedByHover.current = false;
    itemOpenedByHover.current = null;
    setOpen(false);
    setOpenMenu(null);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/[0.94] text-navy shadow-[0_12px_30px_-24px_rgb(11_31_77/35%)] backdrop-blur-2xl backdrop-saturate-150">
      <div className="wrap-wide relative grid min-h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-4 py-2 xl:flex xl:justify-between">
        <Link href="/" aria-label="NRI360 home" onClick={closeMenus} className="col-start-2 row-start-1 flex shrink-0 items-center gap-3.5 rounded-[0.65rem] xl:col-auto xl:row-auto">
          <Logo alt="" size={46} />
          <span className="hidden leading-none min-[420px]:block xl:hidden 2xl:block">
            <span className="block font-display text-[1.85rem] font-medium tracking-[-0.02em] text-navy">NRI360</span>
            <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.3em] text-saffron-ink">US ↔ India</span>
          </span>
        </Link>
        <button
          type="button"
          className="col-start-1 row-start-1 inline-flex h-11 w-11 shrink-0 justify-self-start items-center justify-center rounded-full border border-navy/25 transition-colors hover:bg-navy/5 xl:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverLeave}
          onClick={() => {
            if (leaveTimer.current) clearTimeout(leaveTimer.current);
            // A click on the symbol right after hovering it keeps the menu open; any later click closes it.
            if (open && openedByHover.current) openedByHover.current = false;
            else setOpen((o) => !o);
            setOpenMenu(null);
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
        <nav
          ref={navRef}
          id="site-nav"
          aria-label="Main"
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverLeave}
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] flex-col gap-1 overflow-y-auto border-b border-line bg-white px-5 py-4 text-navy shadow-2xl backdrop-blur-2xl xl:static xl:flex xl:max-h-none xl:flex-row xl:items-center xl:gap-0.5 2xl:gap-2 xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:text-navy xl:shadow-none`}
        >
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <div
                key={n.href}
                className="relative w-full xl:w-auto"
                onPointerEnter={(event) => itemHover(event, n.href)}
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
                    if (itemOpenedByHover.current === n.href) { itemOpenedByHover.current = null; return; }
                    setOpenMenu((current) => current === n.href ? null : n.href);
                  }}
                  className={`relative flex min-h-12 w-full items-center justify-between rounded-xl border border-transparent px-3 py-3 text-left text-[0.8rem] font-bold uppercase tracking-[0.09em] transition duration-300 xl:min-h-11 xl:w-auto xl:justify-start xl:gap-1.5 xl:whitespace-nowrap xl:rounded-full xl:px-3 xl:py-2.5 2xl:px-3.5 ${active || openMenu === n.href ? "border-saffron/50 bg-saffron/10 text-navy shadow-[0_10px_24px_-16px_rgb(242_106_33/60%)] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-saffron-soft after:to-saffron after:content-['']" : "text-navy-soft hover:border-navy/15 hover:bg-navy/[0.05] hover:text-navy"}`}
                >
                  {n.label}
                  <span aria-hidden="true" className={`text-xs text-saffron-soft transition-transform duration-300 ${openMenu === n.href ? "rotate-180" : ""}`}>⌄</span>
                </button>
                <div
                  id={`nav-menu-${n.href.slice(1).replaceAll("/", "-")}`}
                  className={`${openMenu === n.href ? "block" : "hidden"} mega-panel glow-edge mt-2 rounded-[2rem] p-6 xl:fixed xl:left-1/2 xl:right-auto xl:top-[5.25rem] xl:z-50 xl:mt-0 xl:max-h-[calc(100dvh-5.75rem)] xl:w-[min(94vw,74rem)] xl:overflow-y-auto xl:p-8`}
                >
                  <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
                    <div>
                      <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-saffron-soft">NRI360 · US ↔ India</p>
                      <p className="mt-2 font-display text-4xl leading-none tracking-[-0.02em] text-white">Explore <span className="text-gradient italic">{n.label.toLowerCase()}</span></p>
                    </div>
                    <Link href={n.href} onClick={closeMenus} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-saffron/45 bg-saffron/10 px-5 py-2.5 text-sm font-bold text-saffron-soft transition duration-300 hover:-translate-y-px hover:bg-saffron/20 hover:text-white">
                      All {n.label.toLowerCase()} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  {n.href === "/services" && (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                      {pillarOrder.map((pillar, pillarIndex) => (
                        <section key={pillar} className="mega-tile rounded-3xl p-4">
                          <a href={pillars[pillar].href} onClick={closeMenus} className="group relative mb-3 block">
                            <span className="block font-display text-sm italic text-saffron-soft">0{pillarIndex + 1}</span>
                            <span className="mt-1 block text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white group-hover:text-saffron-soft">{pillars[pillar].label}</span>
                          </a>
                          <ul className="space-y-1">
                            {servicesByPillar(pillar).map((service) => (
                              <li key={service.slug}>
                                <a
                                  href={serviceHref(pillar, service.slug)}
                                  onClick={closeMenus}
                                  aria-current={path === `/services/${service.slug}` ? "page" : undefined}
                                  className="mega-link group flex min-h-10 items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-1.5 text-sm leading-5 text-mist"
                                >
                                  <span>{service.name}</span>
                                  <span aria-hidden="true" className="text-saffron-soft opacity-0 transition-opacity duration-200 group-hover:opacity-100">→</span>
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
                      {mediaMenu.map((item, itemIndex) => (
                        <Link key={item.href} href={item.href} onClick={closeMenus} className="mega-tile group block rounded-3xl p-5">
                          <span className="relative block font-display text-sm italic text-saffron-soft">0{itemIndex + 1}</span>
                          <span className="relative mt-2 flex items-start justify-between gap-3 text-[0.95rem] font-bold leading-6 text-white">{item.title}</span>
                          <span className="relative mt-1.5 block text-[0.84rem] leading-6 text-mist">{item.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/who-we-help" && (
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {audiences.map((audience, itemIndex) => (
                        <Link key={audience.slug} href={`/who-we-help/${audience.slug}`} onClick={closeMenus} className="mega-tile group block rounded-3xl p-5">
                          <span className="relative block font-display text-sm italic text-saffron-soft">0{itemIndex + 1}</span>
                          <span className="relative mt-2 flex items-start justify-between gap-3 text-[0.95rem] font-bold leading-6 text-white">{audience.name}</span>
                          <span className="relative mt-1.5 block text-[0.84rem] leading-6 text-mist">{audience.summary}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/pricing" && (
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {plans.map((plan, itemIndex) => (
                        <Link key={plan.key} href={`/pricing#plan-${plan.key}`} onClick={closeMenus} className="mega-tile group block rounded-3xl p-5">
                          <span className="relative block font-display text-sm italic text-saffron-soft">0{itemIndex + 1}</span>
                          <span className="relative mt-2 flex items-start justify-between gap-3 text-[0.95rem] font-bold leading-6 text-white">{plan.name}</span>
                          <span className="relative mt-1.5 block text-[0.84rem] leading-6 text-mist">{plan.desc}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/resources" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {resourceGuides.map((resource, itemIndex) => (
                        <Link key={resource.slug} href={`/resources#resource-${resource.slug}`} onClick={closeMenus} className="mega-tile group block rounded-3xl p-5">
                          <span className="relative block font-display text-sm italic text-saffron-soft">0{itemIndex + 1}</span>
                          <span className="relative mt-2 flex items-start justify-between gap-3 text-[0.95rem] font-bold leading-6 text-white">{resource.title}</span>
                          <span className="relative mt-1.5 block text-[0.84rem] leading-6 text-mist">{resource.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/blog" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {blogLoading && <p className="px-3 py-2 text-sm text-mist">Loading latest articles…</p>}
                      {blogError && (
                        <div className="flex flex-wrap items-center gap-3 px-3 py-2">
                          <p role="alert" className="text-sm text-red-300">{blogError}</p>
                          <button type="button" onClick={() => { setBlogLoaded(false); setBlogError(""); }} className="inline-flex min-h-11 items-center text-sm font-bold text-saffron-soft hover:underline hover:underline-offset-4">Try again</button>
                        </div>
                      )}
                      {!blogLoading && !blogError && blogPosts.length === 0 && <p className="px-3 py-2 text-sm text-mist">No published articles yet.</p>}
                      {blogPosts.slice(0, 5).map((post, itemIndex) => (
                        <Link key={post.id} href={`/blog/${post.slug}`} onClick={closeMenus} className="mega-tile group block rounded-3xl p-5">
                          <span className="relative block font-display text-sm italic text-saffron-soft">0{itemIndex + 1}</span>
                          <span className="relative mt-2 flex items-start justify-between gap-3 text-[0.95rem] font-bold leading-6 text-white">{post.title}</span>
                          {post.excerpt && <span className="relative mt-1.5 block text-[0.84rem] leading-6 text-mist">{post.excerpt}</span>}
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/about" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {aboutSections.map((section) => (
                        <Link key={section.href} href={section.href} onClick={closeMenus} className="mega-tile group flex min-h-14 items-center justify-between gap-3 rounded-3xl px-5 py-4 text-[0.95rem] font-bold text-white">
                          <span className="relative">{section.title}</span>
                          <span aria-hidden="true" className="relative text-saffron-soft transition-transform duration-300 group-hover:translate-x-1">→</span>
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
            className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-6 py-3 text-center text-sm font-bold text-abyss shadow-[0_16px_36px_-14px_rgb(242_106_33/85%)] transition duration-300 hover:-translate-y-px hover:brightness-[1.05] xl:ml-3 xl:mt-0"
          >
            Book a consultation
          </Link>
          <Link
            href="/portal"
            onClick={closeMenus}
            aria-current={path === "/portal" || path.startsWith("/portal/") ? "page" : undefined}
            className={`inline-flex min-h-11 items-center justify-center rounded-full px-3 py-2 text-center text-sm font-semibold transition-colors xl:px-3 xl:py-2.5 ${path === "/portal" || path.startsWith("/portal/") ? "bg-navy/[0.06] text-navy shadow-[inset_0_-2px_0_var(--color-saffron)]" : "text-navy-soft hover:bg-navy/[0.05] hover:text-navy"}`}
          >
            Client login
          </Link>
        </nav>
      </div>
    </header>
  );
}
