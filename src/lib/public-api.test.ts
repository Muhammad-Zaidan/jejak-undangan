import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "@/store/local";
import type { InvitationDoc } from "@/store/types";
import { themePresets } from "@/theme/presets";
import { listWishes, postRsvp, postWish, RateLimiter } from "./public-api";

const doc = { content: [], root: { props: { theme: themePresets["cat-air"] } } } as unknown as InvitationDoc;
let store: LocalStore;
let invId: string;

beforeEach(async () => {
  store = new LocalStore(path.join(mkdtempSync(path.join(tmpdir(), "ju-api-")), "db.json"));
  const inv = await store.createInvitation({ ownerId: "u1", title: "t", slug: "uji-api", templateId: "x", doc });
  invId = inv.id;
  await store.setPublished(invId, true);
});

describe("postRsvp", () => {
  it("saves a valid reply and links it to the guest code", async () => {
    const [g] = await store.addGuests(invId, [{ name: "Pak Joko", phone: "6281200000000", group: null }]);
    const r = await postRsvp(store, { invitationId: invId, guestCode: g.code, name: "Pak Joko", attendance: "hadir", pax: 2, message: "Insya Allah" });
    expect(r.status).toBe(201);
    const [saved] = await store.listRsvps(invId);
    expect(saved).toMatchObject({ guestId: g.id, pax: 2, attendance: "hadir" });
  });

  it("rejects a reply to an unpublished invitation", async () => {
    await store.setPublished(invId, false);
    const r = await postRsvp(store, { invitationId: invId, name: "A", attendance: "hadir", pax: 1 });
    expect(r.status).toBe(404);
  });

  it("rejects bad input with 400", async () => {
    expect((await postRsvp(store, { invitationId: invId, name: "", attendance: "hadir", pax: 1 })).status).toBe(400);
    expect((await postRsvp(store, { invitationId: invId, name: "A", attendance: "mungkin", pax: 1 })).status).toBe(400);
    expect((await postRsvp(store, { invitationId: invId, name: "A", attendance: "hadir", pax: 99 })).status).toBe(400);
    expect((await postRsvp(store, null)).status).toBe(400);
  });

  it("ignores an unknown guest code instead of failing", async () => {
    const r = await postRsvp(store, { invitationId: invId, guestCode: "zzzzzz", name: "Tamu", attendance: "ragu", pax: 1 });
    expect(r.status).toBe(201);
    expect((await store.listRsvps(invId))[0].guestId).toBeNull();
  });
});

describe("wishes", () => {
  it("posts and lists public wishes without hidden ones or private fields", async () => {
    const r = await postWish(store, { invitationId: invId, name: "Rara", message: "Selamat!" });
    expect(r.status).toBe(201);
    const second = await postWish(store, { invitationId: invId, name: "X", message: "spam" });
    await store.setWishHidden((second.body as { wish: { id: string } }).wish.id, true);
    const list = await listWishes(store, invId);
    expect(list.status).toBe(200);
    const wishes = (list.body as { wishes: Record<string, unknown>[] }).wishes;
    expect(wishes).toHaveLength(1);
    expect(Object.keys(wishes[0]).sort()).toEqual(["createdAt", "id", "message", "name"]);
  });

  it("rejects an empty or overlong wish", async () => {
    expect((await postWish(store, { invitationId: invId, name: "A", message: " " })).status).toBe(400);
    expect((await postWish(store, { invitationId: invId, name: "A", message: "x".repeat(501) })).status).toBe(400);
  });

  it("returns 404 for a missing invitation", async () => {
    expect((await listWishes(store, "nope")).status).toBe(404);
  });
});

describe("RateLimiter", () => {
  it("allows up to the limit inside the window, then blocks", () => {
    const rl = new RateLimiter(3, 60_000);
    expect([1, 2, 3, 4].map(() => rl.hit("ip", 1000))).toEqual([true, true, true, false]);
    expect(rl.hit("ip", 1000 + 60_001)).toBe(true);
    expect(rl.hit("other", 1000)).toBe(true);
  });
});
