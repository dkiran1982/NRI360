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
  career: "from-[#0B1F4D]/80 to-[#02080f]/40",
  education: "from-[#123a5e]/80 to-[#02080f]/40",
  wealth: "from-[#0c3a3a]/80 to-[#02080f]/40",
  immigration: "from-[#102f52]/80 to-[#02080f]/40",
  media: "from-[#4a2c12]/80 to-[#02080f]/40",
};

/* ---------------------------------------------------------------- carousel */

export function VerticalSlides({ slides }: { slides: HomeSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const count = slides.length;

  const paused = userPaused || hovering;
  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, count]);

  return (
    <section id="five-verticals" aria-roledescription="carousel" aria-label="NRI360 verticals" className="dark-band scroll-mt-24 py-24 sm:py-32">
      <div
        className="wrap relative"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        onFocus={() => setHovering(true)}
        onBlur={() => setHovering(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="eyebrow-light flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-saffron to-transparent" />
              Five verticals
            </p>
            <h2 className="mt-6 text-[2.6rem] leading-[1.04] text-white sm:text-6xl">One plan across <span className="text-gradient italic">everything that matters</span></h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-white/[0.05] text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-saffron/60 hover:bg-white/10">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play slideshow" : "Pause slideshow"} className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-white/[0.05] text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-saffron/60 hover:bg-white/10">
              {userPaused ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
              )}
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-white/[0.05] text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-saffron/60 hover:bg-white/10">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
        </div>

        <div className="glass-panel glow-edge overflow-hidden rounded-[2rem]" aria-live={paused ? "polite" : "off"}>
          <div className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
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
                className={`grid w-full shrink-0 items-center gap-8 bg-gradient-to-br ${tints[slide.key]} p-7 sm:p-10 md:grid-cols-[1fr_1.1fr] md:gap-12 md:p-12`}
              >
                <div className="order-2 md:order-1">
                  <p className="eyebrow-light">{`0${i + 1} / 0${count}`}</p>
                  <h3 className="mt-4 font-display text-4xl font-medium leading-[1.05] text-white md:text-5xl">{slide.label}</h3>
                  <p className="mt-3 text-lg font-semibold text-saffron-soft">{slide.title}</p>
                  <p className="mt-4 max-w-lg text-[0.98rem] leading-7 text-mist">{slide.text}</p>
                          <div className="mt-6">
                            <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-mist">Subcategories</p>
                            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                              {slide.subcategories.map((subcategory) => (
                                <li key={subcategory} className="flex min-h-11 items-center rounded-xl border border-white/12 bg-white/[0.04] px-4 text-sm font-semibold text-white">
                                  {subcategory}
                                </li>
                              ))}
                            </ul>
                          </div>
                  <Link href={slide.href} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-7 py-3 text-sm font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(242_106_33/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]">
                    Explore {slide.label.split(" & ")[0]}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="order-1 overflow-hidden rounded-[1.75rem] border border-white/20 bg-gradient-to-br from-[#fdfaf3] to-[#f1e7d6] p-4 shadow-[0_36px_80px_-36px_rgb(0_0_0/80%)] md:order-2" aria-hidden="true">
                  <svg viewBox="0 0 560 380" className="h-auto w-full" role="presentation">
                    <Scene />
                  </svg>
                </div>
              </article>
            );
          })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Choose a vertical">
          {slides.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${slide.label}`}
              onClick={() => go(i)}
              className={`h-2.5 rounded-full transition-all duration-500 ${i === index ? "w-10 bg-gradient-to-r from-saffron-soft to-saffron" : "w-2.5 bg-white/25 hover:bg-white/50"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
