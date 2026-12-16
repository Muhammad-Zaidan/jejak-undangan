import { themePresets, type ThemePresetId } from "@/theme/presets";
import type { Theme } from "@/theme/types";
import type { InvitationDoc } from "@/store/types";

type Props = Record<string, unknown>;
export type BlockSpec = [type: string, props?: Props];

/**
 * Templates are plain data (no client imports) so the server can create an
 * invitation from one. Props listed here override each block's defaults; the
 * renderer and editor fill the rest with `normalizeDoc`.
 */
export function buildDoc(opts: { preset: ThemePresetId; title: string; names: string; blocks: BlockSpec[]; root?: Props }): InvitationDoc {
  const counts: Record<string, number> = {};
  const content = opts.blocks.map(([type, props = {}]) => {
    counts[type] = (counts[type] ?? 0) + 1;
    const id = type === "Watermark" ? "watermark" : `${type.toLowerCase()}-${counts[type]}`;
    return { type, props: { ...props, id } };
  });
  return {
    root: {
      props: {
        title: opts.title,
        lang: "id",
        presetTema: opts.preset,
        theme: structuredClone(themePresets[opts.preset]) as Theme,
        tataDesktop: "terbelah",
        fotoDesktop: "",
        namaDesktop: opts.names,
        ...(opts.root ?? {}),
      },
    },
    content,
    zones: {},
  } as unknown as InvitationDoc;
}

export const gaya = (o: Props) => ({ gaya: { latar: "bg", gambarLatar: "", gelap: 45, jarak: "normal", rata: "tengah", ...o } });
