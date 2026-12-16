export type RevealPreset =
  | "none"
  | "fade"
  | "fade-up"
  | "zoom"
  | "slide-left"
  | "slide-right"
  | "blur"
  | "mask-up";

export type FontId =
  | "cormorant"
  | "pinyon"
  | "karla"
  | "fraunces"
  | "allura"
  | "lora"
  | "bodoni"
  | "manrope"
  | "italiana"
  | "dmsans";

export type OrnamentId = "botanical" | "wheat" | "deco" | "none";

export interface Palette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  line: string;
}

export interface Theme {
  palette: Palette;
  fonts: { display: FontId; body: FontId; script: FontId };
  ornament: OrnamentId;
  radius: number;
  transition: RevealPreset;
  grain: boolean;
}
