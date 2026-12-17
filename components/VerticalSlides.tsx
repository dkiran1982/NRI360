"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { HomeSlide } from "@/lib/home-slides";
import type { Pillar } from "@/lib/services";

const SLIDE_MS = 6500;

/* ------------------------------------------------------------------ scenes */
/* One clean, brand-coloured illustration per vertical. Purely decorative. */

const ground = <rect x="0" y="320" width="560" height="60" className="fill-navy/90" />;

function CareerScene() {
  return (
    <>
      <circle cx="446" cy="84" r="56" className="fill-saffron/20" />
      {[[56, 150, 70, 170], [138, 104, 84, 216], [232, 176, 58, 144]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="4" className={i === 1 ? "fill-nav/45" : "fill-nav/25"} />
          {Array.from({ length: Math.floor(h / 36) }).map((_, r) =>
            [0, 1].map((c) => <rect key={`${r}-${c}`} x={x + 12 + c * (w / 2 - 4)} y={y + 14 + r * 34} width={w / 2 - 16} height="16" rx="2" className="fill-white/80" />),
          )}
        </g>
      ))}
      {ground}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={304 + i * 50} y={320 - (i + 1) * 34} width="50" height={(i + 1) * 34} className={["fill-nav/40", "fill-nav/55", "fill-nav/70", "fill-nav/85", "fill-nav"][i]} />
      ))}
      <path d="M322 236 400 196 470 144 510 104" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9" className="stroke-saffron" />
      <path d="M510 104 496 106M510 104 508 118" fill="none" strokeWidth="3.5" strokeLinecap="round" className="stroke-saffron" />
      {/* person on the top step */}
      <circle cx="518" cy="112" r="11" className="fill-navy-deep" />
      <rect x="506" y="125" width="24" height="30" rx="9" className="fill-saffron" />
      <rect x="509" y="153" width="7" height="17" rx="3" className="fill-navy-deep" />
      <rect x="520" y="153" width="7" height="17" rx="3" className="fill-navy-deep" />
      <rect x="486" y="140" width="22" height="16" rx="3" className="fill-navy" />
      <path d="M493 140v-4h8v4" fill="none" strokeWidth="2.5" className="stroke-navy" />
      <path d="M540 170V108" strokeWidth="3" strokeLinecap="round" className="stroke-navy" />
      <path d="M540 108h18l-5 7 5 7h-18z" className="fill-saffron" />
    </>
  );
}

function EducationScene() {
  return (
    <>
      <circle cx="96" cy="82" r="48" className="fill-saffron/20" />
      {ground}
      <rect x="120" y="298" width="320" height="22" rx="3" className="fill-nav/60" />
      <rect x="136" y="284" width="288" height="14" rx="3" className="fill-nav/40" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={158 + i * 56} y="150" width="26" height="134" rx="5" className="fill-white stroke-nav" strokeWidth="3" />
      ))}
      <rect x="140" y="134" width="280" height="16" rx="3" className="fill-navy" />
      <path d="M130 134 280 66 430 134Z" className="fill-nav" />
      <circle cx="280" cy="112" r="10" className="fill-saffron" />
      {/* graduation cap */}
      <path d="m478 70 58 24-58 24-58-24 58-24Z" className="fill-navy-deep" />
      <path d="M444 106v22c0 8 15 15 34 15s34-7 34-15v-22l-34 14z" className="fill-nav" />
      <path d="M536 94v38" strokeWidth="3" strokeLinecap="round" className="stroke-saffron" />
      <circle cx="536" cy="136" r="6" className="fill-saffron" />
      {/* books */}
      <rect x="28" y="300" width="84" height="20" rx="3" className="fill-saffron" />
      <rect x="36" y="280" width="74" height="20" rx="3" className="fill-nav" />
      <rect x="32" y="260" width="78" height="20" rx="3" className="fill-navy-soft" />
      <path d="M44 310h60M48 290h52M44 270h56" strokeWidth="2" strokeLinecap="round" className="stroke-white/60" />
    </>
  );
}

