import { buildDoc, gaya } from "./build";

export const rustic = buildDoc({
  preset: "rustic",
  title: "Pernikahan Laras & Bima",
  names: "Laras & Bima",
  blocks: [
    ["Cover", { gaya: "buku", pembuka: "Undangan pernikahan", nama: "Laras & Bima", tanggal: "2027-09-04", inisial: "LB" }],
    ["Music"],
    ["Hero", { tata: "lengkung", pembuka: "Bersama keluarga, kami", nama: "Laras & Bima", tanggal: "2027-09-04", kota: "Salatiga" }],
    [
      "Text",
      {
        judul: "Salam hangat",
        isi: "Tanpa mengurangi rasa hormat, kami mengundang Bapak, Ibu, dan Saudara untuk hadir dan berbagi bahagia di hari pernikahan kami.\n\nKehadiran dan doa Anda akan melengkapi hari kami.",
        ...gaya({ latar: "surface" }),
      },
    ],
    [
      "Couple",
      {
        bingkai: "bulat",
        pembuka: "Mempertemukan",
        judul: "Dua keluarga",
        wanita: { nama: "Larasati Ayuningtyas", panggilan: "Laras", orangTua: "Bapak Bambang Priyono & Ibu Endang Wulandari", instagram: "", foto: "" },
        pria: { nama: "Bima Satria Nugraha", panggilan: "Bima", orangTua: "Bapak Agus Salim & Ibu Wiwik Handayani", instagram: "", foto: "" },
      },
    ],
    [
      "Events",
      {
        pembuka: "Datanglah",
        judul: "Hari dan tempat",
        tampilkanPeta: true,
        sesi: [
          { nama: "Pemberkatan", tanggal: "2027-09-04", mulai: "09:00", selesai: "10:30", tempat: "GKJ Salatiga", alamat: "Jl. Diponegoro, Salatiga", peta: "" },
          { nama: "Resepsi taman", tanggal: "2027-09-04", mulai: "16:00", selesai: "20:00", tempat: "Kebun Ngebul", alamat: "Kopeng, Getasan, Kabupaten Semarang", peta: "" },
        ],
        ...gaya({ latar: "surface" }),
      },
    ],
    ["DressCode", { judul: "Warna bumi", isi: "Pakailah warna-warna hangat yang menyatu dengan kebun sore hari." }],
    ["Gallery", { tata: "mozaik", ...gaya({ latar: "surface" }) }],
    ["Rsvp", { maksOrang: 3 }],
    ["Wishes", { tampilan: "kartu", ...gaya({ latar: "surface" }) }],
    ["Gift"],
    ["AlsoInviting", gaya({ latar: "surface", jarak: "rapat" })],
    ["BottomNav"],
    ["Watermark", { nama: "Laras & Bima" }],
  ],
});
