"use client";

import { useRef, useState } from "react";

/** URL input with upload + preview, used as a Puck custom field. */
export function ImageInput({
  value,
  onChange,
  readOnly,
  accept = "image/*",
  id,
}: {
  value: string | undefined;
  onChange: (v: string) => void;
  readOnly?: boolean;
  accept?: string;
  id?: string;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const isVideo = accept.startsWith("video") || /\.(mp4|webm|mov)(\?|$)/i.test(value ?? "");
  const isAudio = accept.startsWith("audio");

  async function upload(f: File) {
    setState("busy");
    try {
      const body = new FormData();
      body.append("file", f);
      const res = await fetch("/api/upload", { method: "POST", body });
      if (!res.ok) throw new Error(await res.text());
      const { url } = (await res.json()) as { url: string };
      onChange(url);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {value && !isAudio ? (
        isVideo ? (
          <video src={value} muted style={{ width: "100%", borderRadius: 6, maxHeight: 140, objectFit: "cover" }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" style={{ width: "100%", borderRadius: 6, maxHeight: 140, objectFit: "cover", background: "#eee" }} />
        )
      ) : null}
      <input
        id={id}
        type="url"
        placeholder="https://… atau unggah"
        value={value ?? ""}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: "8px 10px", border: "1px solid #ccc", borderRadius: 6, font: "inherit", fontSize: 13 }}
      />
      {!readOnly && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12 }}>
          <button
            type="button"
            onClick={() => file.current?.click()}
            disabled={state === "busy"}
            style={{ padding: "6px 10px", border: "1px solid #bbb", borderRadius: 6, background: "#fff", cursor: "pointer" }}
          >
            {state === "busy" ? "Mengunggah…" : "Unggah berkas"}
          </button>
          {value ? (
            <button type="button" onClick={() => onChange("")} style={{ background: "none", border: 0, color: "#8a3b2b", cursor: "pointer" }}>
              Hapus
            </button>
          ) : null}
          {state === "error" ? <span style={{ color: "#8a3b2b" }}>Unggahan gagal. Coba berkas yang lebih kecil.</span> : null}
          <input
            ref={file}
            type="file"
            accept={accept}
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
        </div>
      )}
    </div>
  );
}

export function ColorInput({ value, onChange, readOnly }: { value: string; onChange: (v: string) => void; readOnly?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input type="color" value={value || "#000000"} disabled={readOnly} onChange={(e) => onChange(e.target.value)} style={{ width: 36, height: 28, border: 0, padding: 0, background: "none" }} />
      <input
        value={value ?? ""}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        style={{ flex: 1, padding: "6px 8px", border: "1px solid #ccc", borderRadius: 6, fontFamily: "ui-monospace, monospace", fontSize: 12 }}
      />
    </div>
  );
}
