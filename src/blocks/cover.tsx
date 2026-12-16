"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { EASE } from "@/motion/presets";
import { OPEN_EVENT, runtimeOf, useLook } from "./context";
import { formatDate, t } from "./i18n";
import { has, imageField } from "./common";
import { CornerSprig, Ornament } from "./ornaments";

export interface CoverProps {
  gaya: "amplop" | "tirai" | "buku";
  pembuka: string;
  nama: string;
  tanggal: string;
  inisial: string;
  foto: string;
  tombol: string;
  tampilkanTamu: boolean;
}

type Phase = "closed" | "opening" | "open";

function GuestLine({ name, lang }: { name: string | null; lang: "id" | "en" }) {
  return (
    <div className="mt-8 text-center">
      <p className="text-sm opacity-70">{t(lang, "dear")}</p>
      <p className="display mt-1 text-2xl leading-tight">{name || t(lang, "guestFallback")}</p>
    </div>
  );
}

function Seal({ initials, onOpen, phase, label }: { initials: string; onOpen: () => void; phase: Phase; label: string }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className="relative grid size-20 place-items-center rounded-full outline-offset-4"
      style={{
        background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c-accent) 70%, white), var(--c-accent) 55%, color-mix(in srgb, var(--c-accent) 70%, black))",
        color: "var(--c-accentInk)",
        boxShadow: "0 6px 18px -6px color-mix(in srgb, var(--c-accent) 70%, black), inset 0 -3px 6px rgba(0,0,0,.25)",
      }}
      animate={phase === "opening" ? { scale: [1, 1.12, 0.6], rotate: [0, -8, 30], opacity: [1, 1, 0] } : { scale: 1 }}
      whileHover={phase === "closed" ? { scale: 1.05, rotate: -4 } : undefined}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <span aria-hidden className="absolute inset-1.5 rounded-full border border-current opacity-40" />
      <span className="display text-xl tracking-wide">{initials || "♡"}</span>
    </motion.button>
  );
}

