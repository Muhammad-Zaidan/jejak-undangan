"use client";

import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { useLook } from "./context";
import { type BaseProps, colorField, defaultAnimasi, defaultGaya, has, Heading, imageField, Section, withBase } from "./common";
import { Ornament } from "./ornaments";

const base = { gaya: defaultGaya, animasi: defaultAnimasi };

/* ---------------- Quote ---------------- */
export interface QuoteProps extends BaseProps {
  teks: string;
  sumber: string;
}
function Quote(p: QuoteProps & { id: string }) {
  const { theme } = useLook();
  if (!has(p.teks)) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Ornament kind={theme.ornament} className="mx-auto mb-8 w-44" />
      <blockquote className="display text-2xl leading-snug sm:text-[1.7rem]">{p.teks}</blockquote>
      {has(p.sumber) ? <p className="mt-5 text-sm opacity-70">{p.sumber}</p> : null}
    </Section>
  );
}
export const quoteConfig: ComponentConfig<QuoteProps> = {
  label: "Kutipan",
  fields: withBase({ teks: { type: "textarea", label: "Kutipan" }, sumber: { type: "text", label: "Sumber" } }),
  defaultProps: {
    teks: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.",
    sumber: "QS. Ar-Rum: 21",
    gaya: { ...defaultGaya, latar: "surface" },
    animasi: defaultAnimasi,
  },
  render: Quote,
};

/* ---------------- Text ---------------- */
export interface TextProps extends BaseProps {
  pembuka: string;
  judul: string;
  isi: string;
}
function TextBlock(p: TextProps & { id: string }) {
  if (!has(p.pembuka) && !has(p.judul) && !has(p.isi)) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Heading kicker={p.pembuka} title={p.judul} className={has(p.isi) ? "" : "mb-0"} />
      {has(p.isi)
        ? p.isi.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="mt-4 whitespace-pre-line leading-relaxed opacity-90 first:mt-0">
              {para}
            </p>
          ))
        : null}
    </Section>
  );
}
export const textConfig: ComponentConfig<TextProps> = {
  label: "Teks bebas",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    isi: { type: "textarea", label: "Isi (pisahkan paragraf dengan baris kosong)" },
  }),
  defaultProps: {
    pembuka: "",
    judul: "Assalamu'alaikum",
    isi: "Dengan memohon rahmat dan rida Allah, kami bermaksud menyelenggarakan pernikahan putra-putri kami.",
    ...base,
  },
  render: TextBlock,
};

/* ---------------- Divider ---------------- */
export interface DividerProps {
  jenis: "ornamen" | "garis" | "ruang";
  tinggi: number;
}
function Divider({ jenis, tinggi }: DividerProps) {
  const { theme } = useLook();
  const h = Math.max(8, Number(tinggi) || 48);
  if (jenis === "ruang") return <div aria-hidden style={{ height: h }} />;
  return (
    <div aria-hidden className="px-6" style={{ paddingBlock: h / 2 }}>
      {jenis === "garis" || theme.ornament === "none" ? (
        <div className="mx-auto h-px max-w-[12rem]" style={{ background: "var(--c-line)" }} />
      ) : (
        <Ornament kind={theme.ornament} className="mx-auto w-48" />
      )}
    </div>
  );
}
export const dividerConfig: ComponentConfig<DividerProps> = {
  label: "Pemisah",
  fields: {
    jenis: {
      type: "radio",
      label: "Jenis",
      options: [
        { label: "Ornamen", value: "ornamen" },
        { label: "Garis", value: "garis" },
        { label: "Ruang kosong", value: "ruang" },
      ],
    },
    tinggi: { type: "number", label: "Tinggi (px)", min: 8, max: 240 },
  },
  defaultProps: { jenis: "ornamen", tinggi: 48 },
  render: Divider,
};

