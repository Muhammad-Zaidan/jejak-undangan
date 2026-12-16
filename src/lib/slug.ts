const RESERVED = new Set([
  "edit", "dasbor", "masuk", "keluar", "api", "checkin", "template", "templates", "admin", "_next", "auth", "demo", "media",
  // Template samples, served from the templates themselves (src/templates/samples.ts).
  "contoh-cat-air", "contoh-rustic", "contoh-modern",
]);

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{1,46})[a-z0-9]$/.test(slug) && !slug.includes("--") && !RESERVED.has(slug);
}
