"use client";

import type { CSSProperties, ReactNode } from "react";
import type { RootConfig } from "@puckeditor/core";
import { fontOptions } from "@/theme/fonts";
import { themeToCssVars } from "@/theme/css";
import { themePresets, type ThemePresetId } from "@/theme/presets";
import type { FontId, Theme } from "@/theme/types";
import { revealOptions } from "@/motion/presets";
import { LookContext } from "./context";
import type { Lang } from "./i18n";
import { colorField, has, imageField } from "./common";

export interface RootProps {
  title: string;
  lang: Lang;
  presetTema: ThemePresetId | "kustom";
  theme: Theme;
  tataDesktop: "terbelah" | "tengah";
  fotoDesktop: string;
  namaDesktop: string;
}

export const defaultRootProps: RootProps = {
  title: "Undangan Pernikahan",
  lang: "id",
  presetTema: "cat-air",
  theme: themePresets["cat-air"] as Theme,
  tataDesktop: "terbelah",
  fotoDesktop: "",
  namaDesktop: "",
};

const fontSelect = (kind: "serif" | "sans" | "script" | "any", label: string) => ({
  type: "select" as const,
  label,
  options: fontOptions.filter((f) => kind === "any" || f.kind === kind || (kind === "serif" && f.kind === "sans")).map((f) => ({ label: f.label, value: f.id as FontId })),
});

export function InvitationShell({ theme, lang, children, desktop, photo, names }: { theme: Theme; lang: Lang; children: ReactNode; desktop: RootProps["tataDesktop"]; photo?: string; names?: string }) {
  const style = themeToCssVars(theme) as CSSProperties;
  const split = desktop === "terbelah";
  return (
    <LookContext.Provider value={{ theme, lang }}>
      <div lang={lang} className={`inv min-h-[100svh] ${theme.grain ? "grain" : ""}`} style={style}>
        {split ? (
          <div className="lg:grid lg:grid-cols-[1fr_minmax(0,480px)]">
            <aside aria-hidden className="sticky top-0 hidden h-[100svh] overflow-hidden lg:block" style={{ background: "var(--c-surface)" }}>
              {has(photo) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
              ) : null}
              <div className="absolute inset-0" style={{ background: has(photo) ? "linear-gradient(to top, rgba(0,0,0,.6), transparent 55%)" : undefined }} />
              {has(names) ? (
                <p className="display absolute bottom-14 left-14 right-14 text-6xl leading-none xl:text-7xl" style={{ color: has(photo) ? "#fff" : "var(--c-ink)" }}>
                  {names}
                </p>
              ) : null}
            </aside>
            <main className="relative min-h-[100svh] lg:shadow-[-30px_0_60px_-40px_rgba(0,0,0,.35)]">{children}</main>
          </div>
        ) : (
          <main className="mx-auto max-w-2xl">{children}</main>
        )}
      </div>
    </LookContext.Provider>
  );
}

export const rootConfig: RootConfig<RootProps> = {
  fields: {
    title: { type: "text", label: "Judul halaman (untuk pratinjau tautan)" },
    lang: { type: "radio", label: "Bahasa", options: [{ label: "Indonesia", value: "id" }, { label: "English", value: "en" }] },
    presetTema: {
      type: "select",
      label: "Tema",
      options: [
        { label: "Cat air", value: "cat-air" },
        { label: "Rustic", value: "rustic" },
        { label: "Modern", value: "modern" },
        { label: "Kustom (atur sendiri)", value: "kustom" },
      ],
    },
    theme: {
      type: "object",
      label: "Atur tema",
      objectFields: {
        palette: {
          type: "object",
          label: "Warna",
          objectFields: {
            bg: colorField("Kertas"),
            surface: colorField("Kertas kedua"),
            ink: colorField("Tinta"),
            muted: colorField("Tinta lembut"),
            accent: colorField("Aksen"),
            accentInk: colorField("Teks di atas aksen"),
            line: colorField("Garis"),
          },
        },
        fonts: {
          type: "object",
          label: "Huruf",
          objectFields: {
            display: fontSelect("serif", "Judul"),
            body: fontSelect("any", "Isi"),
            script: fontSelect("script", "Tulisan tangan"),
          },
        },
        ornament: {
          type: "select",
          label: "Ornamen",
          options: [
            { label: "Daun", value: "botanical" },
            { label: "Gandum", value: "wheat" },
            { label: "Art deco", value: "deco" },
            { label: "Tanpa ornamen", value: "none" },
          ],
        },
        radius: { type: "number", label: "Kelengkungan sudut (px)", min: 0, max: 32 },
        transition: { type: "select", label: "Animasi bawaan", options: revealOptions },
        grain: { type: "radio", label: "Tekstur kertas", options: [{ label: "Ya", value: true }, { label: "Tidak", value: false }] },
      },
    },
    tataDesktop: {
      type: "radio",
      label: "Tampilan di layar lebar",
      options: [
        { label: "Terbelah dengan foto", value: "terbelah" },
        { label: "Satu kolom di tengah", value: "tengah" },
      ],
    },
    fotoDesktop: imageField("Foto sisi kiri (layar lebar)"),
    namaDesktop: { type: "text", label: "Nama di sisi kiri" },
  },
  defaultProps: defaultRootProps,
  resolveData: (data, { changed }) => {
    const ch = changed as Partial<Record<keyof RootProps, boolean>>;
    const p = data.props as RootProps | undefined;
    if (p && ch.presetTema && p.presetTema !== "kustom") {
      return { ...data, props: { ...p, theme: structuredClone(themePresets[p.presetTema]) as Theme } };
    }
    if (p && ch.theme && p.presetTema !== "kustom") {
      return { ...data, props: { ...p, presetTema: "kustom" } };
    }
    return data;
  },
  render: ({ children, theme, lang, tataDesktop, fotoDesktop, namaDesktop }) => (
    <InvitationShell theme={theme ?? defaultRootProps.theme} lang={lang ?? "id"} desktop={tataDesktop ?? "terbelah"} photo={fotoDesktop} names={namaDesktop}>
      {children}
    </InvitationShell>
  ),
};
