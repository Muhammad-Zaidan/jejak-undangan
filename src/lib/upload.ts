import { nanoid } from "nanoid";

const MB = 1024 * 1024;

/** Allowed types, their file extension and size limit. No SVG or HTML: both can carry script. */
const TYPES: Record<string, { ext: string; max: number }> = {
  "image/jpeg": { ext: "jpg", max: 10 * MB },
  "image/png": { ext: "png", max: 10 * MB },
  "image/webp": { ext: "webp", max: 10 * MB },
  "image/avif": { ext: "avif", max: 10 * MB },
  "image/gif": { ext: "gif", max: 10 * MB },
  "audio/mpeg": { ext: "mp3", max: 15 * MB },
  "audio/mp4": { ext: "m4a", max: 15 * MB },
  "audio/x-m4a": { ext: "m4a", max: 15 * MB },
  "audio/aac": { ext: "aac", max: 15 * MB },
  "audio/ogg": { ext: "ogg", max: 15 * MB },
  "audio/wav": { ext: "wav", max: 15 * MB },
  "video/mp4": { ext: "mp4", max: 50 * MB },
  "video/webm": { ext: "webm", max: 50 * MB },
  "video/quicktime": { ext: "mov", max: 50 * MB },
};

export const CONTENT_TYPE_BY_EXT: Record<string, string> = Object.fromEntries(
  Object.entries(TYPES).map(([type, { ext }]) => [ext, type]),
);

export type UploadCheck = { ok: true; ext: string } | { ok: false; error: string };

export function checkUpload(type: string, size: number): UploadCheck {
  const t = TYPES[type];
  if (!t) return { ok: false, error: "Jenis berkas ini belum didukung. Pakai JPG, PNG, WebP, MP3, M4A, atau MP4." };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "Berkasnya kosong." };
  if (size > t.max) return { ok: false, error: `Berkas terlalu besar. Batasnya ${t.max / MB} MB untuk jenis ini.` };
  return { ok: true, ext: t.ext };
}

export const objectKey = (ownerId: string, ext: string) => `${ownerId}/${nanoid(12)}.${ext}`;

const SEGMENT = /^[A-Za-z0-9_-]{1,64}$/;
const FILE = /^[A-Za-z0-9_-]{1,64}\.([a-z0-9]{2,5})$/;

/** Joins a /media/<owner>/<file> path back into a storage key, or null if anything looks off. */
export function mediaPath(parts: string[]): string | null {
  if (parts.length !== 2) return null;
  const [owner, file] = parts;
  const m = FILE.exec(file);
  if (!SEGMENT.test(owner) || !m || !CONTENT_TYPE_BY_EXT[m[1]]) return null;
  return `${owner}/${file}`;
}

export interface SignedUpload {
  method: "PUT";
  url: string;
  headers: Record<string, string>;
  publicUrl: string;
}
