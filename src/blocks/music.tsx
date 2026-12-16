"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { OPEN_EVENT } from "./context";
import { has, imageField } from "./common";

export interface MusicProps {
  lagu: string;
  judul: string;
  mulaiDetik: number;
}

export function Music({ lagu, judul, mulaiDetik, puck }: MusicProps & { puck: PuckContext }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();
  const editing = !!puck?.isEditing;

  useEffect(() => {
    if (editing || !has(lagu)) return;
    const start = () => {
      const a = audio.current;
      if (!a) return;
      if (mulaiDetik > 0 && a.currentTime < mulaiDetik) a.currentTime = mulaiDetik;
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };
    window.addEventListener(OPEN_EVENT, start);
    return () => window.removeEventListener(OPEN_EVENT, start);
  }, [editing, lagu, mulaiDetik]);

  if (!has(lagu)) {
    return editing ? (
      <div className="mx-auto my-4 w-fit rounded-full border border-dashed px-4 py-2 text-xs opacity-60">Musik: unggah lagu di panel kanan</div>
    ) : (
      <></>
    );
  }

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => undefined);
    else {
      a.pause();
      setPlaying(false);
    }
  }

  return (
    <div className={editing ? "relative mx-auto my-4 flex w-fit items-center gap-3" : "fixed bottom-24 right-4 z-40"}>
      <audio ref={audio} src={lagu} loop preload="none" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Jeda lagu ${judul}` : `Putar lagu ${judul}`}
        aria-pressed={playing}
        className="group relative grid size-12 place-items-center rounded-full shadow-lg"
        style={{ background: "var(--c-ink)", color: "var(--c-bg)" }}
      >
        <motion.span
          aria-hidden
          className="absolute inset-1 rounded-full"
          style={{ background: "repeating-radial-gradient(circle, transparent 0 2px, rgba(255,255,255,.08) 2px 3px)" }}
          animate={playing && !reduce ? { rotate: 360 } : { rotate: 0 }}
          transition={playing ? { repeat: Infinity, duration: 6, ease: "linear" } : { duration: 0.3 }}
        />
        <span aria-hidden className="relative size-3.5 rounded-full" style={{ background: "var(--c-accent)" }} />
        <span aria-hidden className="absolute -right-0.5 -top-0.5 text-[10px] leading-none">{playing ? "❚❚" : "▶"}</span>
      </button>
      {editing && has(judul) ? <span className="text-xs opacity-70">{judul}</span> : null}
    </div>
  );
}

export const musicConfig: ComponentConfig<MusicProps> = {
  label: "Musik latar",
  fields: {
    lagu: imageField("Berkas lagu (mp3)", "audio/*"),
    judul: { type: "text", label: "Judul lagu" },
    mulaiDetik: { type: "number", label: "Mulai dari detik ke", min: 0 },
  },
  defaultProps: { lagu: "", judul: "", mulaiDetik: 0 },
  render: Music,
};
