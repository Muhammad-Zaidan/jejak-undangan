import "server-only";
import { headers } from "next/headers";

/** The public origin: NEXT_PUBLIC_SITE_URL when set, otherwise the host this request came in on. */
export async function siteOrigin() {
  const set = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (set) return set;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
