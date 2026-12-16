import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export const supabaseEnabled = () => process.env.DATA_DRIVER === "supabase";

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} belum diisi. Lihat .env.example.`);
  return v;
}

/** Client acting as the signed-in visitor (RLS applies). */
export async function supabaseServer() {
  const jar = await cookies();
  return createServerClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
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
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
