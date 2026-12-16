import { z } from "zod";
import type { Store } from "@/store/types";
import { isSampleId } from "@/templates/samples";

export interface ApiResult {
  status: number;
  body: unknown;
}

const id = z.string().min(1).max(64);
const name = z.string().trim().min(1).max(80);

const rsvpSchema = z.object({
  invitationId: id,
  guestCode: z.string().max(16).nullish(),
  name,
  attendance: z.enum(["hadir", "tidak", "ragu"]),
  pax: z.number().int().min(0).max(10),
  message: z.string().max(500).nullish(),
});

const wishSchema = z.object({
  invitationId: id,
  guestCode: z.string().max(16).nullish(),
  name,
  message: z.string().trim().min(1).max(500),
});

const bad = (msg = "Isian belum lengkap atau tidak sesuai."): ApiResult => ({ status: 400, body: { error: msg } });
const missing: ApiResult = { status: 404, body: { error: "Undangan tidak ditemukan." } };

async function published(store: Store, invitationId: string) {
  const inv = await store.getInvitation(invitationId);
  return inv && inv.published ? inv : null;
}

export async function postRsvp(store: Store, input: unknown): Promise<ApiResult> {
  const p = rsvpSchema.safeParse(input);
  if (!p.success) return bad();
  // Samples are for trying the form: answer like the real thing, keep nothing.
  if (isSampleId(p.data.invitationId))
    return { status: 201, body: { rsvp: { id: "contoh", attendance: p.data.attendance, pax: p.data.attendance === "tidak" ? 0 : Math.max(1, p.data.pax) } } };
  if (!(await published(store, p.data.invitationId))) return missing;
  const rsvp = await store.createRsvp(p.data.invitationId, {
    guestCode: p.data.guestCode ?? null,
    name: p.data.name,
    attendance: p.data.attendance,
    pax: p.data.attendance === "tidak" ? 0 : Math.max(1, p.data.pax),
    message: p.data.message ?? null,
  });
  return { status: 201, body: { rsvp: { id: rsvp.id, attendance: rsvp.attendance, pax: rsvp.pax } } };
}

const publicWish = (w: { id: string; name: string; message: string; createdAt: string }) => ({
  id: w.id,
  name: w.name,
  message: w.message,
  createdAt: w.createdAt,
});

export async function postWish(store: Store, input: unknown): Promise<ApiResult> {
  const p = wishSchema.safeParse(input);
  if (!p.success) return bad();
  if (isSampleId(p.data.invitationId))
    return { status: 201, body: { wish: publicWish({ id: "contoh", name: p.data.name, message: p.data.message, createdAt: new Date().toISOString() }) } };
  if (!(await published(store, p.data.invitationId))) return missing;
  const wish = await store.createWish(p.data.invitationId, { name: p.data.name, message: p.data.message });
  return { status: 201, body: { wish: publicWish(wish) } };
}

export async function listWishes(store: Store, invitationId: string | null): Promise<ApiResult> {
  if (isSampleId(invitationId)) return { status: 200, body: { wishes: [] } };
  if (!invitationId || !(await published(store, invitationId))) return missing;
  const wishes = (await store.listWishes(invitationId)).slice(0, 200).map(publicWish);
  return { status: 200, body: { wishes } };
}

/** Small in-memory sliding window; enough to blunt a spam loop on one instance. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    private limit: number,
    private windowMs: number,
  ) {}
  hit(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > 5000) this.hits.clear();
    return true;
  }
}
