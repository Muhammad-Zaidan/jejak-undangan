"use client";

import { useOptimistic, useTransition } from "react";
import { Eye, EyeOff } from "lucide-react";
import { hideWishAction } from "@/app/actions";

interface Item {
  id: string;
  name: string;
  message: string;
  hidden: boolean;
  when: string;
}

export function WishList({ id, wishes }: { id: string; wishes: Item[] }) {
  const [items, flip] = useOptimistic(wishes, (cur, wishId: string) => cur.map((w) => (w.id === wishId ? { ...w, hidden: !w.hidden } : w)));
  const [, start] = useTransition();
  if (items.length === 0) return <p className="mt-3 text-sm text-ink-3">Belum ada ucapan.</p>;
  return (
    <ul className="mt-4 grid gap-3">
      {items.map((w) => (
        <li key={w.id} className={`rounded-2xl px-5 py-4 shadow-[inset_0_0_0_1px_var(--color-rule)] ${w.hidden ? "bg-desk" : "bg-card"}`}>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className={`font-medium ${w.hidden ? "text-ink-3" : ""}`}>
                {w.name} <span className="ml-1 text-xs font-normal text-ink-3">{w.when}</span>
              </p>
              <p className={`mt-1 text-sm whitespace-pre-line ${w.hidden ? "text-ink-3 line-through decoration-ink-3/40" : "text-ink-2"}`}>{w.message}</p>
            </div>
            <button
              type="button"
              className="ui-btn ui-btn-quiet h-8 shrink-0 px-2.5 text-sm"
              onClick={() =>
                start(async () => {
                  flip(w.id);
                  await hideWishAction(id, w.id, !w.hidden);
                })
              }
            >
              {w.hidden ? <Eye size={15} /> : <EyeOff size={15} />} {w.hidden ? "Tampilkan" : "Sembunyikan"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
