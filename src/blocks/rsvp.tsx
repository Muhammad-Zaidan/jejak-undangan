"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import QRCode from "qrcode";
import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { runtimeOf, useLook } from "./context";
import { formatDate, t } from "./i18n";
import { type BaseProps, defaultAnimasi, defaultGaya, has, Heading, Section, withBase } from "./common";

export interface RsvpProps extends BaseProps {
  pembuka: string;
  judul: string;
  pengantar: string;
  batas: string;
  maksOrang: number;
  tanyaPesan: boolean;
  tampilkanQr: boolean;
}

type Attendance = "hadir" | "tidak" | "ragu";

export function CheckinPass({ token, name }: { token: string; name: string }) {
  const { lang } = useLook();
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(token, { margin: 1, width: 320, color: { dark: "#111111", light: "#ffffff" } }).then(setSrc).catch(() => setSrc(null));
  }, [token]);
  return (
    <div className="mx-auto mt-8 w-64 bg-white p-5 text-center text-[#111]" style={{ borderRadius: "var(--radius)", boxShadow: "0 20px 40px -28px rgba(0,0,0,.5)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt={`Kode masuk untuk ${name}`} className="mx-auto w-48" /> : <div className="mx-auto size-48 animate-pulse bg-neutral-100" />}
      <p className="mt-3 font-medium">{name}</p>
      <p className="mt-1 text-xs opacity-60">{t(lang, "checkinPass")}</p>
    </div>
  );
}

function Rsvp(p: RsvpProps & { id: string; puck: PuckContext }) {
  const { lang } = useLook();
  const rt = runtimeOf(p.puck?.metadata);
  const [name, setName] = useState(rt.guest?.name ?? "");
  const [attendance, setAttendance] = useState<Attendance>("hadir");
  const [pax, setPax] = useState(1);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const max = Math.max(1, Number(p.maksOrang) || 2);
  const preview = !rt.invitationId || !!p.puck?.isEditing;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (preview) return setState("done");
    setState("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ invitationId: rt.invitationId, guestCode: rt.guest?.code ?? null, name, attendance, pax: attendance === "tidak" ? 0 : pax, message }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
    } catch {
      setState("error");
    }
  }

  const opts: { v: Attendance; k: "attend" | "notAttend" | "maybe" }[] = [
    { v: "hadir", k: "attend" },
    { v: "tidak", k: "notAttend" },
    { v: "ragu", k: "maybe" },
  ];

  return (
    <Section id={p.id} gaya={p.gaya} animasi={p.animasi}>
      <Heading kicker={p.pembuka} title={p.judul} />
      {has(p.pengantar) ? <p className="mb-2 leading-relaxed opacity-85">{p.pengantar}</p> : null}
      {has(p.batas) ? <p className="mb-8 text-sm opacity-70">{lang === "id" ? "Mohon konfirmasi sebelum" : "Kindly reply by"} {formatDate(p.batas, lang)}</p> : null}

      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="display text-2xl">{t(lang, "rsvpThanks")}</p>
            {p.tampilkanQr && attendance !== "tidak" && rt.guest?.qrToken ? <CheckinPass token={rt.guest.qrToken} name={rt.guest.name} /> : null}
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} className="mx-auto grid max-w-sm gap-6 text-left" exit={{ opacity: 0, y: -8 }}>
            <label className="grid gap-1 text-sm">
              <span className="opacity-75">{t(lang, "name")}</span>
              <input className="field" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <fieldset>
              <legend className="mb-3 text-sm opacity-75">{lang === "id" ? "Kehadiran" : "Attendance"}</legend>
              <div className="grid grid-cols-3 gap-2">
                {opts.map((o) => (
                  <label
                    key={o.v}
                    className="cursor-pointer px-2 py-3 text-center text-sm transition-colors has-[:checked]:bg-[var(--c-ink)] has-[:checked]:text-[var(--c-bg)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2"
                    style={{ boxShadow: "inset 0 0 0 1px var(--c-line)", borderRadius: "var(--radius)" }}
                  >
                    <input type="radio" name="attendance" value={o.v} checked={attendance === o.v} onChange={() => setAttendance(o.v)} className="sr-only" />
                    {t(lang, o.k)}
                  </label>
                ))}
              </div>
            </fieldset>
            {attendance !== "tidak" ? (
              <label className="grid gap-1 text-sm">
                <span className="opacity-75">{t(lang, "pax")}</span>
                <select className="field" value={pax} onChange={(e) => setPax(Number(e.target.value))}>
                  {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {p.tanyaPesan ? (
              <label className="grid gap-1 text-sm">
                <span className="opacity-75">{t(lang, "message")}</span>
                <textarea className="field min-h-24 resize-y" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} />
              </label>
            ) : null}
            <button type="submit" className="btn btn-solid justify-self-center" disabled={state === "sending"}>
              {state === "sending" ? t(lang, "sending") : t(lang, "send")}
            </button>
            {state === "error" ? <p role="alert" className="text-center text-sm">{t(lang, "error")}</p> : null}
          </motion.form>
        )}
      </AnimatePresence>
    </Section>
  );
}

export const rsvpConfig: ComponentConfig<RsvpProps> = {
  label: "Konfirmasi hadir (RSVP)",
  fields: withBase({
    pembuka: { type: "text", label: "Kalimat kecil di atas" },
    judul: { type: "text", label: "Judul" },
    pengantar: { type: "textarea", label: "Pengantar" },
    batas: { type: "text", label: "Batas konfirmasi (YYYY-MM-DD)" },
    maksOrang: { type: "number", label: "Maksimal orang per tamu", min: 1, max: 10 },
    tanyaPesan: { type: "radio", label: "Kolom pesan", options: [{ label: "Tampilkan", value: true }, { label: "Sembunyikan", value: false }] },
    tampilkanQr: {
      type: "radio",
      label: "Kode QR masuk setelah konfirmasi",
      options: [{ label: "Tampilkan", value: true }, { label: "Sembunyikan", value: false }],
    },
  }),
  defaultProps: {
    pembuka: "Konfirmasi",
    judul: "Apakah Anda akan hadir?",
    pengantar: "Bantu kami menyiapkan tempat terbaik untuk Anda.",
    batas: "",
    maksOrang: 2,
    tanyaPesan: true,
    tampilkanQr: true,
    gaya: defaultGaya,
    animasi: defaultAnimasi,
  },
  render: Rsvp,
};
