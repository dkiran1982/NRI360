"use client";

// Last-resort page when the root layout itself fails. It replaces the whole document, so it carries its own
// minimal styles instead of relying on the site's CSS.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          background:
            "radial-gradient(ellipse 60rem 34rem at 85% -12%, rgba(224,122,42,.26), transparent 62%), linear-gradient(155deg, #07365d 0%, #092b49 46%, #02080f 100%)",
          color: "#ffffff",
          minHeight: "100vh",
        }}
      >
        <main role="alert" style={{ maxWidth: 880, margin: "0 auto", padding: "72px 20px 96px", textAlign: "center" }}>
          <p
            aria-hidden="true"
            style={{
              margin: 0,
              fontFamily: "Georgia, 'Iowan Old Style', serif",
              fontSize: "clamp(72px, 19vw, 220px)",
              fontWeight: 500,
              lineHeight: 0.8,
              letterSpacing: "-0.025em",
              background: "linear-gradient(180deg, #ffffff 0%, #f3e7d3 34%, #f39b56 62%, #e87924 88%, #b85c14 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            NRI360
          </p>
          <p style={{ color: "#f39b56", fontSize: 12, fontWeight: 700, letterSpacing: "0.24em", textTransform: "uppercase", marginTop: 48 }}>
            Something went wrong
          </p>
          <h1 style={{ fontFamily: "Georgia, 'Iowan Old Style', serif", fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 500, lineHeight: 1.02, margin: "16px 0" }}>
            We hit a problem
          </h1>
          <p style={{ color: "#d5e0e9", fontSize: 18, lineHeight: 1.65, maxWidth: 560, margin: "0 auto" }}>
            Something went wrong on our side. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 36,
              padding: "16px 34px",
              border: 0,
              borderRadius: 999,
              background: "linear-gradient(180deg, #f39b56, #e87924)",
              color: "#02080f",
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              boxShadow: "0 20px 44px -16px rgba(224,122,42,.75)",
            }}
          >
            Try again
          </button>
          {error.digest && <p style={{ marginTop: 28, fontSize: 12, color: "rgba(195,210,223,.7)" }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
