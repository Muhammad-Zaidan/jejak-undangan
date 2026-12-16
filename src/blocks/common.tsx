"use client";

import type { CSSProperties, ReactNode } from "react";
import type { CustomField, Field, ObjectField } from "@puckeditor/core";
import type { RevealPreset } from "@/theme/types";
import { Reveal } from "@/motion/Reveal";
import { revealOptions } from "@/motion/presets";
import { ColorInput, ImageInput } from "@/editor/ImageField";
import { useLook } from "./context";

/* ---------------- shared prop shapes ---------------- */

export interface Gaya {
  latar: "bg" | "surface" | "accent" | "image";
  gambarLatar: string;
  gelap: number;
  jarak: "rapat" | "normal" | "lega";
  rata: "tengah" | "kiri";
}

export interface Animasi {
  preset: RevealPreset | "ikut-tema";
  jeda: number;
  durasi: number;
}

export interface BaseProps {
  gaya: Gaya;
  animasi: Animasi;
}

export const defaultGaya: Gaya = { latar: "bg", gambarLatar: "", gelap: 45, jarak: "normal", rata: "tengah" };
export const defaultAnimasi: Animasi = { preset: "ikut-tema", jeda: 0, durasi: 0.9 };

/* ---------------- field builders ---------------- */

export function imageField(label: string, accept = "image/*"): CustomField<string> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, id }) => (
      <ImageInput id={id} value={value} onChange={onChange} readOnly={readOnly} accept={accept} />
    ),
  };
}

export function colorField(label: string): CustomField<string> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly }) => <ColorInput value={value} onChange={onChange} readOnly={readOnly} />,
  };
}

export const gayaField: ObjectField<Gaya> = {
  type: "object",
  label: "Gaya",
  objectFields: {
    latar: {
      type: "select",
      label: "Latar",
      options: [
        { label: "Kertas", value: "bg" },
        { label: "Kertas kedua", value: "surface" },
        { label: "Warna aksen", value: "accent" },
        { label: "Foto", value: "image" },
      ],
    },
    gambarLatar: imageField("Foto latar (jika latar = Foto)"),
    gelap: { type: "number", label: "Gelapkan foto (0–90)", min: 0, max: 90 },
    jarak: {
      type: "radio",
      label: "Ruang",
      options: [
        { label: "Rapat", value: "rapat" },
        { label: "Normal", value: "normal" },
        { label: "Lega", value: "lega" },
      ],
    },
    rata: {
      type: "radio",
      label: "Perataan",
      options: [
        { label: "Tengah", value: "tengah" },
        { label: "Kiri", value: "kiri" },
      ],
    },
  },
};

export const animasiField: ObjectField<Animasi> = {
  type: "object",
  label: "Animasi",
  objectFields: {
    preset: {
      type: "select",
      label: "Masuk dengan",
      options: [{ value: "ikut-tema", label: "Ikuti tema" }, ...revealOptions],
    },
    jeda: { type: "number", label: "Jeda (detik)", min: 0, max: 3, step: 0.1 },
    durasi: { type: "number", label: "Durasi (detik)", min: 0.2, max: 3, step: 0.1 },
  },
};

/** Content fields first, then the two shared groups. */
export function withBase<T extends Record<string, Field>>(fields: T) {
  return { ...fields, gaya: gayaField, animasi: animasiField };
}

/* ---------------- runtime helpers ---------------- */

export function useReveal(animasi: Partial<Animasi> | undefined) {
  const { theme } = useLook();
  const a = { ...defaultAnimasi, ...(animasi ?? {}) };
  const preset: RevealPreset = a.preset === "ikut-tema" || !a.preset ? theme.transition : a.preset;
  return { preset, delay: Number(a.jeda) || 0, duration: Number(a.durasi) || 0.9 };
}

const PAD: Record<Gaya["jarak"], string> = {
  rapat: "py-12",
  normal: "py-20 sm:py-24",
  lega: "py-28 sm:py-36",
};

/**
 * Every content block sits in a Section: it carries the nav anchor id, the
 * background treatment and the block's reveal.
 */
export function Section({
  id,
  gaya,
  animasi,
  children,
  className = "",
  innerClassName = "",
  stagger = 0,
  wide = false,
  label,
}: {
  id?: string;
  gaya?: Partial<Gaya>;
  animasi?: Partial<Animasi>;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  stagger?: number;
  wide?: boolean;
  label?: string;
}) {
  const g = { ...defaultGaya, ...(gaya ?? {}) };
  const r = useReveal(animasi);
  const useImage = g.latar === "image" && !!g.gambarLatar;
  const onDark = g.latar === "accent" || useImage;

  const style: CSSProperties = {};
  if (g.latar === "surface") style.background = "var(--c-surface)";
  if (g.latar === "accent") {
    style.background = "var(--c-accent)";
    style.color = "var(--c-accentInk)";
  }
  if (useImage) style.color = "#fff";

  return (
    <section
      id={id}
      aria-label={label}
      data-on-dark={onDark ? "" : undefined}
      className={`relative overflow-hidden px-6 ${PAD[g.jarak] ?? PAD.normal} ${className}`}
      style={style}
    >
      {useImage ? (
        <>
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: `url("${g.gambarLatar}")` }}
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-black" style={{ opacity: Math.min(90, Math.max(0, Number(g.gelap) || 0)) / 100 }} />
        </>
      ) : null}
      <Reveal
        preset={r.preset}
        delay={r.delay}
        duration={r.duration}
        stagger={stagger}
        className={`mx-auto ${wide ? "max-w-3xl" : "max-w-xl"} ${g.rata === "kiri" ? "text-left" : "text-center"} ${innerClassName}`}
      >
        {children}
      </Reveal>
    </section>
  );
}

/** Section heading: a small kicker in the script face over a display title. */
export function Heading({ kicker, title, className = "" }: { kicker?: string; title?: string; className?: string }) {
  if (!kicker && !title) return null;
  return (
    <header className={`mb-10 ${className}`}>
      {kicker ? <p className="script text-3xl leading-none opacity-80 sm:text-4xl">{kicker}</p> : null}
      {title ? <h2 className="display mt-2 text-4xl leading-[1.05] sm:text-5xl">{title}</h2> : null}
    </header>
  );
}

export const has = (v: unknown): boolean =>
  typeof v === "string" ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : v != null;
