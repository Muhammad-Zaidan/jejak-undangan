import { describe, expect, it } from "vitest";
import { themeToCssVars } from "./css";
import { themePresets } from "./presets";

describe("themeToCssVars", () => {
  const theme = themePresets["cat-air"];
  const vars = themeToCssVars(theme);

  it("maps every palette key to --c-<key>", () => {
    for (const [key, value] of Object.entries(theme.palette)) {
      expect(vars[`--c-${key}`]).toBe(value);
    }
  });

  it("maps fonts to --f-<role> pointing at the next/font variable", () => {
    expect(vars["--f-display"]).toBe("var(--font-cormorant)");
    expect(vars["--f-body"]).toBe("var(--font-karla)");
    expect(vars["--f-script"]).toBe("var(--font-pinyon)");
  });

  it("emits radius in px", () => {
    expect(vars["--radius"]).toBe(`${theme.radius}px`);
  });
});
