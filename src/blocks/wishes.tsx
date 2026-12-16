"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { runtimeOf, useLook } from "./context";
import { t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, Heading, Section, withBase } from "./common";

export interface WishesProps extends BaseProps {
  pembuka: string;
  judul: string;
  bolehKirim: boolean;
  tampilan: "daftar" | "kartu";
}

interface WishItem {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

const SAMPLE: WishItem[] = [
  { id: "a", name: "Rara", message: "Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.", createdAt: new Date().toISOString() },
  { id: "b", name: "Dimas & Ayu", message: "Bahagia selalu untuk kalian berdua.", createdAt: new Date().toISOString() },
];

function ago(iso: string, lang: "id" | "en") {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  const rtf = new Intl.RelativeTimeFormat(lang === "id" ? "id-ID" : "en-GB", { numeric: "auto" });
  if (s < 60) return rtf.format(-s, "second");
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  return rtf.format(-Math.round(s / 86400), "day");
}

function Wishes(p: WishesProps & { id: string; puck: PuckContext }) {
  const { lang } = useLook();
  const rt = runtimeOf(p.puck?.metadata);
  const preview = !rt.invitationId || !!p.puck?.isEditing;
  const [items, setItems] = useState<WishItem[]>(preview ? SAMPLE : []);
  const [name, setName] = useState(rt.guest?.name ?? "");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  useEffect(() => {
    if (preview || !rt.invitationId) return;
    let alive = true;
    const url = `/api/wishes?invitationId=${encodeURIComponent(rt.invitationId)}`;
    const tick = () =>
      fetch(url, { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<{ wishes: WishItem[] }>) : null))
        .then((j) => {
          if (alive && j) setItems(j.wishes);
        })
        .catch(() => undefined);
    void tick();
    const h = window.setInterval(tick, 20000);
    return () => {
      alive = false;
      window.clearInterval(h);
    };
  }, [preview, rt.invitationId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || !name.trim()) return;
    const optimistic: WishItem = { id: `tmp-${Date.now()}`, name, message, createdAt: new Date().toISOString() };
    if (preview) {
      setItems((x) => [optimistic, ...x]);
      setMessage("");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ invitationId: rt.invitationId, guestCode: rt.guest?.code ?? null, name, message }),
      });
      if (!res.ok) throw new Error();
      const { wish } = (await res.json()) as { wish: WishItem };
      setItems((x) => [wish, ...x]);
      setMessage("");
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi} wide>
      <Heading kicker={p.pembuka} title={p.judul} />
      {p.bolehKirim ? (
        <form onSubmit={submit} className="mx-auto mb-12 grid max-w-md gap-4 text-left">
          <input className="field" required maxLength={80} placeholder={t(lang, "name")} aria-label={t(lang, "name")} value={name} onChange={(e) => setName(e.target.value)} />
          <textarea className="field min-h-24 resize-y" required maxLength={500} placeholder={t(lang, "wishPlaceholder")} aria-label={t(lang, "wishPlaceholder")} value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className="btn btn-solid justify-self-center" disabled={state === "sending"}>
            {state === "sending" ? t(lang, "sending") : t(lang, "send")}
          </button>
          {state === "error" ? <p role="alert" className="text-center text-sm">{t(lang, "error")}</p> : null}
        </form>
      ) : null}
      {items.length === 0 ? (
        <p className="opacity-70">{t(lang, "noWishes")}</p>
      ) : (
        <ul className={p.tampilan === "kartu" ? "columns-1 gap-4 text-left sm:columns-2 [&>li]:mb-4 [&>li]:break-inside-avoid" : "mx-auto max-h-[32rem] max-w-md space-y-6 overflow-y-auto pr-1 text-left"}>
          <AnimatePresence initial={false}>
            {items.map((w) => (
              <motion.li
                key={w.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={p.tampilan === "kartu" ? "p-5" : "pb-6"}
                style={p.tampilan === "kartu" ? { background: "var(--c-surface)", borderRadius: "var(--radius)" } : { borderBottom: "1px solid var(--c-line)" }}
              >
                <p className="leading-relaxed">{w.message}</p>
                <p className="mt-3 text-sm">
                  <span className="font-medium">{w.name}</span> <span className="opacity-60">{ago(w.createdAt, lang)}</span>
                </p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Section>
  );
}

export const wishesConfig: ComponentConfig<WishesProps> = {
  label: "Ucapan dan doa",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    bolehKirim: { type: "radio", label: "Formulir ucapan", options: [{ label: "Tampilkan", value: true }, { label: "Hanya tampilkan ucapan", value: false }] },
    tampilan: { type: "radio", label: "Tampilan", options: [{ label: "Daftar", value: "daftar" }, { label: "Kartu", value: "kartu" }] },
  }),
  defaultProps: { pembuka: "Doa restu", judul: "Ucapan untuk kami", bolehKirim: true, tampilan: "daftar", gaya: defaultGaya, animasi: defaultAnimasi },
  render: Wishes,
};
