"use client";

import "@puckeditor/core/puck.css";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Puck, type Data } from "@puckeditor/core";
import { ArrowLeft, Check, CircleAlert, Eye, Loader2, Users, MessageSquareHeart } from "lucide-react";
import { normalizeDoc, puckConfig, sectionsOf } from "@/blocks/registry";
import { saveInvitation, setPublished } from "@/app/actions";
import { JejakMark } from "@/components/app/Brand";

type SaveState = { kind: "saved"; at: string } | { kind: "dirty" } | { kind: "saving" } | { kind: "error"; message: string };

const AUTOSAVE_MS = 1500;

const viewports = [
  { width: 390, height: "auto" as const, label: "Ponsel", icon: "Smartphone" as const },
  { width: 820, height: "auto" as const, label: "Tablet", icon: "Tablet" as const },
  { width: 1280, height: "auto" as const, label: "Layar lebar", icon: "Monitor" as const },
];

export function Editor(props: {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  updatedAt: string;
  doc: Data;
  watermarkUrl: string;
  fontClasses: string;
}) {
  const { id, slug, watermarkUrl, fontClasses } = props;
  const initial = useMemo(() => normalizeDoc(props.doc), [props.doc]);
  const [data, setData] = useState<Data>(initial);
  const [save, setSave] = useState<SaveState>({ kind: "saved", at: props.updatedAt });
  const [published, setPub] = useState(props.published);
  const [publishing, setPublishing] = useState(false);
  const latest = useRef<Data>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef<Promise<boolean> | null>(null);

  const flush = useCallback(async (): Promise<boolean> => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (inFlight.current) await inFlight.current;
    const doc = latest.current;
    setSave({ kind: "saving" });
    const run = saveInvitation(id, doc).then((r) => {
      if (latest.current !== doc && r.ok) {
        setSave({ kind: "dirty" });
        return true;
      }
      setSave(r.ok ? { kind: "saved", at: r.updatedAt } : { kind: "error", message: r.error });
      return r.ok;
    }, () => {
      setSave({ kind: "error", message: "Koneksi terputus. Perubahan masih di layar ini." });
      return false;
    });
    inFlight.current = run;
    const ok = await run;
    inFlight.current = null;
    return ok;
  }, [id]);

  const onChange = useCallback(
    (next: Data) => {
      latest.current = next;
      setData(next);
      setSave({ kind: "dirty" });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), AUTOSAVE_MS);
    },
    [flush],
  );

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (save.kind === "dirty" || save.kind === "saving" || save.kind === "error") e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save.kind]);

  const togglePublish = useCallback(async () => {
    setPublishing(true);
    const saved = await flush();
    if (saved) {
      const r = await setPublished(id, !published);
      if (r.ok) setPub(!published);
      else setSave({ kind: "error", message: r.error });
    }
    setPublishing(false);
  }, [flush, id, published]);

  const metadata = useMemo(
    () => ({ invitationId: id, slug, guest: null, sections: sectionsOf(data), watermarkUrl }),
    [id, slug, data, watermarkUrl],
  );

  const header = useCallback(
    ({ actions }: { actions: ReactNode; children: ReactNode }) => (
      <EditorBar
        id={id}
        slug={slug}
        title={(data.root?.props as { title?: string } | undefined)?.title || props.title}
        save={save}
        published={published}
        publishing={publishing}
        onPublish={togglePublish}
        onRetry={() => void flush()}
        puckActions={actions}
      />
    ),
    [id, slug, data.root?.props, props.title, save, published, publishing, togglePublish, flush],
  );

  const iframe = useCallback(
    ({ children, document }: { children: ReactNode; document?: Document }) => (
      <FontBridge doc={document} classes={fontClasses}>
        {children}
      </FontBridge>
    ),
    [fontClasses],
  );

  return (
    <div className="ju-editor h-dvh">
      <Puck
        config={puckConfig}
        data={initial}
        onChange={onChange}
        metadata={metadata}
        viewports={viewports}
        iframe={{ enabled: true, waitForStyles: true }}
        overrides={{ header, iframe, headerActions: () => <></> }}
        height="100dvh"
      />
    </div>
  );
}

/** next/font exposes each family as a class on <html>; the canvas iframe has its own <html>, so copy them across. */
function FontBridge({ doc, classes, children }: { doc?: Document; classes: string; children: ReactNode }) {
  useEffect(() => {
    if (!doc) return;
    const html = doc.documentElement;
    const list = classes.split(" ").filter(Boolean);
    html.classList.add(...list, "antialiased");
    return () => html.classList.remove(...list);
  }, [doc, classes]);
  return <>{children}</>;
}

function EditorBar(p: {
  id: string;
  slug: string;
  title: string;
  save: SaveState;
  published: boolean;
  publishing: boolean;
  onPublish: () => void;
  onRetry: () => void;
  puckActions: ReactNode;
}) {
  const live = p.published ? `/${p.slug}` : `/${p.slug}?pratinjau=1`;
  return (
    <header className="flex h-14 items-center gap-2 border-b border-rule bg-card px-3 sm:gap-3 sm:px-4" style={{ gridArea: "header" }}>
      <Link href="/dasbor" className="ui-btn ui-btn-quiet h-9 px-2.5" aria-label="Kembali ke dasbor">
        <ArrowLeft size={18} />
      </Link>
      <JejakMark className="size-6 text-ink" />
      <div className="min-w-0">
        <p className="truncate text-sm leading-tight font-semibold">{p.title}</p>
        <SaveLine save={p.save} onRetry={p.onRetry} />
      </div>
      <div className="flex-1" />
      <nav className="hidden items-center gap-1 md:flex">
        <Link href={`/edit/${p.id}/tamu`} className="ui-btn ui-btn-quiet h-9">
          <Users size={16} /> Tamu
        </Link>
        <Link href={`/edit/${p.id}/respon`} className="ui-btn ui-btn-quiet h-9">
          <MessageSquareHeart size={16} /> Respon
        </Link>
      </nav>
      <a href={live} target="_blank" rel="noreferrer" className="ui-btn h-9">
        <Eye size={16} />
        <span className="hidden sm:inline">Pratinjau</span>
      </a>
      <button type="button" className={`ui-btn h-9 ${p.published ? "" : "ui-btn-seal"}`} onClick={p.onPublish} disabled={p.publishing}>
        {p.publishing ? <Loader2 size={16} className="animate-spin" /> : null}
        {p.published ? "Jadikan draf" : "Terbitkan"}
      </button>
    </header>
  );
}

function SaveLine({ save, onRetry }: { save: SaveState; onRetry: () => void }) {
  if (save.kind === "error")
    return (
      <button type="button" onClick={onRetry} className="flex items-center gap-1 text-xs text-seal">
        <CircleAlert size={12} /> {save.message} Simpan ulang
      </button>
    );
  const text =
    save.kind === "saving" ? "Menyimpan..." : save.kind === "dirty" ? "Ada perubahan" : `Tersimpan ${clock(save.at)}`;
  return (
    <p className="flex items-center gap-1 text-xs text-ink-3" aria-live="polite">
      {save.kind === "saved" && <Check size={12} className="text-ok" />}
      {save.kind === "saving" && <Loader2 size={12} className="animate-spin" />}
      {text}
    </p>
  );
}

function clock(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
