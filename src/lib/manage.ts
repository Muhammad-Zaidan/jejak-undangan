import type { Guest, Rsvp, Store } from "@/store/types";
import { parseGuestCsv } from "./csv";
import { normalizePhone } from "./phone";
import { ownedInvitation, type Actor, type Result } from "./owner";

const NOT_YOURS = "Undangan ini tidak ditemukan di akunmu.";
export const MAX_IMPORT = 2000;

export const guestLink = (site: string, slug: string, code: string) => `${site.replace(/\/+$/, "")}/${slug}?to=${code}`;

export async function importGuests(store: Store, user: Actor, id: string, text: string): Promise<Result<{ added: number }>> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  const rows = parseGuestCsv(text).map((g) => ({ ...g, name: g.name.slice(0, 120), group: g.group?.slice(0, 60) ?? null }));
  if (rows.length === 0) return { ok: false, error: "Tidak ada nama yang terbaca. Satu tamu per baris, nama di kolom pertama." };
  if (rows.length > MAX_IMPORT) return { ok: false, error: `Maksimal ${MAX_IMPORT} tamu sekali impor. Pecah berkasnya jadi beberapa bagian.` };
  const added = await store.addGuests(id, rows);
  return { ok: true, added: added.length };
}

export async function addGuest(
  store: Store,
  user: Actor,
  id: string,
  input: { name: string; phone?: string | null; group?: string | null },
): Promise<Result<{ guest: Guest }>> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  const name = input.name.trim().slice(0, 120);
  if (!name) return { ok: false, error: "Tulis nama tamu." };
  const [guest] = await store.addGuests(id, [
    { name, phone: normalizePhone(input.phone ?? ""), group: input.group?.trim().slice(0, 60) || null },
  ]);
  return { ok: true, guest };
}

export async function deleteGuest(store: Store, user: Actor, id: string, guestId: string): Promise<Result> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  if (!(await store.listGuests(id)).some((g) => g.id === guestId)) return { ok: false, error: "Tamu ini tidak ada di undangan ini." };
  await store.removeGuest(guestId);
  return { ok: true };
}

export async function hideWish(store: Store, user: Actor, id: string, wishId: string, hidden: boolean): Promise<Result> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  if (!(await store.listWishes(id, { includeHidden: true })).some((w) => w.id === wishId))
    return { ok: false, error: "Ucapan ini tidak ditemukan." };
  await store.setWishHidden(wishId, hidden);
  return { ok: true };
}

export async function checkInGuest(
  store: Store,
  user: Actor,
  id: string,
  token: string,
): Promise<Result<{ name: string; group: string | null; already: boolean; at: string }>> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  const clean = token.trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(clean)) return { ok: false, error: "Kode QR ini bukan tiket undangan ini." };
  const r = await store.checkIn(id, clean);
  if (!r) return { ok: false, error: "Kode QR ini bukan tiket undangan ini." };
  return { ok: true, name: r.guest.name, group: r.guest.group, already: r.alreadyCheckedIn, at: r.guest.checkedInAt ?? new Date().toISOString() };
}

/** One CSV cell: quoted when needed, and a leading = + - @ defused so spreadsheets don't run it. */
export function csvCell(v: string | number | null | undefined): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const toCsv = (rows: (string | number | null | undefined)[][]) => "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

const ATTEND: Record<Rsvp["attendance"], string> = { hadir: "Hadir", tidak: "Tidak hadir", ragu: "Masih ragu" };

export function responsesCsv(rsvps: Rsvp[], guests: Guest[]): string {
  const byId = new Map(guests.map((g) => [g.id, g]));
  return toCsv([
    ["Nama", "Kehadiran", "Jumlah", "Pesan", "Tamu undangan", "Kelompok", "Waktu"],
    ...rsvps.map((r) => {
      const g = r.guestId ? byId.get(r.guestId) : undefined;
      return [r.name, ATTEND[r.attendance], r.pax, r.message, g?.name, g?.group, r.createdAt];
    }),
  ]);
}

export function guestsCsv(guests: Guest[], link: (g: Guest) => string): string {
  return toCsv([
    ["Nama", "Nomor WhatsApp", "Kelompok", "Tautan", "Dibuka", "Check-in"],
    ...guests.map((g) => [g.name, g.phone, g.group, link(g), g.openCount, g.checkedInAt]),
  ]);
}
