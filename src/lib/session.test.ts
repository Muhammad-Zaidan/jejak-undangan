import { describe, expect, it } from "vitest";
import { samePassword, signSession, verifySession } from "./session";

describe("local session cookie", () => {
  it("accepts its own signature and rejects tampering, other secrets and old cookies", () => {
    const v = signSession("rahasia", 1000);
    expect(verifySession("rahasia", v, 10_000, 2000)).toBe(true);
    expect(verifySession("lain", v, 10_000, 2000)).toBe(false);
    expect(verifySession("rahasia", v.replace("local.1000", "local.1999"), 10_000, 2000)).toBe(false);
    expect(verifySession("rahasia", v, 10_000, 20_000)).toBe(false);
    expect(verifySession("rahasia", undefined)).toBe(false);
    expect(verifySession("rahasia", "garbage")).toBe(false);
  });
  it("compares passwords without leaking length errors", () => {
    expect(samePassword("abc", "abc")).toBe(true);
    expect(samePassword("abc", "abcd")).toBe(false);
  });
});
