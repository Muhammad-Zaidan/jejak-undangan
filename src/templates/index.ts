import type { InvitationDoc } from "@/store/types";
import { themePresets } from "@/theme/presets";
import type { Theme } from "@/theme/types";
import { klasikCatAir } from "./klasik-cat-air";
import { rustic } from "./rustic";
import { modern } from "./modern";

export interface Template {
  id: string;
  name: string;
  /** One line about the mood, shown under the name. */
  mood: string;
  theme: Theme;
  doc: InvitationDoc;
}

export const templates: Template[] = [
  { id: "klasik-cat-air", name: "Cat air", mood: "Amplop bersegel, daun tipis, huruf Garamond", theme: themePresets["cat-air"] as Theme, doc: klasikCatAir },
  { id: "rustic", name: "Rustic", mood: "Sampul buku, gandum, pesta kebun sore hari", theme: themePresets.rustic as Theme, doc: rustic },
  { id: "modern", name: "Modern", mood: "Tirai terbuka, Bodoni tegas, rata kiri", theme: themePresets.modern as Theme, doc: modern },
];

export const getTemplate = (id: string) => templates.find((t) => t.id === id) ?? null;

/** Fresh copy so edits never touch the template constant. */
export const docFromTemplate = (id: string): InvitationDoc | null => {
  const t = getTemplate(id);
  return t ? structuredClone(t.doc) : null;
};
