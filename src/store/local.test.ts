import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "./local";
import { SlugTakenError, InvalidSlugError, type InvitationDoc } from "./types";
import { themePresets } from "@/theme/presets";

const doc: InvitationDoc = { content: [], root: { props: { theme: themePresets["cat-air"] } } };

let store: LocalStore;
beforeEach(() => {
  store = new LocalStore(path.join(mkdtempSync(path.join(tmpdir(), "ju-")), "db.json"));
});

async function make(slug = "fawaz-bella") {
  return store.createInvitation({ ownerId: "u1", title: "Fawaz & Bella", slug, templateId: "cat-air", doc });
}

describe("invitations", () => {
  it("creates, lists by owner and finds by slug", async () => {
    const inv = await make();
    expect(inv.published).toBe(false);
    expect((await store.listInvitations("u1")).map((i) => i.id)).toEqual([inv.id]);
    expect(await store.listInvitations("u2")).toEqual([]);
    expect((await store.getBySlug("fawaz-bella"))?.id).toBe(inv.id);
  });

  it("rejects a duplicate slug on create and rename", async () => {
    await make("fawaz-bella");
    await expect(make("fawaz-bella")).rejects.toBeInstanceOf(SlugTakenError);
    const other = await make("lain-lagi");
    await expect(store.renameSlug(other.id, "fawaz-bella")).rejects.toBeInstanceOf(SlugTakenError);
  });

  it("rejects an invalid slug", async () => {
    await expect(make("Bad Slug")).rejects.toBeInstanceOf(InvalidSlugError);
  });

  it("persists across instances", async () => {
    const inv = await make();
    const again = new LocalStore((store as unknown as { file: string }).file);
    expect((await again.getInvitation(inv.id))?.title).toBe("Fawaz & Bella");
  });
});

describe("guests", () => {
  it("adds guests with unique codes and finds them by code", async () => {
    const inv = await make();
    const [a, b] = await store.addGuests(inv.id, [{ name: "Budi", phone: "6281211112222" }, { name: "Siti" }]);
    expect(a.code).not.toBe(b.code);
    expect(a.code).toMatch(/^[a-z0-9]{5,}$/);
    expect((await store.getGuestByCode(inv.id, a.code))?.name).toBe("Budi");
  });

  it("returns null for an unknown guest code", async () => {
    const inv = await make();
    expect(await store.getGuestByCode(inv.id, "nope")).toBeNull();
  });

  it("checks in once and keeps the first time", async () => {
    const inv = await make();
    const [g] = await store.addGuests(inv.id, [{ name: "Budi" }]);
    const first = await store.checkIn(inv.id, g.qrToken);
    expect(first?.alreadyCheckedIn).toBe(false);
    const second = await store.checkIn(inv.id, g.qrToken);
    expect(second?.alreadyCheckedIn).toBe(true);
    expect(second?.guest.checkedInAt).toBe(first?.guest.checkedInAt);
    expect(await store.checkIn(inv.id, "wrong")).toBeNull();
  });
});

describe("responses", () => {
  it("links an RSVP to the guest code and counts stats", async () => {
    const inv = await make();
    const [g] = await store.addGuests(inv.id, [{ name: "Budi" }]);
    await store.markOpened(g.id);
    await store.createRsvp(inv.id, { guestCode: g.code, name: "Budi", attendance: "hadir", pax: 2 });
    await store.createRsvp(inv.id, { name: "Anon", attendance: "tidak", pax: 1 });
    const rsvps = await store.listRsvps(inv.id);
    expect(rsvps.find((r) => r.name === "Budi")?.guestId).toBe(g.id);
    const s = await store.stats(inv.id);
    expect(s).toMatchObject({ guests: 1, opened: 1, rsvpHadir: 1, rsvpTidak: 1, pax: 2 });
  });

  it("hides wishes from the public list", async () => {
    const inv = await make();
    const w = await store.createWish(inv.id, { name: "Siti", message: "Samawa!" });
    await store.setWishHidden(w.id, true);
    expect(await store.listWishes(inv.id)).toEqual([]);
    expect(await store.listWishes(inv.id, { includeHidden: true })).toHaveLength(1);
  });
});
