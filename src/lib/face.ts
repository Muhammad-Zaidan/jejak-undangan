import type { InvitationDoc } from "@/store/types";
import type { Palette } from "@/theme/types";
import { themePresets } from "@/theme/presets";

export interface Face {
  palette: Palette;
  initials: string;
  names: string;
  date: string | null;
}

type Block = { type: string; props: Record<string, unknown> };

/** What an invitation looks like at a glance: its own colours, seal initials, names and date. Pure, safe on the server. */
export function inviteFace(doc: InvitationDoc, fallbackTitle = ""): Face {
  const root = (doc.root?.props ?? {}) as { theme?: { palette?: Palette }; namaDesktop?: string; title?: string };
  const palette = root.theme?.palette ?? (themePresets["cat-air"].palette as Palette);
  const blocks = (doc.content ?? []) as Block[];
  const cover = blocks.find((b) => b.type === "Cover")?.props ?? {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const names = str(cover.nama) || str(root.namaDesktop) || str(root.title) || fallbackTitle;
  const initials =
    str(cover.inisial) ||
    names
      .split(/\s*(?:&|dan|\+)\s*/i)
      .map((n) => n.trim()[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const countdown = blocks.find((b) => b.type === "Countdown")?.props ?? {};
  const date = str(cover.tanggal) || str(countdown.waktu).slice(0, 10) || null;
  return { palette, initials: initials || "J", names, date };
}

/** "12 Juni 2027" from YYYY-MM-DD, or null if it isn't a date. */
export function longDate(iso: string | null, lang: "id" | "en" = "id"): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}
