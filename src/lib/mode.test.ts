import { describe, expect, it } from "vitest";
import { appMode, supabaseKeys, BROWSER_COOKIE, isBrowserId, newBrowserId } from "./mode";

const cloud = { NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "svc" };

describe("appMode", () => {
  it("runs on Supabase as soon as its keys are present, no DATA_DRIVER needed", () => {
    expect(appMode(cloud)).toBe("cloud");
  });
  it("accepts the key names the Vercel Supabase integration writes", () => {
    expect(appMode({ NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pk", SUPABASE_SECRET_KEY: "sk" })).toBe("cloud");
    expect(supabaseKeys({ SUPABASE_URL: "https://y.supabase.co", SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s" })).toEqual({ url: "https://y.supabase.co", anon: "a", service: "s" });
  });
  it("stays local when a key is missing, or when DATA_DRIVER=local says so", () => {
    expect(appMode({ NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co" })).toBe("browser");
    expect(appMode({ ...cloud, DATA_DRIVER: "local" })).toBe("browser");
  });
  it("gives every browser its own account with no keys at all", () => {
    expect(appMode({})).toBe("browser");
    expect(appMode({ VERCEL: "1" })).toBe("browser");
  });
  it("uses one owner behind a password only when LOCAL_PASSWORD is set", () => {
    expect(appMode({ LOCAL_PASSWORD: "x" })).toBe("password");
  });
});

describe("browser ids", () => {
  it("are long random tokens that pass their own check", () => {
    const a = newBrowserId();
    const b = newBrowserId();
    expect(a).not.toBe(b);
    expect(isBrowserId(a)).toBe(true);
    expect(a.length).toBeGreaterThanOrEqual(24);
  });
  it("reject anything else, including the demo owner", () => {
    for (const v of [undefined, "", "local-owner", "b_short", "b_" + "x".repeat(22) + "/../", "../b_aaaaaaaaaaaaaaaaaaaaaa"]) expect(isBrowserId(v)).toBe(false);
  });
  it("live in a cookie with a fixed name", () => {
    expect(BROWSER_COOKIE).toBe("ju_browser");
  });
});
