import { nanoid } from "nanoid";
import { docFromTemplate } from "@/templates";
import { InvalidSlugError, SlugTakenError, type Invitation, type InvitationDoc, type Store } from "@/store/types";
import { checkDoc, ensureWatermark } from "./doc";
import { isValidSlug, slugify } from "./slug";

export interface Actor {
  id: string;
}
export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const NOT_YOURS = "Undangan ini tidak ditemukan di akunmu.";

export async function ownedInvitation(store: Store, user: Actor | null, id: string): Promise<Invitation | null> {
  if (!user || !id) return null;
  const inv = await store.getInvitation(id);
  return inv && inv.ownerId === user.id ? inv : null;
}

function explain(e: unknown): string {
  if (e instanceof SlugTakenError || e instanceof InvalidSlugError) return e.message;
  return "Belum tersimpan. Coba lagi sebentar.";
}

export async function createFromTemplate(
  store: Store,
  user: Actor,
  input: { templateId: string; title: string; slug: string },
): Promise<Result<{ id: string }>> {
  const doc = docFromTemplate(input.templateId);
  if (!doc) return { ok: false, error: "Template tidak dikenal." };
  const title = input.title.trim().slice(0, 120) || (doc.root.props?.title as string) || "Undangan";
  let slug = (input.slug.trim() || slugify(title)).toLowerCase();
  if (!isValidSlug(slug)) slug = `${slugify(title) || "undangan"}-${nanoid(4).toLowerCase()}`.replace(/[^a-z0-9-]/g, "a");
  (doc.root.props as { title?: string }).title = title;
  try {
    const inv = await store.createInvitation({ ownerId: user.id, title, slug, templateId: input.templateId, doc });
    return { ok: true, id: inv.id };
  } catch (e) {
    return { ok: false, error: explain(e) };
  }
}

export async function saveDoc(store: Store, user: Actor, id: string, doc: unknown): Promise<Result<{ updatedAt: string }>> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  const problem = checkDoc(doc);
  if (problem) return { ok: false, error: problem };
  const inv = await store.saveDocument(id, ensureWatermark(doc as InvitationDoc));
  return { ok: true, updatedAt: inv.updatedAt };
}

export async function publish(store: Store, user: Actor, id: string, published: boolean): Promise<Result> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  await store.setPublished(id, published);
  return { ok: true };
}

export async function rename(store: Store, user: Actor, id: string, slug: string): Promise<Result<{ slug: string }>> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  try {
    const inv = await store.renameSlug(id, slug.trim().toLowerCase());
    return { ok: true, slug: inv.slug };
  } catch (e) {
    return { ok: false, error: explain(e) };
  }
}

export async function remove(store: Store, user: Actor, id: string): Promise<Result> {
  if (!(await ownedInvitation(store, user, id))) return { ok: false, error: NOT_YOURS };
  await store.deleteInvitation(id);
  return { ok: true };
}
