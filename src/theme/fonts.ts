import type { FontId } from "./types";

/** Labels shown in the editor; the CSS variable is set by next/font in src/app/fonts.ts. */
export const fontOptions: { id: FontId; label: string; kind: "serif" | "sans" | "script" }[] = [
  { id: "cormorant", label: "Cormorant Garamond", kind: "serif" },
  { id: "fraunces", label: "Fraunces", kind: "serif" },
  { id: "bodoni", label: "Bodoni Moda", kind: "serif" },
  { id: "italiana", label: "Italiana", kind: "serif" },
  { id: "lora", label: "Lora", kind: "serif" },
  { id: "karla", label: "Karla", kind: "sans" },
  { id: "manrope", label: "Manrope", kind: "sans" },
  { id: "dmsans", label: "DM Sans", kind: "sans" },
  { id: "pinyon", label: "Pinyon Script", kind: "script" },
  { id: "allura", label: "Allura", kind: "script" },
];

export const fontVar = (id: FontId) => `var(--font-${id})`;
