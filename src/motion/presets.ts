import type { RevealPreset } from "@/theme/types";

type Pose = Record<string, string | number>;

export const revealPoses: Record<RevealPreset, { hidden: Pose; shown: Pose }> = {
  none: { hidden: {}, shown: {} },
  fade: { hidden: { opacity: 0 }, shown: { opacity: 1 } },
  "fade-up": { hidden: { opacity: 0, y: 28 }, shown: { opacity: 1, y: 0 } },
  zoom: { hidden: { opacity: 0, scale: 0.94 }, shown: { opacity: 1, scale: 1 } },
  "slide-left": { hidden: { opacity: 0, x: 40 }, shown: { opacity: 1, x: 0 } },
  "slide-right": { hidden: { opacity: 0, x: -40 }, shown: { opacity: 1, x: 0 } },
  blur: { hidden: { opacity: 0, filter: "blur(10px)" }, shown: { opacity: 1, filter: "blur(0px)" } },
  "mask-up": {
    hidden: { opacity: 0, y: 18, clipPath: "inset(0 0 100% 0)" },
    shown: { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" },
  },
};

export const revealOptions: { value: RevealPreset; label: string }[] = [
  { value: "fade-up", label: "Muncul naik" },
  { value: "fade", label: "Memudar" },
  { value: "zoom", label: "Membesar" },
  { value: "slide-left", label: "Geser dari kanan" },
  { value: "slide-right", label: "Geser dari kiri" },
  { value: "blur", label: "Dari buram" },
  { value: "mask-up", label: "Tirai naik" },
  { value: "none", label: "Tanpa animasi" },
];

/** Soft, slightly overshoot-free curve used across the product. */
export const EASE = [0.22, 1, 0.36, 1] as const;
