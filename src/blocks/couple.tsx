"use client";

import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { useLook } from "./context";
import { t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, imageField, Section, withBase } from "./common";

interface Person {
  nama: string;
  panggilan: string;
  orangTua: string;
  instagram: string;
  foto: string;
}

export interface CoupleProps extends BaseProps {
  pembuka: string;
  judul: string;
  pengantar: string;
  urutan: "wanita" | "pria";
  bingkai: "lengkung" | "bulat" | "persegi";
  wanita: Person;
  pria: Person;
}

const FRAME: Record<CoupleProps["bingkai"], string> = {
  lengkung: "999px 999px var(--radius) var(--radius)",
  bulat: "999px",
  persegi: "var(--radius)",
};

function PersonCard({ person, role, frame }: { person: Person; role: "son" | "daughter"; frame: string }) {
  const { lang } = useLook();
  if (!has(person?.nama)) return null;
  const ig = (person.instagram ?? "").replace(/^@/, "").trim();
  return (
    <RevealItem className="flex flex-col items-center">
      {has(person.foto) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={person.foto} alt={person.nama} className="aspect-[3/4] w-[min(56vw,220px)] object-cover" style={{ borderRadius: frame }} />
      ) : null}
      {has(person.panggilan) ? <p className="script mt-6 text-4xl leading-none">{person.panggilan}</p> : null}
      <h3 className="display mt-2 text-3xl leading-tight">{person.nama}</h3>
      {has(person.orangTua) ? (
        <p className="mt-3 text-sm leading-relaxed opacity-80">
          {t(lang, role === "son" ? "sonOf" : "daughterOf")}
          <br />
          {person.orangTua}
        </p>
      ) : null}
      {ig ? (
        <a href={`https://instagram.com/${encodeURIComponent(ig)}`} target="_blank" rel="noopener noreferrer" className="mt-3 text-sm underline decoration-1 underline-offset-4 opacity-80">
          @{ig}
        </a>
      ) : null}
    </RevealItem>
  );
}

function Couple(p: CoupleProps & { id: string }) {
  const frame = FRAME[p.bingkai] ?? FRAME.lengkung;
  const first = p.urutan === "pria" ? <PersonCard person={p.pria} role="son" frame={frame} /> : <PersonCard person={p.wanita} role="daughter" frame={frame} />;
  const second = p.urutan === "pria" ? <PersonCard person={p.wanita} role="daughter" frame={frame} /> : <PersonCard person={p.pria} role="son" frame={frame} />;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.2} wide>
      <Heading kicker={p.pembuka} title={p.judul} />
      {has(p.pengantar) ? <p className="mx-auto mb-12 max-w-md leading-relaxed opacity-85">{p.pengantar}</p> : null}
      <div className="grid gap-14 sm:grid-cols-[1fr_auto_1fr] sm:items-start sm:gap-8">
        {first}
        <RevealItem className="script self-center text-6xl opacity-70" aria-hidden>
          &amp;
        </RevealItem>
        {second}
      </div>
    </Section>
  );
}

const personFields = {
  nama: { type: "text" as const, label: "Nama lengkap" },
  panggilan: { type: "text" as const, label: "Nama panggilan" },
  orangTua: { type: "textarea" as const, label: "Nama orang tua" },
  instagram: { type: "text" as const, label: "Instagram" },
  foto: imageField("Foto"),
};

export const coupleConfig: ComponentConfig<CoupleProps> = {
  label: "Mempelai",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    pengantar: { type: "textarea", label: "Pengantar" },
    urutan: {
      type: "radio",
      label: "Yang ditampilkan dulu",
      options: [
        { label: "Mempelai wanita", value: "wanita" },
        { label: "Mempelai pria", value: "pria" },
      ],
    },
    bingkai: {
      type: "radio",
      label: "Bingkai foto",
      options: [
        { label: "Lengkung", value: "lengkung" },
        { label: "Bulat", value: "bulat" },
        { label: "Persegi", value: "persegi" },
      ],
    },
    wanita: { type: "object", label: "Mempelai wanita", objectFields: personFields },
    pria: { type: "object", label: "Mempelai pria", objectFields: personFields },
  }),
  defaultProps: {
    pembuka: "Dua hati",
    judul: "Yang berbahagia",
    pengantar: "Dengan rahmat Tuhan, kami mempersatukan dua keluarga dalam ikatan pernikahan.",
    urutan: "wanita",
    bingkai: "lengkung",
    wanita: { nama: "Nadia Kirana Putri", panggilan: "Nadia", orangTua: "Bapak Suryo Hadi & Ibu Ratna Sari", instagram: "", foto: "" },
    pria: { nama: "Fawwaz Akbar Ramadhan", panggilan: "Fawwaz", orangTua: "Bapak Hendra Wijaya & Ibu Lestari", instagram: "", foto: "" },
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: Couple,
};
