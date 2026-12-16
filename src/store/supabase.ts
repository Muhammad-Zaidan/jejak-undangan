import "server-only";
import { nanoid } from "nanoid";
import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import { isValidSlug } from "@/lib/slug";
import { supabaseAdmin } from "@/lib/supabase/server";
import { guestCode } from "./local";
import { tallyRsvps } from "./tally";
import {
  InvalidSlugError,
  SlugTakenError,
  type CreateInvitationInput,
  type Guest,
  type GuestInput,
  type Invitation,
  type InvitationDoc,
  type InvitationStats,
  type Rsvp,
  type RsvpInput,
  type Store,
  type Wish,
  type WishInput,
} from "./types";

/* Row shapes as Postgres returns them. */
interface InvitationRow {
  id: string;
  owner_id: string;
  slug: string;
  title: string;
  event_type: "wedding";
  template_id: string;
  doc: InvitationDoc;
  published: boolean;
  views: number;
  created_at: string;
  updated_at: string;
}
interface GuestRow {
  id: string;
  invitation_id: string;
  name: string;
  phone: string | null;
  group: string | null;
  code: string;
  qr_token: string;
  opened_at: string | null;
  open_count: number;
  checked_in_at: string | null;
  created_at: string;
}
interface RsvpRow {
  id: string;
  invitation_id: string;
  guest_id: string | null;
  name: string;
  attendance: Rsvp["attendance"];
  pax: number;
  message: string | null;
  created_at: string;
}
interface WishRow {
  id: string;
  invitation_id: string;
  name: string;
  message: string;
  hidden: boolean;
  created_at: string;
}

