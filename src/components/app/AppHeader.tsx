import type { ReactNode } from "react";
import { Brand } from "./Brand";
import { supabaseEnabled } from "@/lib/supabase/server";
import { localPassword, type User } from "@/lib/auth";

export function AppHeader({ user, children }: { user: User; children?: ReactNode }) {
  const canSignOut = supabaseEnabled() || Boolean(localPassword());
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Brand href="/dasbor" />
        <div className="flex-1">{children}</div>
        {user.email && <span className="hidden text-sm text-ink-3 sm:inline">{user.email}</span>}
        {canSignOut && (
          <form action="/keluar" method="post">
            <button className="ui-btn ui-btn-quiet h-9 text-ink-2">Keluar</button>
          </form>
        )}
      </div>
    </header>
  );
}
