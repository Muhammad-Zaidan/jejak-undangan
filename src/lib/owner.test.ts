import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "@/store/local";
import { createFromTemplate, ownedInvitation, publish, rename, saveDoc } from "./owner";

const alice = { id: "alice", email: null, name: null };
const bob = { id: "bob", email: null, name: null };
let store: LocalStore;
beforeEach(() => {
  store = new LocalStore(path.join(mkdtempSync(path.join(tmpdir(), "ju-own-")), "db.json"));
});

describe("owner actions", () => {
  it("creates from a template with the template's blocks and a valid slug", async () => {
    const r = await createFromTemplate(store, alice, { templateId: "rustic", title: "Laras & Bima", slug: "" });
    expect(r.ok).toBe(true);
    const inv = (await store.getInvitation(r.ok ? r.id : ""))!;
    expect(inv.slug).toBe("laras-bima");
    expect(inv.doc.content.at(-1)?.type).toBe("Watermark");
    expect(inv.ownerId).toBe("alice");
  });

  it("explains a taken slug instead of throwing", async () => {
    await createFromTemplate(store, alice, { templateId: "modern", title: "A", slug: "sekar-adrian" });
    const r = await createFromTemplate(store, bob, { templateId: "modern", title: "B", slug: "sekar-adrian" });
    expect(r).toEqual({ ok: false, error: expect.stringContaining("sudah dipakai") });
  });

  it("rejects an unknown template", async () => {
    expect((await createFromTemplate(store, alice, { templateId: "x", title: "A", slug: "abc" })).ok).toBe(false);
  });

  it("lets only the owner save, publish and rename", async () => {
    const r = await createFromTemplate(store, alice, { templateId: "modern", title: "A", slug: "punya-alice" });
    const id = r.ok ? r.id : "";
    expect(await ownedInvitation(store, bob, id)).toBeNull();
    expect((await saveDoc(store, bob, id, { content: [], root: { props: {} } })).ok).toBe(false);
    expect((await publish(store, bob, id, true)).ok).toBe(false);
    expect((await rename(store, bob, id, "baru")).ok).toBe(false);
    expect((await publish(store, alice, id, true)).ok).toBe(true);
  });

  it("saving forces the watermark back to the end and rejects broken docs", async () => {
    const r = await createFromTemplate(store, alice, { templateId: "modern", title: "A", slug: "uji-simpan" });
    const id = r.ok ? r.id : "";
    const saved = await saveDoc(store, alice, id, { content: [{ type: "Hero", props: { id: "h" } }], root: { props: {} } });
    expect(saved.ok).toBe(true);
    expect((await store.getInvitation(id))!.doc.content.map((b) => b.type)).toEqual(["Hero", "Watermark"]);
    expect((await saveDoc(store, alice, id, { root: {} })).ok).toBe(false);
  });
});
