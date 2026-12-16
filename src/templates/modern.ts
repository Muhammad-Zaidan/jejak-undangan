import { buildDoc, gaya } from "./build";

const kiri = (o: Record<string, unknown> = {}) => gaya({ rata: "kiri", ...o });

export const modern = buildDoc({
  preset: "modern",
  title: "Pernikahan Sekar & Adrian",
  names: "Sekar\n& Adrian",
  root: { tataDesktop: "terbelah" },
  blocks: [
    ["Cover", { gaya: "tirai", pembuka: "The wedding of", nama: "Sekar & Adrian", tanggal: "2027-11-20", inisial: "SA" }],
    ["Music"],
    ["Hero", { tata: "teks", pembuka: "Sabtu ini, kami", nama: "Sekar & Adrian", tanggal: "2027-11-20", kota: "Jakarta", ...kiri({ jarak: "lega" }) }],
    ["Countdown", { pembuka: "Tinggal", judul: "", waktu: "2027-11-20T18:30", acara: "Pernikahan Sekar & Adrian", ...gaya({ latar: "accent" }) }],
    [
      "Couple",
      {
        bingkai: "persegi",
        pembuka: "",
        judul: "Sekar dan Adrian",
        pengantar: "",
        wanita: { nama: "Sekar Ayu Pramesti", panggilan: "", orangTua: "Bapak Danu Pramono & Ibu Retno Asih", instagram: "", foto: "" },
        pria: { nama: "Adrian Halim", panggilan: "", orangTua: "Bapak Hartono Halim & Ibu Melinda", instagram: "", foto: "" },
        ...kiri(),
      },
    ],
    [
      "Events",
      {
        pembuka: "",
        judul: "Malam itu",
        sesi: [{ nama: "Resepsi", tanggal: "2027-11-20", mulai: "18:30", selesai: "21:30", tempat: "Gedung Arsip Nasional", alamat: "Jl. Gajah Mada No. 111, Jakarta Barat", peta: "" }],
        ...kiri(),
      },
    ],
    ["LiveStream", kiri()],
    ["Gallery", { tata: "geser", pembuka: "", judul: "Potongan cerita", ...kiri() }],
    ["Rsvp", { pembuka: "", judul: "Kabari kami", ...kiri({ latar: "surface" }) }],
    ["Wishes", { pembuka: "", tampilan: "kartu", ...kiri() }],
    ["Gift", { pembuka: "", ...kiri({ latar: "surface" }) }],
    ["BottomNav"],
    ["Watermark", { nama: "Sekar & Adrian" }],
  ],
});
