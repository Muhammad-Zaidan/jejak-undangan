/** Where to send someone after sign-in: only a path on this site, never another host. */
export function safeNext(v: unknown, fallback = "/dasbor"): string {
  const s = typeof v === "string" ? v : "";
  if (!s.startsWith("/") || s.startsWith("//")) return fallback;
  // Browsers read "\" as "/" and drop tabs and newlines, so "/\evil" would leave the site.
  if (/[\\\u0000-\u001f\u007f]/.test(s)) return fallback;
  return new URL(s, "https://x.invalid").host === "x.invalid" ? s : fallback;
}
