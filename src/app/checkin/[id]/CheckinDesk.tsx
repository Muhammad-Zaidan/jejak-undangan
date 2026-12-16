"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Camera, CameraOff, Search } from "lucide-react";
import { checkInAction } from "@/app/actions";

interface G {
  name: string;
  group: string | null;
  token: string;
  checkedInAt: string | null;
}

type Outcome = { kind: "welcome" | "again"; name: string; group: string | null; at: string } | { kind: "error"; message: string };

const clock = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

export function CheckinDesk({ id, guests: initial }: { id: string; guests: G[] }) {
  const [guests, setGuests] = useState(initial);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [, start] = useTransition();
  const last = useRef<{ token: string; t: number } | null>(null);
  const arrived = guests.filter((g) => g.checkedInAt).length;

  const submit = useCallback(
    (token: string) => {
      const now = Date.now();
      if (last.current && last.current.token === token && now - last.current.t < 4000) return; // same QR still in frame
      last.current = { token, t: now };
      start(async () => {
        const r = await checkInAction(id, token);
        if (!r.ok) {
          setOutcome({ kind: "error", message: r.error });
          return;
        }
        setOutcome({ kind: r.already ? "again" : "welcome", name: r.name, group: r.group, at: r.at });
        setGuests((list) => list.map((g) => (g.token === token.trim() ? { ...g, checkedInAt: g.checkedInAt ?? r.at } : g)));
        if (!r.already) navigator.vibrate?.(60);
      });
    },
    [id],
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div className="grid content-start gap-4">
        <Scanner onScan={submit} />
        <Result outcome={outcome} />
      </div>
      <div>
        <p className="text-sm text-ink-2">
          <span className="text-[2rem] leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">{arrived}</span> dari {guests.length} tamu bernama sudah datang
        </p>
        <ManualList guests={guests} onPick={(g) => submit(g.token)} />
      </div>
    </div>
  );
}

function Result({ outcome }: { outcome: Outcome | null }) {
  if (!outcome)
    return <p className="rounded-2xl bg-card px-5 py-4 text-sm text-ink-3 shadow-[inset_0_0_0_1px_var(--color-rule)]">Hasil pindaian muncul di sini.</p>;
  if (outcome.kind === "error")
    return (
      <div role="alert" className="rounded-2xl bg-seal px-5 py-4 text-[#fff7f2]">
        <p className="font-semibold">Tidak dikenali</p>
        <p className="text-sm opacity-90">{outcome.message}</p>
      </div>
    );
  const welcome = outcome.kind === "welcome";
  return (
    <div role="status" className={`rounded-2xl px-5 py-4 ${welcome ? "bg-ok text-white" : "bg-brass/25 text-ink"}`}>
      <p className="text-sm opacity-85">{welcome ? "Selamat datang" : `Sudah check-in pukul ${clock(outcome.at)}`}</p>
      <p className="text-2xl leading-tight font-semibold tracking-[-0.02em]">{outcome.name}</p>
      {outcome.group && <p className="text-sm opacity-85">{outcome.group}</p>}
    </div>
  );
}

function Scanner({ onScan }: { onScan: (token: string) => void }) {
  const [on, setOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cb = useRef(onScan);
  useEffect(() => {
    cb.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!on) return;
    let stopped = false;
    let scanner: { stop(): Promise<void> } | null = null;
    import("html5-qrcode").then(async ({ Html5Qrcode }) => {
      if (stopped) return;
      const s = new Html5Qrcode("ju-scan", false);
      try {
        await s.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 240, height: 240 } }, (text) => cb.current(text), undefined);
        scanner = s;
        if (stopped) await s.stop();
      } catch {
        setError("Kamera tidak bisa dibuka. Izinkan akses kamera di peramban, atau cari nama tamu di daftar.");
        setOn(false);
      }
    });
    return () => {
      stopped = true;
      scanner?.stop().catch(() => {});
    };
  }, [on]);

  return (
    <div className="overflow-hidden rounded-2xl bg-ink text-card">
      <div id="ju-scan" className={`aspect-square w-full ${on ? "" : "hidden"}`} />
      {!on && (
        <div className="grid aspect-square place-items-center p-8 text-center">
          <div>
            <p className="text-lg font-semibold">Pindai QR tamu</p>
            <p className="mt-1 text-sm text-card/70">QR ada di undangan tamu setelah mereka mengonfirmasi hadir.</p>
            {error && <p className="mt-3 text-sm text-[#ffb3b8]">{error}</p>}
          </div>
        </div>
      )}
      <div className="flex justify-center border-t border-white/10 p-3">
        <button
          type="button"
          className={`ui-btn h-10 ${on ? "" : "ui-btn-seal"}`}
          onClick={() => {
            setError(null);
            setOn((v) => !v);
          }}
        >
          {on ? <CameraOff size={16} /> : <Camera size={16} />} {on ? "Matikan kamera" : "Nyalakan kamera"}
        </button>
      </div>
    </div>
  );
}

function ManualList({ guests, onPick }: { guests: G[]; onPick: (g: G) => void }) {
  const [q, setQ] = useState("");
  const shown = q.trim() ? guests.filter((g) => g.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 40) : [];
  return (
    <div className="mt-6">
      <label className="relative block">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
        <input className="ui-input pl-9" placeholder="Tamu lupa membawa QR? Cari namanya" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {shown.length > 0 && (
        <ul className="mt-3 divide-y divide-rule rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
          {shown.map((g) => (
            <li key={g.token} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{g.name}</p>
                <p className="text-sm text-ink-3">{g.checkedInAt ? `Datang pukul ${clock(g.checkedInAt)}` : g.group ?? "Belum datang"}</p>
              </div>
              {!g.checkedInAt && (
                <button type="button" className="ui-btn h-9" onClick={() => onPick(g)}>
                  Tandai datang
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {q.trim() && shown.length === 0 && <p className="mt-3 text-sm text-ink-3">Tidak ada tamu bernama itu.</p>}
    </div>
  );
}
