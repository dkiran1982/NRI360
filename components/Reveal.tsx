"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Lightweight scroll-reveal wrapper. Content is visible by default (SSR and
 * no-JS safe); on mount, if motion is allowed and the element starts below
 * the fold, it arms a hidden state and reveals on intersection.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  /** Stagger delay in milliseconds. */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "span";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    // Already on screen at load: leave it visible, no flash of hidden content.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.dataset.state = "hidden";
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.state = "shown";
            io.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${className ?? ""}`} style={style}>
      {children}
    </Tag>
  );
}
