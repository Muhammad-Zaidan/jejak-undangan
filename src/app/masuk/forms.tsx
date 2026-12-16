"use client";

import { useActionState } from "react";
import { signInEmail, signInGoogle, signInLocal, type SignInState } from "../actions";

export function LocalForm({ lanjut }: { lanjut: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInLocal, {});
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="lanjut" value={lanjut} />
      <label className="ui-label">
        Kata sandi
        <input className="ui-input" type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error && <p role="alert" className="text-sm text-seal">{state.error}</p>}
      <button className="ui-btn ui-btn-seal h-11" disabled={pending}>
        {pending ? "Membuka..." : "Masuk"}
      </button>
    </form>
  );
}

export function EmailForm({ lanjut, google }: { lanjut: string; google: boolean }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInEmail, {});
  if (state.sent)
    return (
      <div className="rounded-xl bg-card p-5 shadow-[inset_0_0_0_1px_var(--color-rule)]">
        <p className="font-medium">Cek kotak masuk {state.sent}</p>
        <p className="mt-1 text-sm text-ink-2">Buka tautan dari kami di perangkat ini. Tautannya berlaku satu jam.</p>
      </div>
    );
  return (
    <div className="grid gap-5">
      <form action={action} className="grid gap-4">
        <input type="hidden" name="lanjut" value={lanjut} />
        <label className="ui-label">
          Email
          <input className="ui-input" type="email" name="email" autoComplete="email" placeholder="nama@contoh.com" required autoFocus />
        </label>
        {state.error && <p role="alert" className="text-sm text-seal">{state.error}</p>}
        <button className="ui-btn ui-btn-seal h-11" disabled={pending}>
          {pending ? "Mengirim..." : "Kirim tautan masuk"}
        </button>
      </form>
      {google && (
      <>
      <div className="flex items-center gap-3 text-sm text-ink-3">
        <span className="h-px flex-1 bg-rule" />
        atau
        <span className="h-px flex-1 bg-rule" />
      </div>
      <form action={signInGoogle}>
        <input type="hidden" name="lanjut" value={lanjut} />
        <button className="ui-btn h-11 w-full">
          <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.4 17.6 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" />
            <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.8-6z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-3.9-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" />
          </svg>
          Lanjut dengan Google
        </button>
      </form>
      </>
      )}
    </div>
  );
}
