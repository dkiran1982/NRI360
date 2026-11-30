"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { nav } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 bg-navy text-white shadow-[0_1px_0_rgba(255,255,255,.08)]">
      <div className="wrap flex items-center justify-between gap-4 py-3">
        <Link href="/" aria-label="NRI360 home" onClick={() => setOpen(false)}>
          <Logo light />
        </Link>
        <button
          type="button"
          className="rounded-lg border border-white/30 px-3 py-2 text-sm font-semibold md:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav
          id="site-nav"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 bg-navy px-4 pb-4 md:static md:flex md:flex-row md:items-center md:gap-6 md:p-0`}
        >
          {nav.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`border-b border-white/10 py-3 text-sm font-semibold md:border-0 md:py-0 ${active ? "text-white" : "text-mist hover:text-white"}`}
              >
                {n.label}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="mt-3 rounded-full bg-saffron px-4 py-2.5 text-center text-sm font-bold text-navy hover:brightness-105 md:mt-0"
          >
            Book a consultation
          </Link>
        </nav>
      </div>
    </header>
  );
}
