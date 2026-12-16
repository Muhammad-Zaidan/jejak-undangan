import Link from "next/link";

/** Wax-seal mark: drawn on the envelope illustrations only. */
export function Seal({ size = 28, letter = "J" }: { size?: number; letter?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="shrink-0">
      <path
        d="M20 2.5c2.4 0 3.6 2 5.8 2.6 2.3.6 4.3-.6 6.2.8 1.9 1.4 1.6 3.7 2.8 5.7 1.2 2 3.5 2.6 3.9 5 .4 2.3-1.4 3.8-1.4 6.2 0 2.3 1.8 3.9 1.3 6.2-.5 2.3-2.8 2.9-4.1 4.8-1.3 1.9-1 4.3-3 5.6-1.9 1.3-4 .1-6.2.7-2.3.6-3.5 2.5-5.9 2.5s-3.6-1.9-5.9-2.5c-2.2-.6-4.3.6-6.2-.7-2-1.3-1.7-3.7-3-5.6-1.3-1.9-3.6-2.5-4.1-4.8-.5-2.3 1.3-3.9 1.3-6.2 0-2.4-1.8-3.9-1.4-6.2.4-2.4 2.7-3 3.9-5 1.2-2 .9-4.3 2.8-5.7 1.9-1.4 3.9-.2 6.2-.8C16.4 4.5 17.6 2.5 20 2.5Z"
        fill="var(--color-seal)"
      />
      <circle cx="20" cy="20" r="11.5" fill="none" stroke="#fff7f2" strokeOpacity=".35" strokeWidth="1" />
      <text x="20" y="25.2" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff7f2" style={{ fontFamily: "var(--font-app)" }}>
        {letter}
      </text>
    </svg>
  );
}

/** The Jejak wordmark (public/brand/jejak-word.png), drawn in the current text colour, with its red dot over the K. */
export function JejakLogo({ className = "h-5" }: { className?: string }) {
  return (
    <span role="img" aria-label="Jejak" className={`jj-logo ${className}`}>
      <span className="jj-word" aria-hidden />
      <span className="jj-dot" aria-hidden />
    </span>
  );
}

/** The J and its dot, for tight spots like the editor bar. */
export function JejakMark({ className = "size-7" }: { className?: string }) {
  return (
    <span role="img" aria-label="Jejak" className={`jj-mark ${className}`}>
      <span className="jj-j" aria-hidden />
      <span className="jj-dot" aria-hidden />
    </span>
  );
}

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Jejak Undangan, halaman depan">
      <JejakLogo className="h-[1.15rem]" />
      <span aria-hidden className="h-4 w-px bg-rule" />
      <span className="text-[1.02rem] font-medium tracking-[-0.01em] text-ink-2">Undangan</span>
    </Link>
  );
}
