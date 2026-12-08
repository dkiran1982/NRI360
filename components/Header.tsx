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
    <header className="sticky top-0 z-30 bg-navy text-white shadow-[0_1px_0_rgba(255,255,255,.08)]">
      <div className="wrap flex items-center justify-between gap-4 py-3">
        <Link href="/" aria-label="NRI360 home" onClick={closeMenus}>
          <Logo alt="" />
        </Link>
        <button
          type="button"
          className="rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold md:hidden"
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
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 bg-navy px-4 pb-4 md:static md:flex md:flex-row md:items-center md:gap-6 md:p-0`}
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
                  className={`flex w-full items-center justify-between border-b border-white/10 py-3 text-left text-sm font-semibold md:w-auto md:justify-start md:gap-1 md:border-0 md:py-0 ${active || openMenu === n.href ? "text-white" : "text-mist hover:text-white"}`}
                >
                  {n.label}
                  <span aria-hidden="true" className={`text-xs transition-transform ${openMenu === n.href ? "rotate-180" : ""}`}>⌄</span>
                </button>
                <div
                  id={`nav-menu-${n.href.slice(1).replaceAll("/", "-")}`}
                  className={`${openMenu === n.href ? "block" : "hidden"} mt-2 rounded-xl border border-white/10 bg-navy-deep p-4 shadow-xl md:fixed md:left-1/2 md:right-auto md:top-20 md:z-50 md:mt-0 md:max-h-[calc(100vh-6rem)] md:w-[min(90vw,64rem)] md:-translate-x-1/2 md:overflow-y-auto md:rounded-2xl md:p-6`}
                >
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                    <p className="text-sm font-semibold text-white">Explore {n.label.toLowerCase()}</p>
                    <Link href={n.href} onClick={closeMenus} className="text-sm font-semibold text-saffron-soft hover:underline">
                      All {n.label.toLowerCase()} →
                    </Link>
                  </div>
                  {n.href === "/services" && (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {pillarOrder.map((pillar) => (
                        <section key={pillar}>
                          <a href={`https://${pillars[pillar].host}`} onClick={closeMenus} className="mb-2 block text-sm font-bold text-saffron-soft hover:underline">
                            {pillars[pillar].label}
                          </a>
                          <ul className="space-y-1">
                            {servicesByPillar(pillar).map((service) => (
                              <li key={service.slug}>
                                <a
                                  href={`https://${pillars[pillar].host}/services/${service.slug}`}
                                  onClick={closeMenus}
                                  aria-current={path === `/services/${service.slug}` ? "page" : undefined}
                                  className="block rounded-md py-1 text-sm text-mist hover:text-white"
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
                        <Link key={audience.slug} href={`/who-we-help/${audience.slug}`} onClick={closeMenus} className="rounded-lg p-3 hover:bg-white/5">
                          <span className="block text-sm font-semibold text-white">{audience.name}</span>
                          <span className="mt-1 block text-xs leading-5 text-mist">{audience.summary}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/pricing" && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {plans.map((plan) => (
                        <Link key={plan.key} href={`/pricing#plan-${plan.key}`} onClick={closeMenus} className="rounded-lg p-3 hover:bg-white/5">
                          <span className="block text-sm font-semibold text-white">{plan.name}</span>
                          <span className="mt-1 block text-xs leading-5 text-mist">{plan.desc}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/resources" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {resourceGuides.map((resource) => (
                        <Link key={resource.slug} href={`/resources#resource-${resource.slug}`} onClick={closeMenus} className="rounded-lg p-3 hover:bg-white/5">
                          <span className="block text-sm font-semibold text-white">{resource.title}</span>
                          <span className="mt-1 block text-xs leading-5 text-mist">{resource.text}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/blog" && (
                    <div className="space-y-2">
                      {blogLoading && <p className="px-3 py-2 text-sm text-mist">Loading latest articles…</p>}
                      {blogError && (
                        <div className="flex flex-wrap items-center gap-3 px-3 py-2">
                          <p role="alert" className="text-sm text-mist">{blogError}</p>
                          <button type="button" onClick={() => { setBlogLoaded(false); setBlogError(""); }} className="text-sm font-semibold text-saffron-soft hover:underline">Try again</button>
                        </div>
                      )}
                      {!blogLoading && !blogError && blogPosts.length === 0 && <p className="px-3 py-2 text-sm text-mist">No published articles yet.</p>}
                      {blogPosts.slice(0, 5).map((post) => (
                        <Link key={post.id} href={`/blog/${post.slug}`} onClick={closeMenus} className="block rounded-lg p-3 hover:bg-white/5">
                          <span className="block text-sm font-semibold text-white">{post.title}</span>
                          {post.excerpt && <span className="mt-1 block text-xs leading-5 text-mist">{post.excerpt}</span>}
                        </Link>
                      ))}
                    </div>
                  )}
                  {n.href === "/about" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {aboutSections.map((section) => (
                        <Link key={section.href} href={section.href} onClick={closeMenus} className="rounded-lg p-3 text-sm font-semibold text-white hover:bg-white/5">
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
            className="mt-3 rounded-full bg-saffron px-4 py-2.5 text-center text-sm font-bold text-navy hover:brightness-105 md:mt-0"
          >
            Book a consultation
          </Link>
          <Link
            href="/portal"
            onClick={closeMenus}
            className="py-2 text-center text-sm font-semibold text-mist hover:text-white md:py-0"
          >
            Client login
          </Link>
        </nav>
      </div>
    </header>
  );
}
