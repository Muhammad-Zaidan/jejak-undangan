import { describe, expect, it } from "vitest";
import { SAMPLE_SLUGS, isSampleId, isSampleSlug, sampleInvitation } from "./samples";

describe("samples", () => {
  it("builds a published sample for each template slug, without the store", () => {
    for (const slug of Object.values(SAMPLE_SLUGS)) {
      const inv = sampleInvitation(slug)!;
      expect(inv.published).toBe(true);
      expect(inv.slug).toBe(slug);
      expect(isSampleId(inv.id)).toBe(true);
      expect(inv.doc.content.length).toBeGreaterThan(3);
    }
  });
  it("returns null for any other slug", () => {
    expect(sampleInvitation("budi-ani")).toBeNull();
    expect(isSampleSlug("budi-ani")).toBe(false);
    expect(isSampleSlug("contoh-rustic")).toBe(true);
  });
  it("hands out a fresh copy each time so edits never leak between requests", () => {
    const a = sampleInvitation("contoh-modern")!;
    a.doc.content.length = 0;
    expect(sampleInvitation("contoh-modern")!.doc.content.length).toBeGreaterThan(0);
  });
});

describe("samples behave like invitations without keeping anything", () => {
  it("accepts an RSVP and a wish on a sample and lists no wishes", async () => {
    const { postRsvp, postWish, listWishes } = await import("@/lib/public-api");
    const store = {} as never; // never touched for samples
    const r = await postRsvp(store, { invitationId: "sample-rustic", name: "Rina", attendance: "hadir", pax: 2 });
    expect(r.status).toBe(201);
    const w = await postWish(store, { invitationId: "sample-rustic", name: "Rina", message: "Selamat!" });
    expect(w.status).toBe(201);
    expect((await listWishes(store, "sample-rustic")).body).toEqual({ wishes: [] });
  });

  it("keeps sample addresses out of reach for new invitations", async () => {
    const { isValidSlug } = await import("@/lib/slug");
    for (const slug of Object.values(SAMPLE_SLUGS)) expect(isValidSlug(slug)).toBe(false);
  });
});
