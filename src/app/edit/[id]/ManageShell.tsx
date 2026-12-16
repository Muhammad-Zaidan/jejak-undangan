import type { ReactNode } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/app/AppHeader";
import type { User } from "@/lib/auth";

const TABS = [
  { key: "editor", label: "Editor", href: (id: string) => `/edit/${id}` },
  { key: "tamu", label: "Tamu", href: (id: string) => `/edit/${id}/tamu` },
  { key: "respon", label: "Respon", href: (id: string) => `/edit/${id}/respon` },
  { key: "checkin", label: "Check-in", href: (id: string) => `/checkin/${id}` },
] as const;

export function ManageShell({
  user,
  id,
  active,
  title,
  sub,
  actions,
  children,
}: {
  user: User;
  id: string;
  active: (typeof TABS)[number]["key"];
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pt-8">
          <div className="min-w-0">
            <Link href="/dasbor" className="text-sm text-ink-3 hover:text-ink">Undanganmu</Link>
            <h1 className="mt-1 truncate text-[1.9rem] leading-tight font-semibold tracking-[-0.025em]">{title}</h1>
            {sub && <p className="mt-1 text-ink-2">{sub}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        <nav className="mt-6 flex gap-1 border-b border-rule" aria-label="Bagian undangan">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href(id)}
              aria-current={t.key === active ? "page" : undefined}
              className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium ${
                t.key === active ? "border-seal text-ink" : "border-transparent text-ink-3 hover:text-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="pt-8">{children}</div>
      </main>
    </>
  );
}
