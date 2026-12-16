import { normalizePhone } from "./phone";

export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? vars[key] : m));
}

export function waLink(phone: string | null, message: string): string {
  return `https://wa.me/${normalizePhone(phone ?? "") ?? ""}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_WA_TEMPLATE = `Kepada Yth.
{nama}

Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir di hari pernikahan kami.

Detail acara dan konfirmasi kehadiran ada di tautan berikut:
{link}

Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih,
{mempelai}`;
