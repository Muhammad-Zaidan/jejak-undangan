import type { Theme } from "./types";

export const themePresets = {
  "cat-air": {
    palette: {
      bg: "#f7f3ec",
      surface: "#fffdf8",
      ink: "#2e2a24",
      muted: "#7d7468",
      accent: "#8a6f4e",
      accentInk: "#fffdf8",
      line: "#e3dacb",
    },
    fonts: { display: "cormorant", body: "karla", script: "pinyon" },
    ornament: "botanical",
    radius: 2,
    transition: "fade-up",
    grain: true,
  },
  rustic: {
    palette: {
      bg: "#efe6d8",
      surface: "#f8f1e4",
      ink: "#3b2a1e",
      muted: "#866d58",
      accent: "#6f4e37",
      accentInk: "#f8f1e4",
      line: "#d8c7ae",
    },
    fonts: { display: "fraunces", body: "lora", script: "allura" },
    ornament: "wheat",
    radius: 10,
    transition: "mask-up",
    grain: true,
  },
  modern: {
    palette: {
      bg: "#f4f4f1",
      surface: "#ffffff",
      ink: "#141414",
      muted: "#6b6b66",
      accent: "#1f3b2d",
      accentInk: "#f4f4f1",
      line: "#dcdcd6",
    },
    fonts: { display: "bodoni", body: "manrope", script: "italiana" },
    ornament: "deco",
    radius: 0,
    transition: "blur",
    grain: false,
  },
} satisfies Record<string, Theme>;

export type ThemePresetId = keyof typeof themePresets;
