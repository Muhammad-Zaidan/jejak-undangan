export type LocalAccess = "open" | "password" | "closed";

/**
 * Who may use the dashboard with the local driver. On a laptop with no password it is open; on Vercel
 * (a public URL) it stays shut until LOCAL_PASSWORD is set, so a demo deploy never hands strangers the editor.
 */
export function localAccess(env: Record<string, string | undefined> = process.env): LocalAccess {
  if (env.LOCAL_PASSWORD) return "password";
  return env.VERCEL ? "closed" : "open";
}
