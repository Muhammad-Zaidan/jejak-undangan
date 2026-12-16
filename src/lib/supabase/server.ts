import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

import { appMode, supabaseKeys } from "@/lib/mode";

export const supabaseEnabled = () => appMode() === "cloud";

function keys() {
  const k = supabaseKeys();
  if (!k.url || !k.anon || !k.service) throw new Error("Kunci Supabase belum lengkap. Lihat README, bagian Vercel.");
  return k;
}

/** Client acting as the signed-in visitor (RLS applies). */
export async function supabaseServer() {
  const jar = await cookies();
  return createServerClient(keys().url, keys().anon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const c of list) jar.set(c.name, c.value, c.options);
        } catch {
          // called from a Server Component: proxy.ts refreshes the session instead
        }
      },
    },
  });
}

/** Service-role client for server-only work (guest-facing writes, storage signing). Never sent to the browser. */
export function supabaseAdmin() {
  return createClient(keys().url, keys().service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
