import { fontVar } from "./fonts";
import type { Theme } from "./types";

export function themeToCssVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(theme.palette)) vars[`--c-${key}`] = value;
  vars["--f-display"] = fontVar(theme.fonts.display);
  vars["--f-body"] = fontVar(theme.fonts.body);
  vars["--f-script"] = fontVar(theme.fonts.script);
  vars["--radius"] = `${theme.radius}px`;
  return vars;
}
