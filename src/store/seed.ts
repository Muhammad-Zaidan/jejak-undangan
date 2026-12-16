import { templates } from "@/templates";
import type { Store } from "./types";

export const LOCAL_USER_ID = "local-owner";

const SLUGS: Record<string, string> = { "klasik-cat-air": "contoh-cat-air", rustic: "contoh-rustic", modern: "contoh-modern" };

/** First run of the local driver: one published sample per template so there is something to open. */
export async function seedIfEmpty(store: Store, ownerId = LOCAL_USER_ID) {
  if ((await store.listInvitations(ownerId)).length > 0) return;
  for (const t of templates) {
    const inv = await store.createInvitation({ ownerId, title: t.doc.root.props?.title ?? t.name, slug: SLUGS[t.id], templateId: t.id, doc: structuredClone(t.doc) });
    await store.setPublished(inv.id, true);
    if (t.id === "klasik-cat-air") {
      await store.addGuests(inv.id, [
        { name: "Bu Sri Wahyuni", phone: "081234567890", group: "Keluarga" },
        { name: "Mas Dimas Prakoso", phone: "+62 813-1111-2222", group: "Teman kampus" },
        { name: "Tim Proyek Arunika", phone: null, group: "Kantor" },
      ]);
    }
  }
}
