/**
 * How this install runs, decided from env alone so a fresh deploy works with nothing set:
 * - cloud: Supabase keys present. Real accounts (email link, Google), data in Postgres.
 * - browser: no keys. Each browser gets its own private account in a cookie; no sign-in screen.
 * - password: LOCAL_PASSWORD set. One owner behind a password, for a self-hosted single user.
 */
export type AppMode = "cloud" | "browser" | "password";
type Env = Record<string, string | undefined>;

export function supabaseKeys(env: Env = process.env) {
  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "",
    anon: env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || "",
    service: env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "",
  };
}

export function appMode(env: Env = process.env): AppMode {
  const k = supabaseKeys(env);
  if (env.DATA_DRIVER !== "local" && k.url && k.anon && k.service) return "cloud";
  return env.LOCAL_PASSWORD ? "password" : "browser";
}

/** The single owner behind LOCAL_PASSWORD. */
export const LOCAL_USER_ID = "local-owner";

export const BROWSER_COOKIE = "ju_browser";
const BROWSER_ID = /^b_[A-Za-z0-9_-]{22}$/;

export const isBrowserId = (v: string | undefined | null): v is string => typeof v === "string" && BROWSER_ID.test(v);

/** 132 random bits; the id is the only key to that browser's invitations, so it must be unguessable. */
export function newBrowserId(): string {
  const bytes = new Uint8Array(17);
  crypto.getRandomValues(bytes);
  const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `b_${b64.slice(0, 22)}`;
}
