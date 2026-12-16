import type { GuestInput } from "@/store/types";
import { normalizePhone } from "./phone";

function splitRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const NAME = /^(nama|name|tamu)/i;
const PHONE = /(hp|phone|telepon|telp|wa|whatsapp|nomor)/i;
const GROUP = /(kelompok|group|grup|kategori|label)/i;

export function parseGuestCsv(text: string): GuestInput[] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows = splitRows(text.replace(/^﻿/, ""), delimiter);
  if (rows.length === 0) return [];

  let cols = { name: 0, phone: 1, group: 2 };
  const header = rows[0].map((c) => c.trim());
  const looksLikeHeader = header.some((h) => NAME.test(h)) && !header.some((h) => normalizePhone(h));
  if (looksLikeHeader) {
    const find = (re: RegExp) => header.findIndex((h) => re.test(h));
    cols = { name: find(NAME), phone: find(PHONE), group: find(GROUP) };
    rows.shift();
  }

  const out: GuestInput[] = [];
  for (const r of rows) {
    const name = (r[cols.name] ?? "").trim();
    if (!name) continue;
    const group = cols.group >= 0 ? (r[cols.group] ?? "").trim() : "";
    out.push({
      name,
      phone: cols.phone >= 0 ? normalizePhone(r[cols.phone]) : null,
      group: group || null,
    });
  }
  return out;
}
