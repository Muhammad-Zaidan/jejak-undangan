"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentConfig } from "@puckeditor/core";
import { useLook } from "./context";
import { formatDate } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, imageField, Section, withBase } from "./common";
import { Ornament } from "./ornaments";
import { RevealItem } from "@/motion/Reveal";

export interface HeroProps extends BaseProps {
  tata: "penuh" | "lengkung" | "teks";
  pembuka: string;
  nama: string;
  tanggal: string;
  kota: string;
  media: string;
}

function Media({ src, className = "" }: { src: string; className?: string }) {
  const reduce = useReducedMotion();
  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(src);
  if (isVideo)
    return <video src={src} autoPlay muted loop playsInline className={`size-full object-cover ${className}`} aria-hidden />;
  return (
    <motion.img
      src={src}
      alt=""
      className={`size-full object-cover ${className}`}
      initial={reduce ? undefined : { scale: 1.12 }}
      animate={reduce ? undefined : { scale: 1 }}
      transition={{ duration: 14, ease: "easeOut" }}
    />
  );
}

export function Hero(p: HeroProps & { id: string }) {
  const { lang, theme } = useLook();
  const date = has(p.tanggal) ? formatDate(p.tanggal, lang) : "";

  if (p.tata === "penuh" && has(p.media)) {
    return (
      <section id={p.id} className="relative flex min-h-[100svh] items-end overflow-hidden text-white">
        <div className="absolute inset-0 -z-10">
          <Media src={p.media} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        </div>
        <Section gaya={{ ...p.gaya, latar: "bg" }} animasi={p.animasi} stagger={0.15} className="w-full !bg-transparent" innerClassName="pb-6">
          <RevealItem><p className="script text-4xl">{p.pembuka}</p></RevealItem>
          <RevealItem><h1 className="display mt-2 text-6xl leading-[0.98] sm:text-7xl">{p.nama}</h1></RevealItem>
          {date ? <RevealItem><p className="mt-5 text-sm tracking-[0.12em]">{date}{has(p.kota) ? `, ${p.kota}` : ""}</p></RevealItem> : null}
        </Section>
      </section>
    );
  }

  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.14} className="min-h-[90svh] content-center">
      {p.tata === "lengkung" && has(p.media) ? (
        <RevealItem className="mx-auto mb-10 aspect-[3/4] w-[min(70vw,300px)] overflow-hidden" style={{ borderRadius: "999px 999px var(--radius) var(--radius)" }}>
          <Media src={p.media} />
        </RevealItem>
      ) : (
        <RevealItem><Ornament kind={theme.ornament} className="mx-auto mb-8 w-56" /></RevealItem>
      )}
      <RevealItem><p className="script text-4xl opacity-80">{p.pembuka}</p></RevealItem>
      <RevealItem><h1 className="display mt-2 text-6xl leading-[0.98] sm:text-7xl">{p.nama}</h1></RevealItem>
      {date ? (
        <RevealItem>
          <p className="mt-6 text-sm tracking-[0.12em] opacity-80">
            {date}
            {has(p.kota) ? <><br />{p.kota}</> : null}
          </p>
        </RevealItem>
      ) : null}
    </Section>
  );
}

export const heroConfig: ComponentConfig<HeroProps> = {
  label: "Pembuka (hero)",
  fields: withBase({
    tata: {
      type: "radio",
      label: "Tata letak",
      options: [
        { label: "Foto penuh", value: "penuh" },
        { label: "Bingkai lengkung", value: "lengkung" },
        { label: "Hanya teks", value: "teks" },
      ],
    },
    pembuka: { type: "text", label: "Kalimat pembuka" },
    nama: { type: "text", label: "Nama mempelai" },
    tanggal: { type: "text", label: "Tanggal (YYYY-MM-DD)" },
    kota: { type: "text", label: "Kota" },
    media: imageField("Foto atau video", "image/*,video/*"),
  }),
  defaultProps: {
    tata: "lengkung",
    pembuka: "Kami akan menikah",
    nama: "Nadia & Fawwaz",
    tanggal: "2027-06-12",
    kota: "Yogyakarta",
    media: "",
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: Hero,
};
