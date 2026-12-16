import type { Data } from "@puckeditor/core";

export const WATERMARK_TYPE = "Watermark";
export const MAX_DOC_BYTES = 1_500_000;

/**
 * The maker's mark is not optional: if a document lacks the Watermark block
 * (old data, hand-edited JSON) it is appended; if it is not last it is moved last.
 * Plain module so the server can call it on save.
 */
export function ensureWatermark<D extends Pick<Data, "content">>(doc: D, defaults: Record<string, unknown> = {}): D {
  const content = [...(doc.content ?? [])];
  const idx = content.findIndex((b) => b.type === WATERMARK_TYPE);
  const mark = idx >= 0 ? content.splice(idx, 1)[0] : { type: WATERMARK_TYPE, props: { id: "watermark", ...defaults } };
  content.push(mark);
  return { ...doc, content };
}

/** Shape check for documents coming from the editor. Returns an error message or null. */
export function checkDoc(doc: unknown): string | null {
  if (!doc || typeof doc !== "object") return "Dokumen kosong.";
  const d = doc as { content?: unknown; root?: unknown };
  if (!Array.isArray(d.content)) return "Dokumen rusak: daftar blok tidak ada.";
  if (d.content.some((b) => !b || typeof b !== "object" || typeof (b as { type?: unknown }).type !== "string")) return "Dokumen rusak: ada blok tanpa jenis.";
  if (JSON.stringify(doc).length > MAX_DOC_BYTES) return "Undangan terlalu besar. Pakai tautan untuk foto, jangan tempel gambar langsung.";
  return null;
}
