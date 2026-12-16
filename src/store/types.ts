import type { Data } from "@puckeditor/core";
import type { Theme } from "@/theme/types";

export type InvitationDoc = Data<Record<string, Record<string, unknown>>, { theme: Theme; title?: string }>;

export interface Invitation {
  id: string;
  ownerId: string;
  slug: string;
  title: string;
  eventType: "wedding";
  templateId: string;
  doc: InvitationDoc;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  id: string;
  invitationId: string;
  name: string;
  phone: string | null;
  group: string | null;
  code: string;
  qrToken: string;
  openedAt: string | null;
  openCount: number;
  checkedInAt: string | null;
  createdAt: string;
}

export interface GuestInput {
  name: string;
  phone?: string | null;
  group?: string | null;
}

export type Attendance = "hadir" | "tidak" | "ragu";

export interface Rsvp {
  id: string;
  invitationId: string;
  guestId: string | null;
  name: string;
  attendance: Attendance;
  pax: number;
  message: string | null;
  createdAt: string;
}

export interface RsvpInput {
  guestCode?: string | null;
  name: string;
  attendance: Attendance;
  pax: number;
  message?: string | null;
}

export interface Wish {
  id: string;
  invitationId: string;
  name: string;
  message: string;
  hidden: boolean;
  createdAt: string;
}

export interface WishInput {
  name: string;
  message: string;
}

export interface InvitationStats {
  guests: number;
  opened: number;
  checkedIn: number;
  rsvpHadir: number;
  rsvpTidak: number;
  rsvpRagu: number;
  pax: number;
  wishes: number;
  views: number;
}

export interface CreateInvitationInput {
  ownerId: string;
  title: string;
  slug: string;
  templateId: string;
  doc: InvitationDoc;
}

export interface Store {
  listInvitations(ownerId: string): Promise<Invitation[]>;
  getInvitation(id: string): Promise<Invitation | null>;
  getBySlug(slug: string): Promise<Invitation | null>;
  createInvitation(input: CreateInvitationInput): Promise<Invitation>;
  saveDocument(id: string, doc: InvitationDoc): Promise<Invitation>;
  setPublished(id: string, published: boolean): Promise<Invitation>;
  renameSlug(id: string, slug: string): Promise<Invitation>;
  deleteInvitation(id: string): Promise<void>;
  recordView(id: string): Promise<void>;

  listGuests(invitationId: string): Promise<Guest[]>;
  addGuests(invitationId: string, guests: GuestInput[]): Promise<Guest[]>;
  removeGuest(guestId: string): Promise<void>;
  getGuestByCode(invitationId: string, code: string): Promise<Guest | null>;
  markOpened(guestId: string): Promise<void>;
  checkIn(invitationId: string, qrToken: string): Promise<{ guest: Guest; alreadyCheckedIn: boolean } | null>;

  createRsvp(invitationId: string, input: RsvpInput): Promise<Rsvp>;
  listRsvps(invitationId: string): Promise<Rsvp[]>;

  createWish(invitationId: string, input: WishInput): Promise<Wish>;
  listWishes(invitationId: string, opts?: { includeHidden?: boolean }): Promise<Wish[]>;
  setWishHidden(wishId: string, hidden: boolean): Promise<void>;

  stats(invitationId: string): Promise<InvitationStats>;
}

export class SlugTakenError extends Error {
  constructor(slug: string) {
    super(`Alamat "${slug}" sudah dipakai undangan lain.`);
    this.name = "SlugTakenError";
  }
}

export class InvalidSlugError extends Error {
  constructor() {
    super("Alamat hanya boleh huruf kecil, angka, dan tanda hubung, 3 sampai 48 karakter.");
    this.name = "InvalidSlugError";
  }
}
