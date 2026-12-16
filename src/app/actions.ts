"use server";

import { cookies } from "next/headers";
import { siteOrigin } from "@/lib/origin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStore } from "@/store";
import { getCurrentUser, LOCAL_COOKIE, localPassword } from "@/lib/auth";
import * as owner from "@/lib/owner";
import * as manage from "@/lib/manage";
import { samePassword, signSession } from "@/lib/session";
import { supabaseEnabled, supabaseServer } from "@/lib/supabase/server";

type Result<T = object> = owner.Result<T>;
const SIGNED_OUT = { ok: false as const, error: "Sesi berakhir. Masuk lagi untuk menyimpan." };

const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/dasbor";
};

// ---------- sign in ----------

export interface SignInState {
  error?: string;
  sent?: string;
}

export async function signInLocal(_: SignInState, form: FormData): Promise<SignInState> {
  const pw = localPassword();
  const given = String(form.get("password") ?? "");
  if (pw && !samePassword(given, pw)) return { error: "Kata sandi tidak cocok." };
  if (pw) {
    (await cookies()).set(LOCAL_COOKIE, signSession(pw), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 86400,
    });
  }
  redirect(safeNext(form.get("lanjut")));
}


export async function signInEmail(_: SignInState, form: FormData): Promise<SignInState> {
  if (!supabaseEnabled()) return { error: "Masuk lewat email butuh Supabase." };
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Tulis alamat email yang lengkap." };
  const next = safeNext(form.get("lanjut"));
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${await siteOrigin()}/auth/callback?lanjut=${encodeURIComponent(next)}` },
  });
  if (error) return { error: "Tautan belum terkirim. Coba lagi sebentar." };
  return { sent: email };
}

export async function signInGoogle(form: FormData) {
  if (!supabaseEnabled()) return;
  const next = safeNext(form.get("lanjut"));
  const sb = await supabaseServer();
  const { data } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await siteOrigin()}/auth/callback?lanjut=${encodeURIComponent(next)}` },
  });
  if (data.url) redirect(data.url);
}

// ---------- invitations ----------

export async function createInvitation(form: FormData): Promise<Result<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await owner.createFromTemplate(await getStore(), user, {
    templateId: String(form.get("templateId") ?? ""),
    title: String(form.get("title") ?? ""),
    slug: String(form.get("slug") ?? ""),
  });
  if (r.ok) revalidatePath("/dasbor");
  return r;
}

export async function saveInvitation(id: string, doc: unknown): Promise<Result<{ updatedAt: string }>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const store = await getStore();
  const r = await owner.saveDoc(store, user, id, doc);
  if (r.ok) {
    const inv = await store.getInvitation(id);
    if (inv) revalidatePath(`/${inv.slug}`);
  }
  return r;
}

export async function setPublished(id: string, published: boolean): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const store = await getStore();
  const r = await owner.publish(store, user, id, published);
  if (r.ok) {
    const inv = await store.getInvitation(id);
    if (inv) revalidatePath(`/${inv.slug}`);
    revalidatePath("/dasbor");
  }
  return r;
}

export async function renameInvitation(id: string, slug: string): Promise<Result<{ slug: string }>> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await owner.rename(await getStore(), user, id, slug);
  if (r.ok) revalidatePath("/dasbor");
  return r;
}

export async function deleteInvitation(id: string): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await owner.remove(await getStore(), user, id);
  if (r.ok) revalidatePath("/dasbor");
  return r;
}

// ---------- guests, wishes, check-in ----------

export async function importGuestsAction(id: string, text: string) {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await manage.importGuests(await getStore(), user, id, text);
  if (r.ok) revalidatePath(`/edit/${id}/tamu`);
  return r;
}

export async function addGuestAction(id: string, input: { name: string; phone?: string; group?: string }) {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await manage.addGuest(await getStore(), user, id, input);
  if (r.ok) revalidatePath(`/edit/${id}/tamu`);
  return r.ok ? { ok: true as const } : r;
}

export async function deleteGuestAction(id: string, guestId: string) {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await manage.deleteGuest(await getStore(), user, id, guestId);
  if (r.ok) revalidatePath(`/edit/${id}/tamu`);
  return r;
}

export async function hideWishAction(id: string, wishId: string, hidden: boolean) {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  const r = await manage.hideWish(await getStore(), user, id, wishId, hidden);
  if (r.ok) revalidatePath(`/edit/${id}/respon`);
  return r;
}

export async function checkInAction(id: string, token: string) {
  const user = await getCurrentUser();
  if (!user) return SIGNED_OUT;
  return manage.checkInGuest(await getStore(), user, id, token);
}
