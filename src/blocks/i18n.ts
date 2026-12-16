export type Lang = "id" | "en";

const dict = {
  open: { id: "Buka Undangan", en: "Open Invitation" },
  dear: { id: "Kepada Yth.", en: "Dear" },
  guestFallback: { id: "Bapak/Ibu/Saudara/i", en: "Our Beloved Guest" },
  sorry: { id: "Mohon maaf apabila ada kesalahan penulisan nama dan gelar", en: "We apologise for any misspelling of your name" },
  days: { id: "Hari", en: "Days" },
  hours: { id: "Jam", en: "Hours" },
  minutes: { id: "Menit", en: "Minutes" },
  seconds: { id: "Detik", en: "Seconds" },
  saveDate: { id: "Simpan ke Kalender", en: "Add to Calendar" },
  seeMap: { id: "Lihat Lokasi", en: "Open Map" },
  sonOf: { id: "Putra dari", en: "Son of" },
  daughterOf: { id: "Putri dari", en: "Daughter of" },
  copy: { id: "Salin", en: "Copy" },
  copied: { id: "Tersalin", en: "Copied" },
  name: { id: "Nama", en: "Name" },
  attend: { id: "Hadir", en: "Attending" },
  notAttend: { id: "Tidak hadir", en: "Not attending" },
  maybe: { id: "Masih ragu", en: "Not sure yet" },
  pax: { id: "Jumlah orang", en: "Number of guests" },
  message: { id: "Pesan untuk mempelai", en: "A note for the couple" },
  send: { id: "Kirim", en: "Send" },
  sending: { id: "Mengirim…", en: "Sending…" },
  rsvpThanks: { id: "Terima kasih, konfirmasimu sudah kami terima.", en: "Thank you, we have your reply." },
  wishPlaceholder: { id: "Tulis doa dan ucapanmu", en: "Write your wishes" },
  wishThanks: { id: "Ucapanmu sudah terkirim.", en: "Your wishes have been sent." },
  noWishes: { id: "Jadilah yang pertama memberi ucapan.", en: "Be the first to send your wishes." },
  live: { id: "Sedang berlangsung", en: "Live now" },
  watch: { id: "Tonton siaran", en: "Watch the stream" },
  error: { id: "Belum terkirim. Coba lagi sebentar.", en: "Not sent yet. Please try again." },
  checkinPass: { id: "Tunjukkan kode ini kepada penerima tamu", en: "Show this code at the reception" },
} as const;

export type I18nKey = keyof typeof dict;
export const t = (lang: Lang, key: I18nKey) => dict[key][lang];

export function formatDate(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = {}) {
  if (!iso) return "";
  const d = new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(d);
}
