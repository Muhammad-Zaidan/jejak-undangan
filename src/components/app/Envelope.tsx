import type { Palette } from "@/theme/types";

/** A closed envelope drawn in an invitation's own palette, sealed with its initials. */
export function Envelope({ palette, initials, className = "" }: { palette: Palette; initials: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label={`Amplop ${initials}`}>
      <rect width="320" height="200" rx="5" fill={palette.surface} />
      <path d="M0 200 L132 96 M320 200 L188 96" stroke={palette.ink} strokeOpacity=".08" strokeWidth="1.5" fill="none" />
      <path d="M0 5 Q0 0 5 0 H315 Q320 0 320 5 L160 112 Z" fill={palette.bg} />
      <path d="M0 5 L160 112 L320 5" fill="none" stroke={palette.ink} strokeOpacity=".1" strokeWidth="1.5" />
      <circle cx="160" cy="110" r="24" fill={palette.accent} />
      <circle cx="160" cy="110" r="17" fill="none" stroke={palette.accentInk} strokeOpacity=".35" />
      <text x="160" y="116" textAnchor="middle" fontSize="16" fontWeight="600" letterSpacing="1" fill={palette.accentInk} style={{ fontFamily: "var(--font-app)" }}>
        {initials}
      </text>
    </svg>
  );
}
