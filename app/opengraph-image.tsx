import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The picture shown when a link to the site is shared on WhatsApp, LinkedIn, Facebook, X and similar.
export const alt = "NRI360: career, money and property services for Indians in the US";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "app", "icon.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: "linear-gradient(135deg, #081A40 0%, #0B1F4D 55%, #0E4F86 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", background: "#ffffff", borderRadius: 24, padding: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={110} height={110} alt="" />
          </div>
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: 2 }}>NRI360</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.08 }}>Your life spans two countries.</div>
          <div style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.08, color: "#FF8A4C" }}>Your plan should too.</div>
          <div style={{ fontSize: 32, color: "#B7C6E0", marginTop: 10 }}>
            Career, money, property and immigration for Indians in the US
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#B7C6E0" }}>
          <div>nri360hub.com</div>
          <div>US ↔ India</div>
        </div>
      </div>
    ),
    size,
  );
}
