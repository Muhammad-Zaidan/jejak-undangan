"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Envelope } from "@/components/app/Envelope";
import type { Face } from "@/lib/face";
import { slugify } from "@/lib/slug";
import { createInvitation } from "../actions";

interface Choice {
  id: string;
  name: string;
  mood: string;
  face: Face;
}

export function NewInvitation({ templates, startOpen }: { templates: Choice[]; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [pick, setPick] = useState(templates[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const shownSlug = slugTouched ? slug : slugify(title);

  if (!open)
    return (
      <button type="button" className="ui-btn ui-btn-seal" onClick={() => setOpen(true)}>
        Buat undangan baru
      </button>
    );

  return (
    <form
      className="rounded-2xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)] sm:p-7"
      action={(form) =>
        start(async () => {
          setError(null);
          form.set("slug", shownSlug);
          const r = await createInvitation(form);
          if (r.ok) router.push(`/edit/${r.id}`);
          else setError(r.error);
        })
      }
    >
      <fieldset>
        <legend className="text-lg font-semibold tracking-[-0.01em]">Pilih template</legend>
        <p className="mt-1 text-sm text-ink-2">Semua bagian bisa diubah, ditambah, atau dibuang nanti di editor.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {templates.map((t) => {
            const on = t.id === pick;
            return (
              <label
                key={t.id}
                className={`relative cursor-pointer rounded-xl p-3 transition-shadow ${
                  on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-rule)] hover:shadow-[inset_0_0_0_1px_var(--color-ink-3)]"
                }`}
              >
                <input type="radio" name="templateId" value={t.id} checked={on} onChange={() => setPick(t.id)} className="sr-only" />
                <div className="rounded-lg p-4" style={{ background: t.face.palette.bg }}>
                  <Envelope palette={t.face.palette} initials={t.face.initials} className="w-full drop-shadow-[0_6px_10px_rgba(22,32,27,0.12)]" />
                </div>
                <span className="mt-3 block font-medium">{t.name}</span>
                <span className="block text-sm text-ink-3">{t.mood}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <label className="ui-label">
          Nama mempelai
          <input
            className="ui-input"
            name="title"
            placeholder="Nadia & Fawwaz"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
          />
        </label>
        <label className="ui-label">
          Alamat undangan
          <span className="flex items-center rounded-[0.6rem] bg-card shadow-[inset_0_0_0_1px_var(--color-rule)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            <span className="pl-3 text-ink-3">/</span>
            <input
              className="h-11 w-full bg-transparent pr-3 pl-0.5 outline-none"
              value={shownSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
              }}
              placeholder="nadia-fawwaz"
              maxLength={48}
              aria-describedby="slug-help"
            />
          </span>
          <span id="slug-help" className="text-xs text-ink-3">Huruf kecil, angka, dan tanda hubung. Bisa diganti nanti.</span>
        </label>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-seal">{error}</p>}
      <div className="mt-6 flex items-center gap-2">
        <button className="ui-btn ui-btn-seal" disabled={pending || !title.trim()}>
          {pending ? "Menyiapkan..." : "Buat dan buka editor"}
        </button>
        {!startOpen && (
          <button type="button" className="ui-btn ui-btn-quiet" onClick={() => setOpen(false)}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
