"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentConfig } from "@puckeditor/core";
import { RevealItem } from "@/motion/Reveal";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, imageField, Section, withBase } from "./common";

interface Photo {
  foto: string;
  keterangan: string;
}

export interface GalleryProps extends BaseProps {
  pembuka: string;
  judul: string;
  tata: "kisi" | "mozaik" | "geser";
  foto: Photo[];
}

function Lightbox({ photos, index, onClose, onMove }: { photos: Photo[]; index: number; onClose: () => void; onMove: (d: number) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, onMove]);
  const p = photos[index];
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Foto"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/92 p-4 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.img
          key={p.foto}
          src={p.foto}
          alt={p.keterangan}
          className="max-h-[80svh] max-w-full object-contain"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => e.stopPropagation()}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) onMove(1);
            if (info.offset.x > 60) onMove(-1);
          }}
        />
      </AnimatePresence>
      {has(p.keterangan) ? <p className="mt-4 text-sm opacity-80">{p.keterangan}</p> : null}
      <div className="mt-5 flex items-center gap-6 text-sm" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => onMove(-1)} aria-label="Foto sebelumnya" className="px-3 py-2">‹</button>
        <span className="tabular-nums opacity-70">{index + 1} / {photos.length}</span>
        <button type="button" onClick={() => onMove(1)} aria-label="Foto berikutnya" className="px-3 py-2">›</button>
        <button type="button" onClick={onClose} className="px-3 py-2 underline underline-offset-4">Tutup</button>
      </div>
    </motion.div>
  );
}

function Gallery(p: GalleryProps & { id: string }) {
  const photos = (p.foto ?? []).filter((f) => has(f.foto));
  const [open, setOpen] = useState<number | null>(null);
  const move = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + photos.length) % photos.length)), [photos.length]);
  const close = useCallback(() => setOpen(null), []);
  if (!photos.length) return <></>;

  const tile = (f: Photo, i: number, cls: string) => (
    <RevealItem key={i} className={cls}>
      <button type="button" onClick={() => setOpen(i)} className="group block size-full overflow-hidden" style={{ borderRadius: "var(--radius)" }} aria-label={f.keterangan || `Buka foto ${i + 1}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={f.foto} alt={f.keterangan} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
      </button>
    </RevealItem>
  );

  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} stagger={0.06} wide>
      <Heading kicker={p.pembuka} title={p.judul} />
      {p.tata === "geser" ? (
        <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-4 [scrollbar-width:none]">
          {photos.map((f, i) => tile(f, i, "aspect-[3/4] w-[72%] shrink-0 snap-center sm:w-[44%]"))}
        </div>
      ) : p.tata === "mozaik" ? (
        <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
          {photos.map((f, i) => tile(f, i, i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/5]"))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((f, i) => tile(f, i, i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"))}
        </div>
      )}
      <AnimatePresence>{open != null ? <Lightbox photos={photos} index={open} onClose={close} onMove={move} /> : null}</AnimatePresence>
    </Section>
  );
}

export const galleryConfig: ComponentConfig<GalleryProps> = {
  label: "Galeri",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    tata: {
      type: "radio",
      label: "Tata letak",
      options: [
        { label: "Kisi", value: "kisi" },
        { label: "Mozaik", value: "mozaik" },
        { label: "Geser", value: "geser" },
      ],
    },
    foto: {
      type: "array",
      label: "Foto",
      arrayFields: { foto: imageField("Foto"), keterangan: { type: "text", label: "Keterangan" } },
      defaultItemProps: { foto: "", keterangan: "" },
      getItemSummary: (f, i) => f.keterangan || `Foto ${(i ?? 0) + 1}`,
      max: 40,
    },
  }),
  defaultProps: { pembuka: "Potret", judul: "Cerita dalam bingkai", tata: "kisi", foto: [], gaya: defaultGaya, animasi: defaultAnimasi },
  render: Gallery,
};
