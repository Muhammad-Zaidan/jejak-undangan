import { describe, expect, it } from "vitest";
import { safeNext } from "./next-path";

describe("safeNext", () => {
  it("keeps a same-site path", () => {
    expect(safeNext("/edit/abc?x=1")).toBe("/edit/abc?x=1");
  });
  it("falls back for missing or foreign values", () => {
    for (const v of [null, undefined, "", "https://evil.example", "//evil.example", "dasbor"]) expect(safeNext(v)).toBe("/dasbor");
  });
  it("refuses backslash and control-character tricks that browsers read as another host", () => {
    for (const v of ["/\\evil.example", "/\\/evil.example", "/\t/evil.example", "/%5Cevil.example"]) {
      const out = safeNext(v);
      expect(new URL(out, "https://undangan.test").host).toBe("undangan.test");
    }
  });
});
