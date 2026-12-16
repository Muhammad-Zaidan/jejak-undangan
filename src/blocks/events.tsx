"use client";

import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { useLook } from "./context";
import { formatDate, t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, Section, withBase } from "./common";
import { calendarLink, parseLocal } from "./countdown";

interface Session {
  nama: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  tempat: string;
  alamat: string;
  peta: string;
}

export interface EventsProps extends BaseProps {
  pembuka: string;
  judul: string;
  sesi: Session[];
  tampilkanPeta: boolean;
  zona: string;
}

export function mapsHref(s: Pick<Session, "peta" | "tempat" | "alamat">) {
  if (has(s.peta)) return s.peta;
  const q = [s.tempat, s.alamat].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "";
}

function SessionCard({ s, zona, showMap }: { s: Session; zona: string; showMap: boolean }) {
  const { lang } = useLook();
  const start = parseLocal(has(s.mulai) && has(s.tanggal) ? `${s.tanggal}T${s.mulai}` : s.tanggal);
  const hours = (() => {
    if (!has(s.mulai) || !has(s.selesai)) return 3;
    const [a, b] = [s.mulai, s.selesai].map((x) => {
      const [h, m] = x.split(":").map(Number);
      return h + (m || 0) / 60;
    });
    return b > a ? b - a : 3;
  })();
  const map = mapsHref(s);
  const q = [s.tempat, s.alamat].filter(Boolean).join(", ");

  return (
    <RevealItem
      className="relative px-6 py-10 text-center"
      style={{ background: "var(--c-surface)", borderRadius: "var(--radius)", boxShadow: "inset 0 0 0 1px var(--c-line)" }}
    >
      <h3 className="display text-3xl">{s.nama}</h3>
      {has(s.tanggal) ? <p className="mt-4 font-medium">{formatDate(s.tanggal, lang)}</p> : null}
      {has(s.mulai) ? (
        <p className="mt-1 text-sm opacity-80">
          {`${s.mulai}${has(s.selesai) ? `–${s.selesai}` : ""}${zona ? ` ${zona}` : ""}`}
        </p>
      ) : null}
      {has(s.tempat) || has(s.alamat) ? (
        <div className="mx-auto mt-6 max-w-xs">
          {has(s.tempat) ? <p className="font-medium">{s.tempat}</p> : null}
          {has(s.alamat) ? <p className="mt-1 text-sm leading-relaxed opacity-75">{s.alamat}</p> : null}
        </div>
      ) : null}
      {showMap && q ? (
        <iframe
          title={`Peta ${s.tempat}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`}
          className="mt-6 aspect-[4/3] w-full border-0"
          style={{ borderRadius: "var(--radius)" }}
          loading="lazy"
        />
      ) : null}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {map ? (
          <a className="btn" href={map} target="_blank" rel="noopener noreferrer">
            {t(lang, "seeMap")}
          </a>
        ) : null}
        {start ? (
          <a className="btn" href={calendarLink(s.nama, start, hours, q)} target="_blank" rel="noopener noreferrer">
            {t(lang, "saveDate")}
          </a>
        ) : null}
      </div>
    </RevealItem>
  );
}

function Events(p: EventsProps & { id: string }) {
  const list = (p.sesi ?? []).filter((s) => has(s.nama) || has(s.tanggal));
  if (!list.length) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.18} wide>
      <Heading kicker={p.pembuka} title={p.judul} />
      <div className={`grid gap-6 ${list.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {list.map((s, i) => (
          <SessionCard key={i} s={s} zona={p.zona} showMap={p.tampilkanPeta} />
        ))}
      </div>
    </Section>
  );
}

export const eventsConfig: ComponentConfig<EventsProps> = {
  label: "Acara",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    sesi: {
      type: "array",
      label: "Sesi acara",
      arrayFields: {
        nama: { type: "text", label: "Nama acara" },
        tanggal: { type: "text", label: "Tanggal (YYYY-MM-DD)" },
        mulai: { type: "text", label: "Mulai (HH:MM)" },
        selesai: { type: "text", label: "Selesai (HH:MM)" },
        tempat: { type: "text", label: "Tempat" },
        alamat: { type: "textarea", label: "Alamat" },
        peta: { type: "text", label: "Tautan Google Maps (opsional)" },
      },
      defaultItemProps: { nama: "Resepsi", tanggal: "2027-06-12", mulai: "11:00", selesai: "14:00", tempat: "", alamat: "", peta: "" },
      getItemSummary: (s) => s.nama || "Sesi",
      min: 1,
      max: 6,
    },
    zona: {
      type: "select",
      label: "Zona waktu",
      options: [
        { label: "WIB", value: "WIB" },
        { label: "WITA", value: "WITA" },
        { label: "WIT", value: "WIT" },
        { label: "Tanpa label", value: "" },
      ],
    },
    tampilkanPeta: {
      type: "radio",
      label: "Peta tertanam",
      options: [
        { label: "Tampilkan", value: true },
        { label: "Hanya tombol", value: false },
      ],
    },
  }),
  defaultProps: {
    pembuka: "Simpan tanggalnya",
    judul: "Rangkaian acara",
    sesi: [
      { nama: "Akad Nikah", tanggal: "2027-06-12", mulai: "08:00", selesai: "10:00", tempat: "Masjid Gedhe Kauman", alamat: "Jl. Kauman, Ngupasan, Yogyakarta", peta: "" },
      { nama: "Resepsi", tanggal: "2027-06-12", mulai: "11:00", selesai: "14:00", tempat: "Pendopo Ndalem Joyokusuman", alamat: "Jl. Rotowijayan, Kadipaten, Yogyakarta", peta: "" },
    ],
    zona: "WIB",
    tampilkanPeta: false,
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: Events,
};
