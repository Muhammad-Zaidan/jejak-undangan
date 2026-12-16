"use client";

import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, imageField, Section, withBase } from "./common";

interface Chapter {
  waktu: string;
  judul: string;
  cerita: string;
  foto: string;
}

export interface LoveStoryProps extends BaseProps {
  pembuka: string;
  judul: string;
  bab: Chapter[];
}

function LoveStory(p: LoveStoryProps & { id: string }) {
  const list = (p.bab ?? []).filter((c) => has(c.judul) || has(c.cerita));
  if (!list.length) return <></>;
  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.2} wide>
      <Heading kicker={p.pembuka} title={p.judul} />
      <ol className="relative mx-auto max-w-lg text-left">
        <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px" style={{ background: "var(--c-line)" }} />
        {list.map((c, i) => (
          <RevealItem key={i} className="relative pb-12 pl-10 last:pb-0">
            <li>
              <span aria-hidden className="absolute left-0 top-1.5 size-[15px] rounded-full" style={{ background: "var(--c-bg)", boxShadow: "inset 0 0 0 1.5px var(--c-accent)" }} />
              {has(c.waktu) ? <p className="text-sm" style={{ color: "var(--c-accent)" }}>{c.waktu}</p> : null}
              {has(c.judul) ? <h3 className="display mt-1 text-2xl">{c.judul}</h3> : null}
              {has(c.foto) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.foto} alt="" loading="lazy" className="mt-4 aspect-[4/3] w-full object-cover" style={{ borderRadius: "var(--radius)" }} />
              ) : null}
              {has(c.cerita) ? <p className="mt-3 leading-relaxed opacity-85">{c.cerita}</p> : null}
            </li>
          </RevealItem>
        ))}
      </ol>
    </Section>
  );
}

export const loveStoryConfig: ComponentConfig<LoveStoryProps> = {
  label: "Kisah cinta",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    bab: {
      type: "array",
      label: "Bab cerita",
      arrayFields: {
        waktu: { type: "text", label: "Waktu (mis. Maret 2021)" },
        judul: { type: "text", label: "Judul" },
        cerita: { type: "textarea", label: "Cerita" },
        foto: imageField("Foto (opsional)"),
      },
      defaultItemProps: { waktu: "", judul: "", cerita: "", foto: "" },
      getItemSummary: (c) => c.judul || c.waktu || "Bab",
      max: 10,
    },
  }),
  defaultProps: {
    pembuka: "Perjalanan",
    judul: "Bagaimana kami bertemu",
    bab: [
      { waktu: "Agustus 2021", judul: "Perkenalan", cerita: "Kami pertama kali bertemu di sebuah kelas fotografi akhir pekan.", foto: "" },
      { waktu: "Februari 2024", judul: "Lamaran", cerita: "Di hadapan kedua keluarga, kami sepakat melangkah bersama.", foto: "" },
    ],
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: LoveStory,
};
