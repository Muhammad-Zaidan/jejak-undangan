"use client";

import { useState, useTransition } from "react";
import { deleteInvitation } from "../actions";

/** Two presses, the second one names what goes. No modal for a single destructive action. */
export function DeleteButton({ id, title }: { id: string; title: string }) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (!armed)
    return (
      <button type="button" className="ui-btn ui-btn-quiet h-9 text-ink-3" onClick={() => setArmed(true)}>
        Hapus
      </button>
    );
  return (
    <span className="flex items-center gap-2" role="group" aria-label={`Hapus ${title}`}>
      <button
        type="button"
        className="ui-btn ui-btn-seal h-9"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await deleteInvitation(id);
            if (!r.ok) setError(r.error);
          })
        }
      >
        {pending ? "Menghapus..." : "Hapus beserta tamu dan ucapan"}
      </button>
      <button type="button" className="ui-btn ui-btn-quiet h-9" onClick={() => setArmed(false)}>
        Batal
      </button>
      {error && <span className="text-sm text-seal">{error}</span>}
    </span>
  );
}
