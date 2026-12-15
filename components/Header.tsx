"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";
import { pillars, servicesByPillar, type Pillar } from "@/lib/services";
import { audiences, plans, resourceGuides } from "@/lib/content";
import type { BlogPost } from "@/lib/blog";
import { responseError } from "@/lib/blog";

const pillarOrder: Pillar[] = ["career", "education", "wealth-property", "immigration"];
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
        <Link href="/" aria-label="NRI360 home" onClick={closeMenus}>
          <Logo alt="" />
        </Link>
        <button
          type="button"
          className="rounded-xl border border-white/25 px-3.5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10 md:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => {
            setOpen((o) => !o);
            setOpenMenu(null);
          }}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav
          ref={navRef}
          id="site-nav"
          aria-label="Main"
          onPointerLeave={() => {
            hoveredMenuRef.current = null;
          }}
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b border-line bg-paper px-4 pb-4 text-ink shadow-xl md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0 md:text-white md:shadow-none`}
        >
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <div
                key={n.href}
                className="relative w-full md:w-auto"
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
                  className={`relative flex w-full items-center justify-between rounded-lg border-b border-line px-3 py-3 text-left text-sm font-semibold transition-colors md:w-auto md:justify-start md:gap-1 md:border-0 md:px-3 md:py-2.5 ${active || openMenu === n.href ? "bg-navy/5 text-navy md:bg-white/10 md:text-white md:after:absolute md:after:inset-x-3 md:after:bottom-0 md:after:h-0.5 md:after:rounded-full md:after:bg-saffron md:after:content-['']" : "text-muted hover:bg-navy/5 hover:text-navy md:text-mist md:hover:bg-white/10 md:hover:text-white"}`}
                >
                  {n.label}
                  <span aria-hidden="true" className={`text-xs transition-transform ${openMenu === n.href ? "rotate-180" : ""}`}>⌄</span>
                </button>
                <div
                  id={`nav-menu-${n.href.slice(1).replaceAll("/", "-")}`}
                  className={`${openMenu === n.href ? "block" : "hidden"} mt-2 rounded-2xl border border-line bg-white p-4 text-ink shadow-2xl shadow-navy/15 md:fixed md:left-1/2 md:right-auto md:top-[4.75rem] md:z-50 md:mt-0 md:max-h-[calc(100vh-6rem)] md:w-[min(90vw,68rem)] md:-translate-x-1/2 md:overflow-y-auto md:p-6`}
                >
                  <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
                    <p className="text-sm font-bold text-ink">Explore {n.label.toLowerCase()}</p>
                    <Link href={n.href} onClick={closeMenus} className="text-sm font-semibold text-saffron-ink hover:underline">
                      All {n.label.toLowerCase()} →
                    </Link>
                  </div>
                  {n.href === "/services" && (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {pillarOrder.map((pillar) => (
                        <section key={pillar}>
                          <a href={`https://${pillars[pillar].host}`} onClick={closeMenus} className="mb-2 block text-sm font-bold text-saffron-ink hover:underline">
                            {pillars[pillar].label}
                          </a>
                          <ul className="space-y-1">
                            {servicesByPillar(pillar).map((service) => (
                              <li key={service.slug}>
                                <a
                                  href={`https://${pillars[pillar].host}/services/${service.slug}`}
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
            className="mt-3 rounded-xl bg-saffron px-4 py-3 text-center text-sm font-bold text-navy-deep shadow-md shadow-black/10 transition-colors hover:bg-saffron-soft md:mt-0"
          >
            Book a consultation
          </Link>
          <Link
            href="/portal"
            onClick={closeMenus}
            aria-current={path === "/portal" || path.startsWith("/portal/") ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-center text-sm font-semibold transition-colors md:px-3 md:py-2.5 ${path === "/portal" || path.startsWith("/portal/") ? "bg-navy/5 text-navy md:bg-white/10 md:text-white md:shadow-[inset_0_-2px_0_var(--color-saffron)]" : "text-muted hover:bg-navy/5 hover:text-navy md:text-mist md:hover:bg-white/10 md:hover:text-white"}`}
          >
            Client login
          </Link>
        </nav>
      </div>
    </header>
  );
}
