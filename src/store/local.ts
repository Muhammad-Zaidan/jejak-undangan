import { promises as fs, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { customAlphabet, nanoid } from "nanoid";
import { isValidSlug } from "@/lib/slug";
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

interface Db {
  invitations: Invitation[];
  guests: Guest[];
  rsvps: Rsvp[];
  wishes: Wish[];
  views: Record<string, number>;
}

const empty = (): Db => ({ invitations: [], guests: [], rsvps: [], wishes: [], views: {} });
export const guestCode = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 6);
const now = () => new Date().toISOString();

/** File-backed store for local development, demos and small self-hosted setups. */
export class LocalStore implements Store {
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private readonly file: string) {}

  private async read(): Promise<Db> {
    if (!existsSync(this.file)) return empty();
    return { ...empty(), ...(JSON.parse(await fs.readFile(this.file, "utf8")) as Db) };
  }

  private async write(db: Db) {
    mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 1));
    await fs.rename(tmp, this.file);
  }

  /** Serialises read-modify-write cycles so concurrent requests don't lose updates. */
  private mutate<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const db = await this.read();
      const result = await fn(db);
      await this.write(db);
      return result;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  private mustInvitation(db: Db, id: string): Invitation {
    const inv = db.invitations.find((i) => i.id === id);
    if (!inv) throw new Error("Undangan tidak ditemukan.");
    return inv;
  }

  private checkSlug(db: Db, slug: string, selfId?: string) {
    if (!isValidSlug(slug)) throw new InvalidSlugError();
    if (db.invitations.some((i) => i.slug === slug && i.id !== selfId)) throw new SlugTakenError(slug);
  }

  async listInvitations(ownerId: string) {
    const db = await this.read();
    return db.invitations
      .filter((i) => i.ownerId === ownerId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  async getInvitation(id: string) {
    return (await this.read()).invitations.find((i) => i.id === id) ?? null;
  }
  async getBySlug(slug: string) {
    return (await this.read()).invitations.find((i) => i.slug === slug) ?? null;
  }
  createInvitation(input: CreateInvitationInput) {
    return this.mutate((db) => {
      this.checkSlug(db, input.slug);
      const inv: Invitation = {
        id: nanoid(12),
        ownerId: input.ownerId,
        slug: input.slug,
        title: input.title,
        eventType: "wedding",
        templateId: input.templateId,
        doc: input.doc,
        published: false,
        createdAt: now(),
        updatedAt: now(),
      };
      db.invitations.push(inv);
      return inv;
    });
  }
  saveDocument(id: string, doc: InvitationDoc) {
    return this.mutate((db) => {
      const inv = this.mustInvitation(db, id);
      inv.doc = doc;
      if (doc.root.props?.title) inv.title = doc.root.props.title;
      inv.updatedAt = now();
      return inv;
    });
  }
  setPublished(id: string, published: boolean) {
    return this.mutate((db) => {
      const inv = this.mustInvitation(db, id);
      inv.published = published;
      inv.updatedAt = now();
      return inv;
    });
  }
  renameSlug(id: string, slug: string) {
    return this.mutate((db) => {
      this.checkSlug(db, slug, id);
      const inv = this.mustInvitation(db, id);
      inv.slug = slug;
      inv.updatedAt = now();
      return inv;
    });
  }
  deleteInvitation(id: string) {
    return this.mutate((db) => {
      db.invitations = db.invitations.filter((i) => i.id !== id);
      db.guests = db.guests.filter((g) => g.invitationId !== id);
      db.rsvps = db.rsvps.filter((r) => r.invitationId !== id);
      db.wishes = db.wishes.filter((w) => w.invitationId !== id);
      delete db.views[id];
    });
  }
  recordView(id: string) {
    return this.mutate((db) => {
      db.views[id] = (db.views[id] ?? 0) + 1;
    });
  }

  async listGuests(invitationId: string) {
    return (await this.read()).guests.filter((g) => g.invitationId === invitationId);
  }
  addGuests(invitationId: string, guests: GuestInput[]) {
    return this.mutate((db) => {
      const used = new Set(db.guests.filter((g) => g.invitationId === invitationId).map((g) => g.code));
      const added = guests.map((input) => {
        let code = guestCode();
        while (used.has(code)) code = guestCode();
        used.add(code);
        const g: Guest = {
          id: nanoid(12),
          invitationId,
          name: input.name.trim(),
          phone: input.phone ?? null,
          group: input.group ?? null,
          code,
          qrToken: nanoid(16),
          openedAt: null,
          openCount: 0,
          checkedInAt: null,
          createdAt: now(),
        };
        db.guests.push(g);
        return g;
      });
      return added;
    });
  }
  removeGuest(guestId: string) {
    return this.mutate((db) => {
      db.guests = db.guests.filter((g) => g.id !== guestId);
    });
  }
  async getGuestByCode(invitationId: string, code: string) {
    return (await this.read()).guests.find((g) => g.invitationId === invitationId && g.code === code) ?? null;
  }
  markOpened(guestId: string) {
    return this.mutate((db) => {
      const g = db.guests.find((x) => x.id === guestId);
      if (!g) return;
      g.openCount += 1;
      g.openedAt ??= now();
    });
  }
  checkIn(invitationId: string, qrToken: string) {
    return this.mutate((db) => {
      const guest = db.guests.find((g) => g.invitationId === invitationId && g.qrToken === qrToken);
      if (!guest) return null;
      const alreadyCheckedIn = guest.checkedInAt !== null;
      guest.checkedInAt ??= now();
      return { guest: { ...guest }, alreadyCheckedIn };
    });
  }

  createRsvp(invitationId: string, input: RsvpInput) {
    return this.mutate((db) => {
      const guest = input.guestCode
        ? db.guests.find((g) => g.invitationId === invitationId && g.code === input.guestCode)
        : undefined;
      const rsvp: Rsvp = {
        id: nanoid(12),
        invitationId,
        guestId: guest?.id ?? null,
        name: input.name.trim(),
        attendance: input.attendance,
        pax: input.attendance === "tidak" ? 0 : input.pax,
        message: input.message?.trim() || null,
        createdAt: now(),
      };
      db.rsvps.push(rsvp);
      return rsvp;
    });
  }
  async listRsvps(invitationId: string) {
    return (await this.read()).rsvps
      .filter((r) => r.invitationId === invitationId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  createWish(invitationId: string, input: WishInput) {
    return this.mutate((db) => {
      const wish: Wish = {
        id: nanoid(12),
        invitationId,
        name: input.name.trim(),
        message: input.message.trim(),
        hidden: false,
        createdAt: now(),
      };
      db.wishes.push(wish);
      return wish;
    });
  }
  async listWishes(invitationId: string, opts?: { includeHidden?: boolean }) {
    return (await this.read()).wishes
      .filter((w) => w.invitationId === invitationId && (opts?.includeHidden || !w.hidden))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  setWishHidden(wishId: string, hidden: boolean) {
    return this.mutate((db) => {
      const w = db.wishes.find((x) => x.id === wishId);
      if (w) w.hidden = hidden;
    });
  }

  async stats(invitationId: string): Promise<InvitationStats> {
    const db = await this.read();
    const guests = db.guests.filter((g) => g.invitationId === invitationId);
    const rsvps = db.rsvps.filter((r) => r.invitationId === invitationId);
    return {
      guests: guests.length,
      opened: guests.filter((g) => g.openedAt).length,
      checkedIn: guests.filter((g) => g.checkedInAt).length,
      rsvpHadir: rsvps.filter((r) => r.attendance === "hadir").length,
      rsvpTidak: rsvps.filter((r) => r.attendance === "tidak").length,
      rsvpRagu: rsvps.filter((r) => r.attendance === "ragu").length,
      pax: rsvps.filter((r) => r.attendance === "hadir").reduce((n, r) => n + r.pax, 0),
      wishes: db.wishes.filter((w) => w.invitationId === invitationId && !w.hidden).length,
      views: db.views[invitationId] ?? 0,
    };
  }
}
