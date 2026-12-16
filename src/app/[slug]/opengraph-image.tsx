import { ImageResponse } from "next/og";
import { themePresets } from "@/theme/presets";
import type { Theme } from "@/theme/types";
import { loadInvitation } from "./data";

export const alt = "Undangan pernikahan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await loadInvitation(slug);
  const root = (inv?.published ? inv.doc.root?.props : undefined) as { theme?: Theme; title?: string; namaDesktop?: string } | undefined;
  const theme = root?.theme ?? (themePresets["cat-air"] as Theme);
  const cover = inv?.published ? inv.doc.content.find((b: { type: string }) => b.type === "Cover" || b.type === "Hero") : undefined;
  const names = (cover?.props as { nama?: string } | undefined)?.nama || root?.namaDesktop || "Undangan Pernikahan";
  const kicker = (cover?.props as { pembuka?: string } | undefined)?.pembuka || "";
  const seal = ((inv?.published ? inv.doc.content.find((b: { type: string }) => b.type === "Cover")?.props : undefined) as { inisial?: string } | undefined)?.inisial || "";
  const p = theme.palette;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: p.bg, color: p.ink }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 1080,
            height: 510,
            border: `2px solid ${p.line}`,
            outline: `1px solid ${p.line}`,
            outlineOffset: 14,
            background: p.surface,
          }}
        >
          {kicker ? <div style={{ fontSize: 34, color: p.muted, marginBottom: 18 }}>{kicker}</div> : null}
          <div style={{ fontSize: 104, letterSpacing: -2, textAlign: "center", lineHeight: 1 }}>{names}</div>
          <div style={{ marginTop: 40, width: 84, height: 84, borderRadius: 84, background: p.accent, display: "flex", alignItems: "center", justifyContent: "center", color: p.accentInk, fontSize: 28 }}>
            {seal.replace(/[^A-Za-z&]/g, "").slice(0, 3)}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