const toInvitation = (r: InvitationRow): Invitation => ({
  id: r.id,
  ownerId: r.owner_id,
  slug: r.slug,
  title: r.title,
  eventType: r.event_type,
  templateId: r.template_id,
  doc: r.doc,
  published: r.published,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
const toGuest = (r: GuestRow): Guest => ({
  id: r.id,
  invitationId: r.invitation_id,
  name: r.name,
  phone: r.phone,
  group: r.group,
  code: r.code,
  qrToken: r.qr_token,
  openedAt: r.opened_at,
  openCount: r.open_count,
  checkedInAt: r.checked_in_at,
  createdAt: r.created_at,
});
const toRsvp = (r: RsvpRow): Rsvp => ({
  id: r.id,
  invitationId: r.invitation_id,
  guestId: r.guest_id,
  name: r.name,
  attendance: r.attendance,
  pax: r.pax,
  message: r.message,
  createdAt: r.created_at,
});
const toWish = (r: WishRow): Wish => ({
  id: r.id,
  invitationId: r.invitation_id,
  name: r.name,
  message: r.message,
  hidden: r.hidden,
  createdAt: r.created_at,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (s: string) => UUID.test(s);

function fail(e: PostgrestError | null): asserts e is null {
  if (e) throw new Error(`Database: ${e.message}`);
}

/**
 * Store backed by Supabase Postgres, used when the Supabase keys are set (see lib/mode.ts).
 * Runs with the service role key on the server; callers check ownership first (see lib/owner.ts).
 */
export class SupabaseStore implements Store {
  constructor(private readonly db: SupabaseClient = supabaseAdmin()) {}

  async listInvitations(ownerId: string) {
    const { data, error } = await this.db.from("invitations").select("*").eq("owner_id", ownerId).order("updated_at", { ascending: false });
    fail(error);
    return (data as InvitationRow[]).map(toInvitation);
  }
  async getInvitation(id: string) {
    if (!isUuid(id)) return null;
    const { data, error } = await this.db.from("invitations").select("*").eq("id", id).maybeSingle();
    fail(error);
    return data ? toInvitation(data as InvitationRow) : null;
  }
  async getBySlug(slug: string) {
    const { data, error } = await this.db.from("invitations").select("*").eq("slug", slug).maybeSingle();
    fail(error);
    return data ? toInvitation(data as InvitationRow) : null;
  }
  async createInvitation(input: CreateInvitationInput) {
    if (!isValidSlug(input.slug)) throw new InvalidSlugError();
    const { data, error } = await this.db
      .from("invitations")
      .insert({ owner_id: input.ownerId, slug: input.slug, title: input.title, template_id: input.templateId, doc: input.doc })
      .select()
      .single();
    if (error?.code === "23505") throw new SlugTakenError(input.slug);
    fail(error);
    return toInvitation(data as InvitationRow);
  }
  async saveDocument(id: string, doc: InvitationDoc) {
    const title = doc.root.props?.title;
    const patch: Record<string, unknown> = { doc, updated_at: new Date().toISOString() };
    if (title) patch.title = title;
    const { data, error } = await this.db.from("invitations").update(patch).eq("id", id).select().single();
    fail(error);
    return toInvitation(data as InvitationRow);
  }
  async setPublished(id: string, published: boolean) {
    const { data, error } = await this.db
      .from("invitations")
      .update({ published, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    fail(error);
    return toInvitation(data as InvitationRow);
  }
  async renameSlug(id: string, slug: string) {
    if (!isValidSlug(slug)) throw new InvalidSlugError();
    const { data, error } = await this.db
      .from("invitations")
      .update({ slug, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error?.code === "23505") throw new SlugTakenError(slug);
    fail(error);
    return toInvitation(data as InvitationRow);
  }
  async deleteInvitation(id: string) {
    const { error } = await this.db.from("invitations").delete().eq("id", id);
    fail(error);
  }
  async recordView(id: string) {
    const { error } = await this.db.rpc("record_view", { p_invitation: id });
    fail(error);
  }

  async listGuests(invitationId: string) {
    const { data, error } = await this.db.from("guests").select("*").eq("invitation_id", invitationId).order("created_at").limit(10000);
    fail(error);
    return (data as GuestRow[]).map(toGuest);
  }
  async addGuests(invitationId: string, guests: GuestInput[]) {
    if (guests.length === 0) return [];
    const { data: existing, error: e1 } = await this.db.from("guests").select("code").eq("invitation_id", invitationId).limit(10000);
    fail(e1);
    const used = new Set((existing as { code: string }[]).map((g) => g.code));
    const rows = guests.map((g) => {
      let code = guestCode();
      while (used.has(code)) code = guestCode();
      used.add(code);
      return { invitation_id: invitationId, name: g.name.trim(), phone: g.phone ?? null, group: g.group ?? null, code, qr_token: nanoid(16) };
    });
    const out: Guest[] = [];
    for (let i = 0; i < rows.length; i += 500) {
      const { data, error } = await this.db.from("guests").insert(rows.slice(i, i + 500)).select();
      fail(error);
      out.push(...(data as GuestRow[]).map(toGuest));
    }
    return out;
  }
  async removeGuest(guestId: string) {
    const { error } = await this.db.from("guests").delete().eq("id", guestId);
    fail(error);
  }
  async getGuestByCode(invitationId: string, code: string) {
    const { data, error } = await this.db.from("guests").select("*").eq("invitation_id", invitationId).eq("code", code).maybeSingle();
    fail(error);
    return data ? toGuest(data as GuestRow) : null;
  }
  async markOpened(guestId: string) {
    const { error } = await this.db.rpc("mark_opened", { p_guest: guestId });
    fail(error);
  }
  async checkIn(invitationId: string, qrToken: string) {
    const { data, error } = await this.db.rpc("check_in", { p_invitation: invitationId, p_token: qrToken });
    fail(error);
    const row = (data as { guest: GuestRow; already: boolean }[] | null)?.[0];
    return row ? { guest: toGuest(row.guest), alreadyCheckedIn: row.already } : null;
  }

  async createRsvp(invitationId: string, input: RsvpInput) {
    const guest = input.guestCode ? await this.getGuestByCode(invitationId, input.guestCode) : null;
    const { data, error } = await this.db
      .from("rsvps")
      .insert({
        invitation_id: invitationId,
        guest_id: guest?.id ?? null,
        name: input.name.trim(),
        attendance: input.attendance,
        pax: input.attendance === "tidak" ? 0 : input.pax,
        message: input.message?.trim() || null,
      })
      .select()
      .single();
    fail(error);
    return toRsvp(data as RsvpRow);
  }
  async listRsvps(invitationId: string) {
    const { data, error } = await this.db.from("rsvps").select("*").eq("invitation_id", invitationId).order("created_at", { ascending: false }).limit(10000);
    fail(error);
    return (data as RsvpRow[]).map(toRsvp);
  }

  async createWish(invitationId: string, input: WishInput) {
    const { data, error } = await this.db
      .from("wishes")
      .insert({ invitation_id: invitationId, name: input.name.trim(), message: input.message.trim() })
      .select()
      .single();
    fail(error);
    return toWish(data as WishRow);
  }
  async listWishes(invitationId: string, opts?: { includeHidden?: boolean }) {
    let q = this.db.from("wishes").select("*").eq("invitation_id", invitationId);
    if (!opts?.includeHidden) q = q.eq("hidden", false);
    const { data, error } = await q.order("created_at", { ascending: false }).limit(2000);
    fail(error);
    return (data as WishRow[]).map(toWish);
  }
  async setWishHidden(wishId: string, hidden: boolean) {
    const { error } = await this.db.from("wishes").update({ hidden }).eq("id", wishId);
    fail(error);
  }

  async stats(invitationId: string): Promise<InvitationStats> {
    const [inv, guests, rsvps, wishes] = await Promise.all([
      this.db.from("invitations").select("views").eq("id", invitationId).maybeSingle(),
      this.db.from("guests").select("opened_at, checked_in_at").eq("invitation_id", invitationId).limit(10000),
      this.listRsvps(invitationId),
      this.db.from("wishes").select("id", { count: "exact", head: true }).eq("invitation_id", invitationId).eq("hidden", false),
    ]);
    fail(inv.error);
    fail(guests.error);
    fail(wishes.error);
    const g = (guests.data ?? []) as { opened_at: string | null; checked_in_at: string | null }[];
    return {
      guests: g.length,
      opened: g.filter((x) => x.opened_at).length,
      checkedIn: g.filter((x) => x.checked_in_at).length,
      ...tallyRsvps(rsvps),
      wishes: wishes.count ?? 0,
      views: (inv.data as { views: number } | null)?.views ?? 0,
    };
  }
}
