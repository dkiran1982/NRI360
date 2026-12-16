"use client";

// Last-resort page when the root layout itself fails. It replaces the whole document, so it carries its own
// minimal styles instead of relying on the site's CSS.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif", background: "#f5f8fb", color: "#172b3b" }}>
        <main role="alert" style={{ maxWidth: 560, margin: "0 auto", padding: "96px 20px", textAlign: "center" }}>
          <p style={{ color: "#a64b0b", fontSize: 12, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase" }}>NRI360</p>
          <h1 style={{ fontSize: 28, margin: "12px 0" }}>We hit a problem</h1>
          <p style={{ color: "#526779", lineHeight: 1.6 }}>
            Something went wrong on our side. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, padding: "12px 20px", border: 0, borderRadius: 8, background: "#e87924", color: "#092b49", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
          >
            Try again
          </button>
          {error.digest && <p style={{ marginTop: 24, fontSize: 12, color: "#526779" }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
