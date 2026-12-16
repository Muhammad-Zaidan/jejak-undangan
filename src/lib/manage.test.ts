import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "@/store/local";
import { createFromTemplate } from "./owner";
import { addGuest, checkInGuest, deleteGuest, guestLink, hideWish, importGuests, responsesCsv, csvCell } from "./manage";

const alice = { id: "alice" };
const bob = { id: "bob" };
let store: LocalStore;
let inv: string;
beforeEach(async () => {
  store = new LocalStore(path.join(mkdtempSync(path.join(tmpdir(), "ju-man-")), "db.json"));
  const r = await createFromTemplate(store, alice, { templateId: "rustic", title: "Laras & Bima", slug: "laras-bima" });
  inv = r.ok ? r.id : "";
});

describe("guests", () => {
  it("imports a pasted CSV and reports how many were added", async () => {
    const r = await importGuests(store, alice, inv, "Nama,No HP,Kelompok\nBu Sri,0812-3456-7890,Keluarga\nPak Dodi,,Kantor\n");
    expect(r).toEqual({ ok: true, added: 2 });
    const guests = await store.listGuests(inv);
    expect(guests.map((g) => g.phone)).toEqual(["6281234567890", null]);
  });

  it("refuses an import with no names and one over 2000 rows", async () => {
    expect((await importGuests(store, alice, inv, "\n\n")).ok).toBe(false);
    const big = Array.from({ length: 2001 }, (_, i) => `Orang ${i}`).join("\n");
    expect(await importGuests(store, alice, inv, big)).toEqual({ ok: false, error: expect.stringContaining("2000") });
  });

  it("adds one guest, and only the owner can", async () => {
    expect((await addGuest(store, bob, inv, { name: "X" })).ok).toBe(false);
    const r = await addGuest(store, alice, inv, { name: "  Rina  ", phone: "+62 811 222 333", group: "" });
    expect(r.ok).toBe(true);
    const [g] = await store.listGuests(inv);
    expect(g).toMatchObject({ name: "Rina", phone: "62811222333", group: null });
    expect((await addGuest(store, alice, inv, { name: "   " })).ok).toBe(false);
  });

  it("deletes only a guest of this invitation", async () => {
    const other = await createFromTemplate(store, alice, { templateId: "modern", title: "Lain", slug: "lain-lagi" });
    const otherId = other.ok ? other.id : "";
    const [g] = await store.addGuests(otherId, [{ name: "Tamu lain" }]);
    expect((await deleteGuest(store, alice, inv, g.id)).ok).toBe(false);
    expect(await store.listGuests(otherId)).toHaveLength(1);
    expect((await deleteGuest(store, alice, otherId, g.id)).ok).toBe(true);
  });

  it("builds the personal link with the guest code", () => {
    expect(guestLink("https://jejak.id/", "laras-bima", "ab12cd")).toBe("https://jejak.id/laras-bima?to=ab12cd");
  });
});

describe("check-in", () => {
  it("checks a guest in once and says so the second time", async () => {
    const [g] = await store.addGuests(inv, [{ name: "Bu Sri", group: "Keluarga" }]);
    const first = await checkInGuest(store, alice, inv, g.qrToken);
    expect(first).toMatchObject({ ok: true, name: "Bu Sri", group: "Keluarga", already: false });
    const again = await checkInGuest(store, alice, inv, `  ${g.qrToken}\n`);
    expect(again).toMatchObject({ ok: true, already: true });
    expect((await checkInGuest(store, alice, inv, "bukan-token")).ok).toBe(false);
    expect((await checkInGuest(store, bob, inv, g.qrToken)).ok).toBe(false);
  });
});

describe("wishes", () => {
  it("hides and shows a wish of this invitation only", async () => {
    const w = await store.createWish(inv, { name: "Ana", message: "Selamat" });
    expect((await hideWish(store, bob, inv, w.id, true)).ok).toBe(false);
    expect((await hideWish(store, alice, inv, w.id, true)).ok).toBe(true);
    expect(await store.listWishes(inv)).toHaveLength(0);
    expect((await hideWish(store, alice, inv, "nope", true)).ok).toBe(false);
  });
});

describe("responsesCsv", () => {
  it("quotes cells, neutralises formulas and starts with a BOM for Excel", () => {
    expect(csvCell('Kata "hai", ya')).toBe('"Kata ""hai"", ya"');
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    const csv = responsesCsv(
      [{ id: "r", invitationId: inv, guestId: null, name: "Ana", attendance: "hadir", pax: 2, message: "Selamat", createdAt: "2027-01-01T00:00:00.000Z" }],
      [],
    );
    expect(csv.startsWith("﻿Nama,Kehadiran,Jumlah,Pesan,Tamu undangan,Kelompok,Waktu\r\n")).toBe(true);
    expect(csv).toContain("Ana,Hadir,2,Selamat,,,");
  });
});
