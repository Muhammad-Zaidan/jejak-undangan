"use client";

import { useEffect, useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Copy, Check, QrCode, Send, Trash2, Upload } from "lucide-react";
import { DEFAULT_WA_TEMPLATE, fillTemplate, waLink } from "@/lib/wa";
import { addGuestAction, deleteGuestAction, importGuestsAction } from "@/app/actions";

export interface GuestRow {
  id: string;
  name: string;
  phone: string | null;
  group: string | null;
  link: string;
  qrToken: string;
  openCount: number;
  checkedInAt: string | null;
  attendance: "hadir" | "tidak" | "ragu" | null;
  pax: number;
}

const ATTEND = { hadir: "Akan hadir", tidak: "Tidak hadir", ragu: "Masih ragu" } as const;

export function GuestManager({ id, rows, couple }: { id: string; rows: GuestRow[]; couple: string }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const groups = useMemo(() => [...new Set(rows.map((r) => r.group).filter((g): g is string => Boolean(g)))].sort(), [rows]);
  const shown = rows.filter(
    (r) => (!group || r.group === group) && (!query || r.name.toLowerCase().includes(query.toLowerCase()) || r.phone?.includes(query)),
  );
  const template = useWaTemplate(id);

  return (
    <div className="grid gap-10">
      <div className="grid gap-6 lg:grid-cols-2">
        <AddOne id={id} />
        <ImportMany id={id} />
      </div>

      <WaTemplateEditor template={template} couple={couple} />

      {rows.length > 0 && (
        <section aria-labelledby="daftar">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="daftar" className="mr-auto text-lg font-semibold tracking-[-0.01em]">Daftar tamu</h2>
            <input className="ui-input h-10 w-56" placeholder="Cari nama atau nomor" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari tamu" />
            {groups.length > 0 && (
              <select className="ui-input h-10 w-44" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Saring kelompok">
                <option value="">Semua kelompok</option>
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            )}
          </div>
          <ul className="mt-4 divide-y divide-rule rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
            {shown.map((r) => (
              <GuestItem key={r.id} id={id} row={r} message={fillTemplate(template.value, { nama: r.name, link: r.link, mempelai: couple })} />
            ))}
            {shown.length === 0 && <li className="px-5 py-6 text-sm text-ink-3">Tidak ada tamu yang cocok.</li>}
          </ul>
        </section>
      )}
    </div>
  );
}

function useWaTemplate(id: string) {
  const key = `ju-wa-${id}`;
  const [value, setValue] = useState(DEFAULT_WA_TEMPLATE);
  useEffect(() => {
    const saved = window.localStorage.getItem(key);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage once after mount
    if (saved) setValue(saved);
  }, [key]);
  return {
    value,
    set(v: string) {
      setValue(v);
      if (v === DEFAULT_WA_TEMPLATE) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, v);
    },
  };
}

function AddOne({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    start(async () => {
      const r = await addGuestAction(id, {
        name: String(data.get("name") ?? ""),
        phone: String(data.get("phone") ?? ""),
        group: String(data.get("group") ?? ""),
      });
      if (!r.ok) return setError(r.error);
      setError(null);
      form.reset();
      (form.elements.namedItem("name") as HTMLInputElement | null)?.focus();
      router.refresh();
    });
  }
  return (
    <form onSubmit={submit} className="rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] sm:p-6">
      <h2 className="text-lg font-semibold tracking-[-0.01em]">Tambah satu tamu</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="ui-label sm:col-span-2">
          Nama di undangan
          <input className="ui-input" name="name" placeholder="Bapak Hendra dan keluarga" required maxLength={120} />
        </label>
        <label className="ui-label">
          Nomor WhatsApp
          <input className="ui-input" name="phone" inputMode="tel" placeholder="0812 3456 7890" />
        </label>
        <label className="ui-label">
          Kelompok
          <input className="ui-input" name="group" placeholder="Keluarga, kantor, kampus" maxLength={60} />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-seal">{error}</p>}
      <button className="ui-btn ui-btn-seal mt-4" disabled={pending}>{pending ? "Menambahkan..." : "Tambah tamu"}</button>
    </form>
  );
}

function ImportMany({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();
  return (
    <form
      className="rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await importGuestsAction(id, text);
          setNote(r.ok ? { ok: true, text: `${r.added} tamu ditambahkan.` } : { ok: false, text: r.error });
          if (r.ok) {
            setText("");
            router.refresh();
          }
        });
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">Tempel atau unggah daftar</h2>
        <label className="ui-btn ui-btn-quiet h-9 cursor-pointer">
          <Upload size={16} /> Berkas CSV
          <input
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setText(await f.text());
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <p className="mt-1 text-sm text-ink-2">Satu tamu per baris: nama, nomor WhatsApp, kelompok. Bisa disalin langsung dari Excel atau Google Sheets.</p>
      <textarea
        className="ui-input mt-4 h-32 resize-y py-2.5 font-[inherit] leading-relaxed"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Bu Sri Wahyuni, 081234567890, Keluarga\nPak Dodi, 0857 1111 2222, Kantor"}
        aria-label="Daftar tamu"
      />
      {note && <p role="status" className={`mt-3 text-sm ${note.ok ? "text-ok" : "text-seal"}`}>{note.text}</p>}
      <button className="ui-btn ui-btn-seal mt-4" disabled={pending || !text.trim()}>{pending ? "Mengimpor..." : "Impor daftar"}</button>
    </form>
  );
}

