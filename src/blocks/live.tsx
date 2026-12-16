"use client";

import type { ComponentConfig } from "@puckeditor/core";
import { useLook } from "./context";
import { formatDate, t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, Section, withBase } from "./common";

export interface LiveStreamProps extends BaseProps {
  pembuka: string;
  judul: string;
  platform: string;
  tautan: string;
  tanggal: string;
  jam: string;
  keterangan: string;
}

function LiveStream(p: LiveStreamProps & { id: string }) {
  const { lang } = useLook();
  if (!has(p.tautan)) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Heading kicker={p.pembuka} title={p.judul} />
      {has(p.keterangan) ? <p className="leading-relaxed opacity-85">{p.keterangan}</p> : null}
      {has(p.tanggal) ? (
        <p className="mt-5 text-sm opacity-80">
          {formatDate(p.tanggal, lang)}
          {has(p.jam) ? `, ${p.jam}` : ""}
          {has(p.platform) ? <><br />{p.platform}</> : null}
        </p>
      ) : null}
      <a className="btn btn-solid mt-8" href={p.tautan} target="_blank" rel="noopener noreferrer">
        <span aria-hidden className="size-2 animate-pulse rounded-full bg-current" />
        {t(lang, "watch")}
      </a>
    </Section>
  );
}

export const liveStreamConfig: ComponentConfig<LiveStreamProps> = {
  label: "Siaran langsung",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    platform: { type: "text", label: "Platform (mis. YouTube, Instagram)" },
    tautan: { type: "text", label: "Tautan siaran" },
    tanggal: { type: "text", label: "Tanggal (YYYY-MM-DD)" },
    jam: { type: "text", label: "Jam" },
    keterangan: { type: "textarea", label: "Keterangan" },
  }),
  defaultProps: {
    pembuka: "Dari jauh",
    judul: "Saksikan secara daring",
    platform: "YouTube",
    tautan: "",
    tanggal: "2027-06-12",
    jam: "08:00 WIB",
    keterangan: "Bagi keluarga dan sahabat yang berhalangan hadir, akad nikah kami siarkan langsung.",
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: LiveStream,
};
