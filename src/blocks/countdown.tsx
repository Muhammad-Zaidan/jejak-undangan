"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentConfig } from "@puckeditor/core";
import { useLook } from "./context";
import { t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, Section, withBase } from "./common";

export interface CountdownProps extends BaseProps {
  pembuka: string;
  judul: string;
  waktu: string;
  acara: string;
  lokasi: string;
  tampilkanKalender: boolean;
}

export function parseLocal(s: string): Date | null {
  if (!s) return null;
  const d = new Date(s.length <= 10 ? `${s}T08:00:00` : s);
  return Number.isNaN(d.getTime()) ? null : d;
}

const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");
const gcal = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function calendarLink(title: string, start: Date, hours = 3, location = "") {
  const end = new Date(start.getTime() + hours * 3600_000);
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${gcal(start)}/${gcal(end)}`, location });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const subscribe = (cb: () => void) => {
  const h = window.setInterval(cb, 1000);
  return () => window.clearInterval(h);
};
/** Current time rounded to the second; null during server render so markup matches. */
function useSecond(): number | null {
  return useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 1000) * 1000, () => null);
}

function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="display relative h-[1.1em] overflow-hidden text-5xl tabular-nums sm:text-6xl" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            className="block"
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-xs opacity-70">{label}</span>
    </div>
  );
}

function Countdown(p: CountdownProps & { id: string }) {
  const { lang } = useLook();
  const target = parseLocal(p.waktu);
  const now = useSecond();

  if (!target) return <></>;
  const diff = now == null ? null : Math.max(0, target.getTime() - now);
  const parts =
    diff == null
      ? ["--", "--", "--", "--"]
      : [Math.floor(diff / 864e5), Math.floor(diff / 36e5) % 24, Math.floor(diff / 6e4) % 60, Math.floor(diff / 1e3) % 60].map(pad);
  const labels = [t(lang, "days"), t(lang, "hours"), t(lang, "minutes"), t(lang, "seconds")];

  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Heading kicker={p.pembuka} title={p.judul} />
      <div role="timer" aria-label={labels.map((l, i) => `${parts[i]} ${l}`).join(", ")} className="grid grid-cols-4 gap-2">
        {parts.map((v, i) => (
          <Digit key={i} value={v} label={labels[i]} />
        ))}
      </div>
      {p.tampilkanKalender ? (
        <a className="btn mt-10" href={calendarLink(p.acara || p.judul, target, 3, p.lokasi)} target="_blank" rel="noopener noreferrer">
          {t(lang, "saveDate")}
        </a>
      ) : null}
    </Section>
  );
}

export const countdownConfig: ComponentConfig<CountdownProps> = {
  label: "Hitung mundur",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    waktu: { type: "text", label: "Waktu acara (YYYY-MM-DDTHH:MM)" },
    acara: { type: "text", label: "Nama acara di kalender" },
    lokasi: { type: "text", label: "Lokasi di kalender" },
    tampilkanKalender: {
      type: "radio",
      label: "Tombol simpan ke kalender",
      options: [
        { label: "Tampilkan", value: true },
        { label: "Sembunyikan", value: false },
      ],
    },
  }),
  defaultProps: {
    pembuka: "Menuju hari bahagia",
    judul: "",
    waktu: "2027-06-12T09:00",
    acara: "Pernikahan Nadia & Fawwaz",
    lokasi: "",
    tampilkanKalender: true,
    gaya: { ...defaultGaya, latar: "surface" },
    animasi: defaultAnimasi,
  },
  render: Countdown,
};
