"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CalendarHeart, Gift, Heart, House, Images, MailCheck, MessageCircleHeart, Route, Video } from "lucide-react";
import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { runtimeOf, useLook } from "./context";

export const NAV_TYPES: Record<string, { id: string; en: string; Icon: typeof House }> = {
  Hero: { id: "Beranda", en: "Home", Icon: House },
  Couple: { id: "Mempelai", en: "Couple", Icon: Heart },
  LoveStory: { id: "Kisah", en: "Story", Icon: Route },
  Events: { id: "Acara", en: "Events", Icon: CalendarHeart },
  Gallery: { id: "Galeri", en: "Gallery", Icon: Images },
  LiveStream: { id: "Siaran", en: "Live", Icon: Video },
  Gift: { id: "Kado", en: "Gift", Icon: Gift },
  Rsvp: { id: "RSVP", en: "RSVP", Icon: MailCheck },
  Wishes: { id: "Ucapan", en: "Wishes", Icon: MessageCircleHeart },
};

export interface BottomNavProps {
  maks: number;
}

function BottomNav({ maks, puck }: BottomNavProps & { puck: PuckContext }) {
  const { lang } = useLook();
  const rt = runtimeOf(puck?.metadata);
  const items = rt.sections.filter((s) => NAV_TYPES[s.type]).slice(0, Math.max(3, Math.min(6, Number(maks) || 5)));
  const [active, setActive] = useState<string | null>(null);
  const editing = !!puck?.isEditing;

  useEffect(() => {
    if (editing) return;
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [editing, items]);

  if (items.length < 2) {
    return editing ? <div className="mx-auto my-3 w-fit rounded-full border border-dashed px-4 py-2 text-xs opacity-60">Navigasi bawah muncul setelah ada dua bagian atau lebih</div> : <></>;
  }

  return (
    <nav
      aria-label="Navigasi undangan"
      className={editing ? "relative mx-auto my-4 w-fit" : "fixed inset-x-0 bottom-3 z-40 mx-auto w-fit max-w-[calc(100%-1.5rem)]"}
    >
      <ul
        className="flex items-center gap-1 px-2 py-1.5 backdrop-blur-md"
        style={{ background: "color-mix(in srgb, var(--c-bg) 82%, transparent)", borderRadius: 999, boxShadow: "0 10px 30px -12px rgba(0,0,0,.35), inset 0 0 0 1px var(--c-line)" }}
      >
        {items.map((it) => {
          const meta = NAV_TYPES[it.type];
          const on = active === it.id;
          return (
            <li key={it.id} className="relative">
              {on ? (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full" style={{ background: "var(--c-ink)" }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              ) : null}
              <a
                href={`#${it.id}`}
                aria-current={on ? "true" : undefined}
                className="relative flex items-center gap-1.5 rounded-full px-3 py-2 text-xs transition-colors"
                style={{ color: on ? "var(--c-bg)" : "var(--c-ink)" }}
              >
                <meta.Icon className="size-4" aria-hidden strokeWidth={1.6} />
                <span className={on ? "" : "sr-only sm:not-sr-only"}>{meta[lang]}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export const bottomNavConfig: ComponentConfig<BottomNavProps> = {
  label: "Navigasi bawah",
  fields: { maks: { type: "number", label: "Jumlah menu maksimal (3–6)", min: 3, max: 6 } },
  defaultProps: { maks: 5 },
  permissions: { duplicate: false },
  render: BottomNav,
};
