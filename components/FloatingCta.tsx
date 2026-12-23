"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Phone-only shortcut to the contact form. It stays out of the way: hidden until the visitor has scrolled past
// the first screen, and hidden again whenever another "contact" link or the footer is already on screen.
export function FloatingCta() {
  const [pastTop, setPastTop] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCovered(visible.size > 0);
    });
    document
      .querySelectorAll('main a[href="/contact"]:not([data-floating-cta]), footer')
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const show = pastTop && !covered;
  return (
    <div
      className={`fixed bottom-4 right-4 z-30 transition duration-300 lg:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      aria-hidden={!show}
    >
      <Link
        href="/contact"
        data-floating-cta
        tabIndex={show ? 0 : -1}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-5 py-3 text-sm font-bold text-abyss shadow-[0_18px_36px_-14px_rgb(242_106_33/80%)] ring-1 ring-abyss/10"
      >
        Book a consultation
      </Link>
    </div>
  );
}