/* ---------- envelope ---------- */
function Envelope({ p, phase, open, guest, lang }: { p: CoverProps; phase: Phase; open: () => void; guest: string | null; lang: "id" | "en" }) {
  const { theme } = useLook();
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 py-16">
      <p className="script text-3xl opacity-80">{p.pembuka}</p>
      <h1 className="display mt-2 text-center text-5xl leading-[1.02] sm:text-6xl">{p.nama}</h1>
      {has(p.tanggal) ? <p className="mt-3 text-sm tracking-wide opacity-70">{formatDate(p.tanggal, lang)}</p> : null}

      <div className="relative mt-10 w-[min(84vw,340px)]" style={{ perspective: 900 }}>
        {/* letter that rises out */}
        <motion.div
          aria-hidden
          className="absolute inset-x-4 top-3 h-[70%] overflow-hidden"
          style={{ background: "var(--c-bg)", borderRadius: "var(--radius)", boxShadow: "0 1px 0 var(--c-line)" }}
          animate={phase === "opening" ? { y: -70 } : { y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
        >
          {has(p.foto) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.foto} alt="" className="size-full object-cover" />
          ) : (
            <Ornament kind={theme.ornament} className="mx-auto mt-6 w-3/4" />
          )}
        </motion.div>
        {/* envelope body */}
        <div
          className="relative aspect-[1.45] w-full"
          style={{
            background: "var(--c-surface)",
            borderRadius: "var(--radius)",
            boxShadow: "0 30px 60px -30px rgba(0,0,0,.35), inset 0 0 0 1px var(--c-line)",
          }}
        >
          <svg viewBox="0 0 145 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            <path d="M0 100 L72.5 52 L145 100" fill="none" stroke="var(--c-line)" strokeWidth={0.6} />
            <path d="M0 0 L60 58 M145 0 L85 58" fill="none" stroke="var(--c-line)" strokeWidth={0.6} />
          </svg>
          <CornerSprig kind={theme.ornament} className="absolute bottom-1 left-1 w-14 opacity-70" />
        </div>
        {/* flap */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[62%] origin-top"
          style={{ transformStyle: "preserve-3d" }}
          animate={phase === "opening" ? { rotateX: 178 } : { rotateX: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <svg viewBox="0 0 145 62" preserveAspectRatio="none" className="size-full drop-shadow-sm" aria-hidden>
            <path d="M0 0 H145 L72.5 62 Z" fill="var(--c-surface)" stroke="var(--c-line)" strokeWidth={0.6} />
          </svg>
        </motion.div>
        <div className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2">
          <Seal initials={p.inisial} onOpen={open} phase={phase} label={p.tombol || t(lang, "open")} />
        </div>
      </div>

      {p.tampilkanTamu ? <GuestLine name={guest} lang={lang} /> : null}
      <button type="button" onClick={open} className="btn mt-8">
        {p.tombol || t(lang, "open")}
      </button>
    </div>
  );
}

/* ---------- curtain ---------- */
function Curtain({ p, phase, open, guest, lang }: { p: CoverProps; phase: Phase; open: () => void; guest: string | null; lang: "id" | "en" }) {
  const fabric = "repeating-linear-gradient(90deg, color-mix(in srgb, var(--c-accent) 92%, black) 0 14px, var(--c-accent) 14px 30px, color-mix(in srgb, var(--c-accent) 85%, white) 30px 34px, var(--c-accent) 34px 44px)";
  return (
    <div className="relative min-h-full overflow-hidden" style={{ color: "var(--c-accentInk)" }}>
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden
          className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0" : "right-0"}`}
          style={{ background: fabric, boxShadow: side === "left" ? "inset -30px 0 40px -20px rgba(0,0,0,.4)" : "inset 30px 0 40px -20px rgba(0,0,0,.4)" }}
          animate={phase === "opening" ? { x: side === "left" ? "-102%" : "102%", skewY: side === "left" ? -2 : 2 } : { x: 0 }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
      <motion.div
        className="relative flex min-h-full flex-col items-center justify-center px-6 py-16 text-center"
        animate={phase === "opening" ? { opacity: 0, scale: 0.97 } : { opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="rounded-full px-8 py-10" style={{ background: "color-mix(in srgb, var(--c-accent) 80%, black)" }}>
          <p className="script text-3xl">{p.pembuka}</p>
          <h1 className="display mt-2 text-5xl leading-[1.02]">{p.nama}</h1>
          {has(p.tanggal) ? <p className="mt-3 text-sm opacity-80">{formatDate(p.tanggal, lang)}</p> : null}
        </div>
        {p.tampilkanTamu ? <GuestLine name={guest} lang={lang} /> : null}
        <button type="button" onClick={open} className="btn mt-8" style={{ borderColor: "currentColor" }}>
          {p.tombol || t(lang, "open")}
        </button>
      </motion.div>
    </div>
  );
}

/* ---------- book ---------- */
function Book({ p, phase, open, guest, lang }: { p: CoverProps; phase: Phase; open: () => void; guest: string | null; lang: "id" | "en" }) {
  const { theme } = useLook();
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-12" style={{ perspective: 1400 }}>
      <motion.div
        className="relative w-[min(86vw,380px)] origin-left"
        style={{ transformStyle: "preserve-3d" }}
        animate={phase === "opening" ? { rotateY: -110, opacity: [1, 1, 0] } : { rotateY: 0 }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <div
          className="relative flex aspect-[3/4.2] flex-col items-center justify-center overflow-hidden px-8 text-center"
          style={{
            background: has(p.foto) ? undefined : "var(--c-surface)",
            borderRadius: "calc(var(--radius) * 0.5) var(--radius) var(--radius) calc(var(--radius) * 0.5)",
            boxShadow: "inset 10px 0 18px -10px rgba(0,0,0,.35), 0 30px 60px -28px rgba(0,0,0,.4), inset 0 0 0 1px var(--c-line)",
            color: has(p.foto) ? "#fff" : undefined,
          }}
        >
          {has(p.foto) ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.foto} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
            </>
          ) : (
            <CornerSprig kind={theme.ornament} className="absolute right-2 top-2 w-16 -scale-x-100 opacity-70" />
          )}
          <p className="script text-3xl opacity-90">{p.pembuka}</p>
          <h1 className="display mt-2 text-5xl leading-[1.02]">{p.nama}</h1>
          {has(p.tanggal) ? <p className="mt-3 text-sm opacity-80">{formatDate(p.tanggal, lang)}</p> : null}
          {p.tampilkanTamu ? <GuestLine name={guest} lang={lang} /> : null}
          <button type="button" onClick={open} className="btn mt-8" style={{ borderColor: "currentColor" }}>
            {p.tombol || t(lang, "open")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function Cover(props: CoverProps & { puck: PuckContext; id?: string }) {
  const { puck, ...p } = props;
  const { lang } = useLook();
  const runtime = runtimeOf(puck?.metadata);
  const reduce = useReducedMotion();
  const editing = !!puck?.isEditing;
  const [phase, setPhase] = useState<Phase>("closed");

  useEffect(() => {
    if (editing || phase === "open") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [editing, phase]);

  function open() {
    if (phase !== "closed") return;
    window.dispatchEvent(new Event(OPEN_EVENT));
    if (editing) return;
    if (reduce) return setPhase("open");
    setPhase("opening");
    window.setTimeout(() => setPhase("open"), 1150);
  }

  const guest = runtime.guest?.name ?? null;
  const View = p.gaya === "tirai" ? Curtain : p.gaya === "buku" ? Book : Envelope;
  const body = <View p={p} phase={editing ? "closed" : phase} open={open} guest={guest} lang={lang} />;

  if (editing) {
    return (
      <div className="relative min-h-[640px]" style={{ background: p.gaya === "tirai" ? undefined : "var(--c-bg)" }}>
        {body}
      </div>
    );
  }

  return (
    <AnimatePresence>
      {phase !== "open" ? (
        <motion.div
          key="cover"
          role="dialog"
          aria-modal="true"
          aria-label={p.nama}
          className="fixed inset-0 z-50 overflow-y-auto"
          style={{ background: "var(--c-bg)" }}
          exit={{ opacity: 0, y: "-6%", transition: { duration: 0.7, ease: EASE } }}
        >
          {body}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export const coverConfig: ComponentConfig<CoverProps> = {
  label: "Sampul",
  fields: {
    gaya: {
      type: "radio",
      label: "Cara membuka",
      options: [
        { label: "Amplop", value: "amplop" },
        { label: "Tirai", value: "tirai" },
        { label: "Buku", value: "buku" },
      ],
    },
    pembuka: { type: "text", label: "Kalimat pembuka" },
    nama: { type: "text", label: "Nama mempelai" },
    tanggal: { type: "text", label: "Tanggal (YYYY-MM-DD)" },
    inisial: { type: "text", label: "Inisial pada segel" },
    foto: imageField("Foto (opsional)"),
    tombol: { type: "text", label: "Tulisan tombol" },
    tampilkanTamu: {
      type: "radio",
      label: "Tampilkan nama tamu",
      options: [
        { label: "Ya", value: true },
        { label: "Tidak", value: false },
      ],
    },
  },
  defaultProps: {
    gaya: "amplop",
    pembuka: "Pernikahan",
    nama: "Nadia & Fawwaz",
    tanggal: "2027-06-12",
    inisial: "NF",
    foto: "",
    tombol: "Buka Undangan",
    tampilkanTamu: true,
  },
  permissions: { duplicate: false },
  render: Cover,
};