function WealthScene() {
  return (
    <>
      <circle cx="470" cy="76" r="50" className="fill-saffron/20" />
      {ground}
      {/* house */}
      <rect x="196" y="140" width="22" height="40" className="fill-navy" />
      <rect x="86" y="186" width="176" height="134" className="fill-white stroke-nav" strokeWidth="3" />
      <path d="M70 192 174 112 278 192Z" className="fill-nav" />
      <rect x="150" y="246" width="44" height="74" rx="4" className="fill-saffron" />
      <circle cx="184" cy="284" r="3" className="fill-white" />
      <rect x="104" y="214" width="34" height="34" rx="3" className="fill-nav/20 stroke-nav" strokeWidth="2.5" />
      <rect x="208" y="214" width="34" height="34" rx="3" className="fill-nav/20 stroke-nav" strokeWidth="2.5" />
      <path d="M121 214v34M104 231h34M225 214v34M208 231h34" strokeWidth="2" className="stroke-nav/50" />
      {/* growth chart */}
      {[60, 96, 82, 142].map((h, i) => (
        <rect key={i} x={318 + i * 46} y={320 - h} width="32" height={h} rx="4" className={i === 3 ? "fill-nav" : "fill-nav/40"} />
      ))}
      <path d="M326 236 372 196 410 210 468 146" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-saffron" />
      <path d="M468 146 450 148M468 146 466 164" fill="none" strokeWidth="3.5" strokeLinecap="round" className="stroke-saffron" />
      {/* coins */}
      <rect x="496" y="284" width="52" height="30" className="fill-saffron" />
      {[308, 296, 284].map((y) => (
        <ellipse key={y} cx="522" cy={y} rx="26" ry="9" className="fill-saffron stroke-saffron-ink" strokeWidth="2" />
      ))}
      <ellipse cx="522" cy="272" rx="26" ry="9" className="fill-saffron-soft stroke-saffron-ink" strokeWidth="2" />
      <rect x="496" y="272" width="52" height="12" className="fill-saffron" />
    </>
  );
}

function Pin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0c-11-15-17-23-17-32a17 17 0 0 1 34 0c0 9-6 17-17 32Z" className="fill-saffron stroke-saffron-ink" strokeWidth="2" />
      <circle cy="-32" r="6" className="fill-white" />
    </g>
  );
}

function ImmigrationScene() {
  return (
    <>
      <ellipse cx="270" cy="334" rx="112" ry="10" className="fill-nav/10" />
      <circle cx="270" cy="196" r="116" className="fill-white stroke-nav" strokeWidth="3" />
      <path d="M190 150c18-20 44-18 56-4 10 12-2 22-14 28-12 6-8 22-24 22-12 0-26-22-18-46Z" className="fill-nav/30" />
      <path d="M290 126c20-12 46-6 56 12 10 18-8 26-6 44 2 16 22 12 20 30-6 20-34 18-44 4-12-16-6-30-18-42-12-12-24-28-8-48Z" className="fill-nav/30" />
      <path d="M232 262c14-6 28 0 30 14 2 12-12 24-26 18-12-6-14-26-4-32Z" className="fill-nav/30" />
      <ellipse cx="270" cy="196" rx="48" ry="116" fill="none" strokeWidth="2" className="stroke-nav/40" />
      <ellipse cx="270" cy="196" rx="92" ry="116" fill="none" strokeWidth="2" className="stroke-nav/25" />
      <path d="M154 196h232M166 140h208M166 252h208" fill="none" strokeWidth="2" className="stroke-nav/30" />
      {/* journey */}
      <path d="M112 262C168 30 370 8 452 150" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 9" className="stroke-saffron" />
      <g transform="translate(290 56) rotate(8)">
        <path d="M-18 -2 22 -14 6 20 0 6Z" className="fill-saffron stroke-saffron-ink" strokeWidth="2" strokeLinejoin="round" />
        <path d="M0 6 22 -14" strokeWidth="2" className="stroke-saffron-ink" />
      </g>
      <Pin x={112} y={268} />
      <Pin x={452} y={156} />
      {/* passport */}
      <g transform="rotate(-8 484 300)">
        <rect x="438" y="240" width="92" height="116" rx="9" className="fill-navy-deep" />
        <circle cx="484" cy="288" r="20" fill="none" strokeWidth="3" className="stroke-saffron" />
        <path d="M464 288h40M484 268c-9 12-9 28 0 40M484 268c9 12 9 28 0 40" fill="none" strokeWidth="2" className="stroke-saffron" />
        <path d="M456 326h56M462 338h44" strokeWidth="3" strokeLinecap="round" className="stroke-white/50" />
      </g>
    </>
  );
}