function WaTemplateEditor({ template, couple }: { template: ReturnType<typeof useWaTemplate>; couple: string }) {
  return (
    <details className="group rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <span>
          <span className="block font-semibold">Pesan WhatsApp</span>
          <span className="block text-sm text-ink-2">Dikirim lewat tombol Kirim WA di tiap tamu. Disimpan di peramban ini.</span>
        </span>
        <span className="text-sm text-ink-3 group-open:hidden">Ubah</span>
      </summary>
      <div className="grid gap-4 border-t border-rule px-5 py-5 sm:px-6 lg:grid-cols-2">
        <label className="ui-label">
          Isi pesan
          <textarea className="ui-input h-64 resize-y py-2.5 leading-relaxed" value={template.value} onChange={(e) => template.set(e.target.value)} />
          <span className="text-xs text-ink-3">{"{nama}"} jadi nama tamu, {"{link}"} jadi tautan pribadinya, {"{mempelai}"} jadi {couple}.</span>
        </label>
        <div>
          <p className="ui-label">Contoh untuk Bu Sri</p>
          <p className="mt-1.5 rounded-xl rounded-tl-sm bg-[#dcf2d5] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-[#14261a]">
            {fillTemplate(template.value, { nama: "Bu Sri Wahyuni", link: "https://…/?to=ab12cd", mempelai: couple })}
          </p>
          {template.value !== DEFAULT_WA_TEMPLATE && (
            <button type="button" className="ui-btn ui-btn-quiet mt-3 h-9" onClick={() => template.set(DEFAULT_WA_TEMPLATE)}>
              Kembalikan pesan awal
            </button>
          )}
        </div>
      </div>
    </details>
  );
}

function GuestItem({ id, row, message }: { id: string; row: GuestRow; message: string }) {
  const [copied, setCopied] = useState(false);
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const status = row.checkedInAt
    ? { text: "Sudah datang", tone: "text-ok" }
    : row.attendance
      ? { text: `${ATTEND[row.attendance]}${row.attendance !== "tidak" && row.pax > 1 ? `, ${row.pax} orang` : ""}`, tone: row.attendance === "tidak" ? "text-ink-3" : "text-ink" }
      : row.openCount > 0
        ? { text: `Dibuka ${row.openCount} kali`, tone: "text-ink-2" }
        : { text: "Belum dibuka", tone: "text-ink-3" };

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <div className="min-w-0 flex-1 basis-56">
        <p className="truncate font-medium">
          {row.name}
          {row.group && <span className="ml-2 rounded-full bg-desk px-2 py-0.5 text-xs font-normal text-ink-2">{row.group}</span>}
        </p>
        <p className="text-sm text-ink-3">
          {row.phone ? `+${row.phone}` : "Tanpa nomor"} <span className={`ml-2 ${status.tone}`}>{status.text}</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <a href={waLink(row.phone, message)} target="_blank" rel="noreferrer" className="ui-btn h-9">
          <Send size={15} /> Kirim WA
        </a>
        <button
          type="button"
          className="ui-btn ui-btn-quiet h-9"
          onClick={async () => {
            await navigator.clipboard.writeText(row.link);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
        >
          {copied ? <Check size={15} className="text-ok" /> : <Copy size={15} />} {copied ? "Tersalin" : "Salin tautan"}
        </button>
        <button type="button" className="ui-btn ui-btn-quiet h-9" onClick={() => downloadTicket(row)} title="Unduh QR check-in">
          <QrCode size={15} /> QR
        </button>
        {armed ? (
          <>
            <button
              type="button"
              className="ui-btn ui-btn-seal h-9"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await deleteGuestAction(id, row.id);
                  router.refresh();
                })
              }
            >
              Hapus {row.name.split(" ")[0]}
            </button>
            <button type="button" className="ui-btn ui-btn-quiet h-9" onClick={() => setArmed(false)}>
              Batal
            </button>
          </>
        ) : (
          <button type="button" className="ui-btn ui-btn-quiet h-9 px-2.5 text-ink-3" onClick={() => setArmed(true)} aria-label={`Hapus ${row.name}`}>
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </li>
  );
}

/** A printable ticket: the check-in QR with the guest's name under it. */
async function downloadTicket(row: GuestRow) {
  const qr = await QRCode.toDataURL(row.qrToken, { margin: 1, width: 560, color: { dark: "#16201b", light: "#ffffff" } });
  const img = new Image();
  img.src = qr;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 780;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 40, 40, 560, 560);
  g.fillStyle = "#16201b";
  g.textAlign = "center";
  const font = getComputedStyle(document.body).fontFamily;
  g.font = `600 34px ${font}`;
  g.fillText(row.name.slice(0, 32), 320, 660);
  g.fillStyle = "#7b8781";
  g.font = `400 22px ${font}`;
  g.fillText(row.group ? `${row.group}. Tunjukkan di meja tamu.` : "Tunjukkan di meja tamu.", 320, 704);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `qr-${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tamu"}.png`;
  a.click();
}
