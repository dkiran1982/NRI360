"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";
import { MonumentWordmark } from "@/components/ui";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Shows in the browser console and in server logs via the digest; never shown to the visitor.
    console.error("page error", error.digest ?? "", error.message);
  }, [error]);

  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <section className="hero-backdrop relative overflow-hidden text-white" role="alert">
      <div className="wrap-wide relative flex flex-col items-center pb-28 pt-14 text-center sm:pb-36 sm:pt-16">
        <MonumentWordmark align="center" className="text-[19vw] sm:text-[11rem] lg:text-[14rem]" />
        <p className="eyebrow-light rise mt-12 flex items-center gap-3" style={{ animationDelay: "140ms" }}>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-saffron" />
          Something went wrong
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-saffron" />
        </p>
        <h1 className="rise mt-7 max-w-4xl text-[3.2rem] leading-[1.0] sm:text-7xl" style={{ animationDelay: "240ms" }}>
          We hit a problem loading this page
        </h1>
        <p className="rise mt-7 max-w-2xl text-lg leading-8 text-mist sm:text-xl sm:leading-9" style={{ animationDelay: "340ms" }}>
          It is on our side, not yours. Please try again. If it keeps happening, tell us and we will sort it out.
        </p>
        <div className="rise mt-12 flex flex-wrap justify-center gap-4" style={{ animationDelay: "440ms" }}>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron px-8 py-3.5 text-[0.95rem] font-bold text-abyss shadow-[0_20px_44px_-16px_rgb(224_122_42/75%)] transition duration-300 hover:-translate-y-0.5 hover:brightness-[1.04]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex min-h-[3.4rem] items-center justify-center rounded-full border border-white/30 bg-white/[0.05] px-8 py-3.5 text-[0.95rem] font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-white/55 hover:bg-white/[0.11]"
          >
            Go to the home page
          </a>
        </div>
        {(site.email || wa) && (
          <p className="rise mt-10 text-mist" style={{ animationDelay: "540ms" }}>
            Need us now?{" "}
            {wa && <a className="font-bold text-saffron-soft underline-offset-4 hover:underline" href={`https://wa.me/${wa}`}>WhatsApp</a>}
            {wa && site.email && " or "}
            {site.email && <a className="font-bold text-saffron-soft underline-offset-4 hover:underline" href={`mailto:${site.email}`}>{site.email}</a>}
          </p>
        )}
        {error.digest && <p className="mt-6 text-xs text-mist/70">Reference: {error.digest}</p>}
      </div>
      <div aria-hidden="true" className="relative h-px bg-gradient-to-r from-transparent via-saffron/70 to-transparent" />
    </section>
  );
}