/* ---------------- Video ---------------- */
export interface VideoProps extends BaseProps {
  judul: string;
  tautan: string;
  keterangan: string;
}
export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}
function VideoBlock(p: VideoProps & { id: string }) {
  if (!has(p.tautan)) return <></>;
  const yt = youtubeId(p.tautan);
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} wide>
      <Heading title={p.judul} />
      <div className="aspect-video w-full overflow-hidden" style={{ borderRadius: "var(--radius)", background: "#000" }}>
        {yt ? (
          <iframe
            title={p.judul || "Video"}
            src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`}
            className="size-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <video src={p.tautan} controls playsInline preload="metadata" className="size-full" />
        )}
      </div>
      {has(p.keterangan) ? <p className="mt-4 text-sm opacity-75">{p.keterangan}</p> : null}
    </Section>
  );
}
export const videoConfig: ComponentConfig<VideoProps> = {
  label: "Video",
  fields: withBase({
    judul: { type: "text", label: "Judul" },
    tautan: imageField("Tautan YouTube atau berkas video", "video/*"),
    keterangan: { type: "text", label: "Keterangan" },
  }),
  defaultProps: { judul: "Kisah kami dalam gambar bergerak", tautan: "", keterangan: "", ...base },
  render: VideoBlock,
};

/* ---------------- AlsoInviting ---------------- */
export interface AlsoInvitingProps extends BaseProps {
  judul: string;
  nama: string;
}
function AlsoInviting(p: AlsoInvitingProps & { id: string }) {
  const names = (p.nama ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!names.length) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.05}>
      <Heading title={p.judul} />
      <ul className="space-y-2 leading-relaxed">
        {names.map((n, i) => (
          <RevealItem key={i}>
            <li>{n}</li>
          </RevealItem>
        ))}
      </ul>
    </Section>
  );
}
export const alsoInvitingConfig: ComponentConfig<AlsoInvitingProps> = {
  label: "Turut mengundang",
  fields: withBase({
    judul: { type: "text", label: "Judul" },
    nama: { type: "textarea", label: "Nama (satu per baris)" },
  }),
  defaultProps: { judul: "Turut mengundang", nama: "Keluarga Besar Bapak Suryo\nKeluarga Besar Ibu Ratna", ...base },
  render: AlsoInviting,
};

/* ---------------- DressCode ---------------- */
export interface DressCodeProps extends BaseProps {
  judul: string;
  isi: string;
  warna: { warna: string; nama: string }[];
  contoh: string;
}
function DressCode(p: DressCodeProps & { id: string }) {
  const swatches = (p.warna ?? []).filter((w) => has(w.warna));
  if (!has(p.isi) && !swatches.length && !has(p.contoh)) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Heading kicker="Dress code" title={p.judul} />
      {has(p.isi) ? <p className="leading-relaxed opacity-90">{p.isi}</p> : null}
      {swatches.length ? (
        <ul className="mt-8 flex flex-wrap justify-center gap-5">
          {swatches.map((w, i) => (
            <li key={i} className="flex flex-col items-center gap-2">
              <span className="block size-12 rounded-full" style={{ background: w.warna, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12), 0 6px 14px -8px rgba(0,0,0,.4)" }} />
              {has(w.nama) ? <span className="text-xs opacity-70">{w.nama}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {has(p.contoh) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.contoh} alt="" className="mx-auto mt-8 max-h-80 w-auto" style={{ borderRadius: "var(--radius)" }} />
      ) : null}
    </Section>
  );
}
export const dressCodeConfig: ComponentConfig<DressCodeProps> = {
  label: "Busana (dress code)",
  fields: withBase({
    judul: { type: "text", label: "Judul" },
    isi: { type: "textarea", label: "Keterangan" },
    warna: {
      type: "array",
      label: "Palet warna",
      arrayFields: { warna: colorField("Warna"), nama: { type: "text", label: "Nama warna" } },
      defaultItemProps: { warna: "#c9b79c", nama: "" },
      getItemSummary: (w) => w.nama || w.warna,
      max: 8,
    },
    contoh: imageField("Contoh busana (opsional)"),
  }),
  defaultProps: {
    judul: "Nuansa yang kami harapkan",
    isi: "Kami akan senang bila tamu mengenakan warna lembut berikut.",
    warna: [
      { warna: "#d8c3a5", nama: "Pasir" },
      { warna: "#9aa58a", nama: "Sage" },
      { warna: "#b98b73", nama: "Tanah liat" },
    ],
    contoh: "",
    ...base,
  },
  render: DressCode,
};