function MediaScene() {
  return (
    <>
      <circle cx="96" cy="70" r="44" className="fill-saffron/20" />
      {/* TV screen */}
      <rect x="52" y="84" width="276" height="188" rx="16" className="fill-navy-deep" />
      <rect x="64" y="96" width="252" height="164" rx="9" className="fill-nav" />
      <rect x="78" y="108" width="52" height="20" rx="10" className="fill-saffron" />
      <text x="104" y="122" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-navy-deep">LIVE</text>
      <circle cx="190" cy="170" r="22" className="fill-white/90" />
      <path d="M142 236c4-30 26-42 48-42s44 12 48 42z" className="fill-white/80" />
      <rect x="64" y="224" width="252" height="36" className="fill-navy-deep/60" />
      <rect x="78" y="234" width="120" height="7" rx="3.5" className="fill-white/90" />
      <rect x="78" y="246" width="170" height="6" rx="3" className="fill-white/50" />
      <rect x="176" y="272" width="28" height="22" className="fill-navy" />
      <rect x="138" y="292" width="104" height="10" rx="5" className="fill-navy" />
      {/* microphone */}
      <rect x="396" y="100" width="46" height="86" rx="23" className="fill-saffron" />
      <path d="M396 128h46M396 146h46M396 164h46" strokeWidth="2" className="stroke-saffron-ink/50" />
      <path d="M382 160a37 37 0 0 0 74 0" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-navy" />
      <path d="M419 197v52" strokeWidth="6" strokeLinecap="round" className="stroke-navy" />
      <ellipse cx="419" cy="254" rx="30" ry="8" className="fill-navy" />
      <path d="M476 120a44 44 0 0 1 0 62M492 104a68 68 0 0 1 0 94" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-nav/50" />
      <path d="M362 120a44 44 0 0 0 0 62M346 104a68 68 0 0 0 0 94" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-nav/50" />
      {/* newspaper */}
      <rect x="352" y="288" width="168" height="72" rx="6" className="fill-white stroke-nav" strokeWidth="2.5" />
      <rect x="364" y="298" width="90" height="10" rx="3" className="fill-navy" />
      <rect x="364" y="316" width="40" height="34" rx="3" className="fill-nav/30" />
      <path d="M414 318h92M414 330h92M414 342h64M464 302h44" strokeWidth="3" strokeLinecap="round" className="stroke-nav/40" />
    </>
  );
}

const scenes: Record<Pillar, () => ReactNode> = {
  career: CareerScene,
  education: EducationScene,
  wealth: WealthScene,
  immigration: ImmigrationScene,
  media: MediaScene,
};

const tints: Record<Pillar, string> = {
  career: "from-[#e8f1f8] to-[#f6fafd]",
  education: "from-[#eef2f9] to-[#f8fafd]",
  wealth: "from-[#e9f3f1] to-[#f7fbfa]",
  immigration: "from-[#e8f0fa] to-[#f6f9fd]",
  media: "from-[#f9f0e8] to-[#fdf8f3]",
};

/* ---------------------------------------------------------------- carousel */

export function VerticalSlides({ slides }: { slides: HomeSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const paused = userPaused || hovering || reduceMotion;
  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, count]);

  return (
    <section aria-roledescription="carousel" aria-label="NRI360 verticals" className="border-b border-line bg-white py-10 md:py-14">
      <div
        className="wrap"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setHovering(true)}
        onBlur={() => setHovering(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Five verticals</p>
            <h2 className="mt-1 text-2xl font-bold text-navy md:text-3xl">One plan across everything that matters</h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full border border-line text-navy transition hover:border-saffron hover:bg-paper">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play slideshow" : "Pause slideshow"} className="grid h-10 w-10 place-items-center rounded-full border border-line text-navy transition hover:border-saffron hover:bg-paper">
              {userPaused ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
              )}
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full border border-line text-navy transition hover:border-saffron hover:bg-paper">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-line shadow-sm" aria-live={paused ? "polite" : "off"}>
          {slides.map((slide, i) => {
            const Scene = scenes[slide.key];
            const active = i === index;
            return (
              <article
                key={slide.key}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${slide.label}`}
                aria-hidden={!active}
                inert={!active}
                className={`col-start-1 row-start-1 grid items-center gap-6 bg-gradient-to-br ${tints[slide.key]} p-6 transition-opacity duration-700 motion-reduce:transition-none md:grid-cols-[1fr_1.1fr] md:gap-10 md:p-10 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
              >
                <div className="order-2 md:order-1">
                  <p className="eyebrow">{`0${i + 1} / 0${count}`}</p>
                  <h3 className="mt-2 text-2xl font-bold leading-tight text-navy md:text-4xl">{slide.label}</h3>
                  <p className="mt-1 text-base font-semibold text-saffron-ink md:text-lg">{slide.title}</p>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-muted md:text-base md:leading-7">{slide.text}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {slide.services.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} className="chip transition hover:border-saffron hover:bg-white">{s.name}</Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={slide.href} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-saffron px-5 py-2.5 text-sm font-bold text-navy-deep shadow-sm shadow-black/10 transition-colors hover:bg-saffron-soft">
                    Explore {slide.label.split(" & ")[0]}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="order-1 md:order-2" aria-hidden="true">
                  <svg viewBox="0 0 560 380" className="h-auto w-full" role="presentation">
                    <Scene />
                  </svg>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Choose a vertical">
          {slides.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${slide.label}`}
              onClick={() => go(i)}
              className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-saffron" : "w-2.5 bg-navy/25 hover:bg-navy/45"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
