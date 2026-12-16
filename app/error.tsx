"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Shows in the browser console and in server logs via the digest; never shown to the visitor.
    console.error("page error", error.digest ?? "", error.message);
  }, [error]);

  const wa = site.whatsapp.replace(/\D/g, "");
  return (
    <section className="wrap py-24 text-center" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-bold">We hit a problem loading this page</h1>
      <p className="mx-auto mt-3 max-w-xl text-muted">
        It is on our side, not yours. Please try again. If it keeps happening, tell us and we will sort it out.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-saffron px-5 py-3 text-sm font-bold text-navy-deep shadow-sm shadow-black/10 transition-colors hover:bg-saffron-soft"
        >
          Try again
        </button>
        <a href="/" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition-colors hover:border-navy/35 hover:bg-navy/5">
          Go to the home page
        </a>
      </div>
      {(site.email || wa) && (
        <p className="mt-8 text-sm text-muted">
          Need us now?{" "}
          {wa && <a className="font-semibold text-saffron-ink hover:underline" href={`https://wa.me/${wa}`}>WhatsApp</a>}
          {wa && site.email && " or "}
          {site.email && <a className="font-semibold text-saffron-ink hover:underline" href={`mailto:${site.email}`}>{site.email}</a>}
        </p>
      )}
      {error.digest && <p className="mt-6 text-xs text-muted">Reference: {error.digest}</p>}
    </section>
  );
}
