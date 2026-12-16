import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ supabaseAdmin: () => ({}) }));

import { SupabaseStore } from "./supabase";
import { SlugTakenError } from "./types";

/** A chainable stand-in for the query builder that resolves to a fixed result and records the calls. */
function fakeDb(result: { data: unknown; error: unknown; count?: number }) {
  const calls: unknown[][] = [];
  const builder: Record<string, unknown> = {};
  for (const m of ["select", "insert", "update", "delete", "eq", "order", "limit", "maybeSingle", "single"])
    builder[m] = (...args: unknown[]) => {
      calls.push([m, ...args]);
      return builder;
    };
  builder.then = (resolve: (v: unknown) => void) => resolve(result);
  const db = {
    from: (t: string) => {
      calls.push(["from", t]);
      return builder;
    },
    rpc: (fn: string, args: unknown) => {
      calls.push(["rpc", fn, args]);
      return Promise.resolve(result);
    },
  };
  return { db, calls };
}

const row = {
  id: "0f8fad5b-d9cb-469f-a165-70867728950e",
  owner_id: "u1",
  slug: "laras-bima",
  title: "Laras & Bima",
  event_type: "wedding",
  template_id: "rustic",
  doc: { root: { props: {} }, content: [] },
  published: true,
  views: 4,
  created_at: "2027-01-01T00:00:00Z",
  updated_at: "2027-01-02T00:00:00Z",
};

describe("SupabaseStore", () => {
  it("maps snake_case rows to the Store's shape", async () => {
    const { db } = fakeDb({ data: row, error: null });
    const inv = await new SupabaseStore(db as never).getBySlug("laras-bima");
    expect(inv).toMatchObject({ ownerId: "u1", templateId: "rustic", published: true, updatedAt: "2027-01-02T00:00:00Z" });
  });

  it("turns a unique violation on slug into SlugTakenError", async () => {
    const { db } = fakeDb({ data: null, error: { code: "23505", message: "duplicate" } });
    await expect(
      new SupabaseStore(db as never).createInvitation({ ownerId: "u1", title: "x", slug: "laras-bima", templateId: "rustic", doc: row.doc as never }),
    ).rejects.toBeInstanceOf(SlugTakenError);
  });

  it("never queries for an id that isn't a UUID", async () => {
    const { db, calls } = fakeDb({ data: row, error: null });
    expect(await new SupabaseStore(db as never).getInvitation("J_7BAX527DGb")).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("reads the check-in function's first row", async () => {
    const guest = { id: "g", invitation_id: row.id, name: "Bu Sri", phone: null, group: null, code: "ab12cd", qr_token: "t".repeat(16), opened_at: null, open_count: 0, checked_in_at: "2027-01-01T10:00:00Z", created_at: "2027-01-01T00:00:00Z" };
    const { db } = fakeDb({ data: [{ guest, already: true }], error: null });
    const r = await new SupabaseStore(db as never).checkIn(row.id, "t".repeat(16));
    expect(r).toMatchObject({ alreadyCheckedIn: true, guest: { name: "Bu Sri", qrToken: "t".repeat(16) } });
    const none = await new SupabaseStore(fakeDb({ data: [], error: null }).db as never).checkIn(row.id, "x".repeat(16));
    expect(none).toBeNull();
  });

  it("surfaces database errors instead of returning empty lists", async () => {
    const { db } = fakeDb({ data: null, error: { code: "42501", message: "permission denied" } });
    await expect(new SupabaseStore(db as never).listInvitations("u1")).rejects.toThrow("permission denied");
  });
});
