import { buildDoc, gaya } from "./build";

export const klasikCatAir = buildDoc({
  preset: "cat-air",
  title: "Pernikahan Nadia & Fawwaz",
  names: "Nadia & Fawwaz",
  blocks: [
    ["Cover", { gaya: "amplop", pembuka: "Pernikahan", nama: "Nadia & Fawwaz", tanggal: "2027-06-12", inisial: "NF" }],
    ["Music"],
    ["Hero", { tata: "teks", pembuka: "Kami akan menikah" }],
    ["Quote", gaya({ latar: "surface" })],
    ["Couple", { bingkai: "lengkung" }],
    ["Countdown", { judul: "12 Juni 2027", ...gaya({ latar: "surface" }) }],
    ["Events"],
    ["LoveStory"],
    ["Gallery", { tata: "kisi" }],
    ["Gift", gaya({ latar: "surface" })],
    ["Rsvp"],
    ["Wishes", { tampilan: "daftar", ...gaya({ latar: "surface" }) }],
    ["BottomNav"],
    ["Watermark"],
  ],
});
