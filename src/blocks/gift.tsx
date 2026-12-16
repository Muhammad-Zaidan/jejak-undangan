"use client";

import { useState } from "react";
import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { useLook } from "./context";
import { t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, imageField, Section, withBase } from "./common";

interface Account {
  bank: string;
  nomor: string;
  atasNama: string;
}

export interface GiftProps extends BaseProps {
  pembuka: string;
  judul: string;
  pengantar: string;
  rekening: Account[];
  qris: string;
  alamat: string;
}

function CopyButton({ text }: { text: string }) {
  const { lang } = useLook();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="text-xs underline decoration-1 underline-offset-4"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1800);
        });
      }}
    >
      <span aria-live="polite">{done ? t(lang, "copied") : t(lang, "copy")}</span>
    </button>
  );
}

function Card({ a }: { a: Account }) {
  return (
    <RevealItem
      className="relative overflow-hidden px-6 py-6 text-left"
      style={{
        background: "linear-gradient(135deg, color-mix(in srgb, var(--c-accent) 92%, white), color-mix(in srgb, var(--c-accent) 75%, black))",
        color: "var(--c-accentInk)",
        borderRadius: "calc(var(--radius) + 6px)",
        boxShadow: "0 18px 40px -24px color-mix(in srgb, var(--c-accent) 80%, black)",
      }}
    >
      <span aria-hidden className="absolute -right-10 -top-10 size-36 rounded-full opacity-15" style={{ background: "currentColor" }} />
      <div className="flex items-start justify-between">
        <p className="display text-xl">{a.bank}</p>
        <span aria-hidden className="h-7 w-10 rounded-[5px] opacity-80" style={{ background: "linear-gradient(135deg,#e9d8a6,#b99a5b)" }} />
      </div>
      <p className="mt-6 font-mono text-xl tracking-[0.12em] tabular-nums">{a.nomor}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p className="text-sm opacity-90">{a.atasNama}</p>
        <CopyButton text={a.nomor.replace(/\s+/g, "")} />
      </div>
    </RevealItem>
  );
}

function Gift(p: GiftProps & { id: string }) {
  const accounts = (p.rekening ?? []).filter((a) => has(a.nomor));
  if (!accounts.length && !has(p.qris) && !has(p.alamat)) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.12}>
      <Heading kicker={p.pembuka} title={p.judul} />
      {has(p.pengantar) ? <p className="mb-10 leading-relaxed opacity-85">{p.pengantar}</p> : null}
      <div className="mx-auto grid max-w-sm gap-5">
        {accounts.map((a, i) => (
          <Card key={i} a={a} />
        ))}
        {has(p.qris) ? (
          <RevealItem className="mx-auto w-56 bg-white p-4" style={{ borderRadius: "var(--radius)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.qris} alt="Kode QRIS" className="w-full" />
          </RevealItem>
        ) : null}
        {has(p.alamat) ? (
          <RevealItem className="px-6 py-6" style={{ boxShadow: "inset 0 0 0 1px var(--c-line)", borderRadius: "var(--radius)" }}>
            <p className="whitespace-pre-line text-sm leading-relaxed">{p.alamat}</p>
            <div className="mt-3">
              <CopyButton text={p.alamat} />
            </div>
          </RevealItem>
        ) : null}
      </div>
    </Section>
  );
}

export const giftConfig: ComponentConfig<GiftProps> = {
  label: "Kado digital",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    pengantar: { type: "textarea", label: "Pengantar" },
    rekening: {
      type: "array",
      label: "Rekening atau dompet digital",
      arrayFields: {
        bank: { type: "text", label: "Bank / dompet" },
        nomor: { type: "text", label: "Nomor" },
        atasNama: { type: "text", label: "Atas nama" },
      },
      defaultItemProps: { bank: "", nomor: "", atasNama: "" },
      getItemSummary: (a) => a.bank || "Rekening",
      max: 6,
    },
    qris: imageField("Gambar QRIS (opsional)"),
    alamat: { type: "textarea", label: "Alamat kirim kado (opsional)" },
  }),
  defaultProps: {
    pembuka: "Tanda kasih",
    judul: "Kado digital",
    pengantar: "Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, Anda dapat mengirimkannya melalui:",
    rekening: [{ bank: "BCA", nomor: "1234 5678 90", atasNama: "Nadia Kirana Putri" }],
    qris: "",
    alamat: "",
    gaya: { ...defaultGaya, latar: "surface" },
    animasi: defaultAnimasi,
  },
  render: Gift,
};
