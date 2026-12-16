import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCAL_USER_ID } from "@/store/seed";
import { supabaseEnabled, supabaseServer } from "./supabase/server";
import { verifySession } from "./session";
import { localAccess } from "./local-access";

export interface User {
  id: string;
  email: string | null;
  name: string | null;
}

export const LOCAL_COOKIE = "ju_local";

/** Local driver: one owner. With LOCAL_PASSWORD set, a signed cookie is required. */
export const localPassword = () => process.env.LOCAL_PASSWORD || "";

export async function getCurrentUser(): Promise<User | null> {
  if (supabaseEnabled()) {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const meta = data.user.user_metadata as { full_name?: string; name?: string } | undefined;
    return { id: data.user.id, email: data.user.email ?? null, name: meta?.full_name ?? meta?.name ?? null };
  }
  const access = localAccess();
  if (access === "closed") return null;
  if (access === "password") {
    const jar = await cookies();
    if (!verifySession(localPassword(), jar.get(LOCAL_COOKIE)?.value)) return null;
  }
  return { id: LOCAL_USER_ID, email: null, name: "Pemilik" };
}

export async function requireUser(next = "/dasbor"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/masuk?lanjut=${encodeURIComponent(next)}`);
  return user;
}
