import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Jejak Undangan: undangan pernikahan yang kamu susun sendiri";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), "src/app/og-logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#16201b", color: "#fafbf9" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={420} height={120} alt="" />
          <div style={{ fontSize: 54, fontWeight: 500, opacity: 0.75, marginBottom: 4 }}>Undangan</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1040 }}>{"Undangan pernikahan yang kamu susun sendiri, blok demi\u00a0blok."}</div>
          <div style={{ fontSize: 28, opacity: 0.6 }}>Gratis dan open source</div>
        </div>
      </div>
    ),
    size,
  );
}
