import type { OrnamentId } from "@/theme/types";

const LEAF = "M0 0 C 3.5 -4.6 9.5 -5 14 0 C 9.5 5 3.5 4.6 0 0 Z";

function Leaf({ x, y, r, s = 1, filled = true }: { x: number; y: number; r: number; s?: number; filled?: boolean }) {
  return (
    <path
      d={LEAF}
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      fill={filled ? "currentColor" : "none"}
      fillOpacity={filled ? 0.85 : 0}
      stroke="currentColor"
      strokeWidth={0.6}
    />
  );
}

function BotanicalHalf() {
  return (
    <g>
      <path d="M118 20 C 98 21, 80 15, 58 18 C 44 20, 32 24, 14 21" fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" />
      <Leaf x={100} y={19.4} r={-160} s={0.9} />
      <Leaf x={98} y={20} r={150} s={0.75} filled={false} />
      <Leaf x={82} y={17.6} r={-150} s={1} filled={false} />
      <Leaf x={78} y={17.4} r={165} s={0.8} />
      <Leaf x={62} y={17.8} r={-140} s={0.85} />
      <Leaf x={56} y={18.6} r={160} s={0.95} filled={false} />
      <Leaf x={40} y={21} r={-170} s={0.7} />
      <Leaf x={34} y={22.2} r={150} s={0.65} filled={false} />
      <circle cx={14} cy={21} r={1.4} fill="currentColor" />
    </g>
  );
}

function WheatHalf() {
  const grains = [104, 94, 84, 74, 64, 54, 44];
  return (
    <g>
      <path d="M116 20 L 30 20" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" />
      {grains.map((x, i) => (
        <g key={x} opacity={1 - i * 0.07}>
          <ellipse cx={x} cy={15.5} rx={2.6} ry={5.4} transform={`rotate(-58 ${x} 15.5)`} fill="currentColor" fillOpacity={0.8} />
          <ellipse cx={x} cy={24.5} rx={2.6} ry={5.4} transform={`rotate(58 ${x} 24.5)`} fill="currentColor" fillOpacity={0.55} />
        </g>
      ))}
      <path d="M30 20 C 24 18, 20 14, 18 9 M30 20 C 24 22, 20 26, 18 31" fill="none" stroke="currentColor" strokeWidth={0.6} />
    </g>
  );
}

function DecoHalf() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={0.8}>
      <path d="M108 20 H 20" />
      <path d="M108 16 H 46 M108 24 H 46" strokeOpacity={0.5} />
      <path d="M20 20 l -6 -6 l -6 6 l 6 6 z" />
      <circle cx={30} cy={20} r={1.2} fill="currentColor" />
    </g>
  );
}

function Center({ kind }: { kind: OrnamentId }) {
  if (kind === "deco")
    return (
      <g fill="none" stroke="currentColor" strokeWidth={0.9}>
        <path d="M120 8 L 132 20 L 120 32 L 108 20 Z" />
        <path d="M120 13 L 127 20 L 120 27 L 113 20 Z" fill="currentColor" fillOpacity={0.85} />
      </g>
    );
  if (kind === "wheat")
    return <circle cx={120} cy={20} r={3} fill="currentColor" />;
  return (
    <g fill="currentColor">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={120} cy={15.4} rx={2.4} ry={4.4} transform={`rotate(${a} 120 20)`} fillOpacity={0.75} />
      ))}
      <circle cx={120} cy={20} r={1.8} fill="var(--c-bg, #fff)" />
    </g>
  );
}

export function Ornament({ kind, className }: { kind: OrnamentId; className?: string }) {
  if (kind === "none") return null;
  const Half = kind === "wheat" ? WheatHalf : kind === "deco" ? DecoHalf : BotanicalHalf;
  return (
    <svg viewBox="0 0 240 40" className={className} aria-hidden="true" style={{ color: "var(--c-accent)" }}>
      <Half />
      <g transform="translate(240 0) scale(-1 1)">
        <Half />
      </g>
      <Center kind={kind} />
    </svg>
  );
}

/** Corner sprig used to frame cards and the cover. */
export function CornerSprig({ kind, className }: { kind: OrnamentId; className?: string }) {
  if (kind === "none") return null;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" style={{ color: "var(--c-accent)" }}>
      {kind === "deco" ? (
        <g fill="none" stroke="currentColor" strokeWidth={0.8}>
          <path d="M4 116 V 4 H 116" />
          <path d="M12 116 V 12 H 116" strokeOpacity={0.5} />
          <path d="M4 4 L 26 26" />
          <path d="M26 26 l -5 0 l 5 -5 z" fill="currentColor" />
        </g>
      ) : (
        <g transform="rotate(45 60 60) translate(-60 40)">
          {kind === "wheat" ? <WheatHalf /> : <BotanicalHalf />}
        </g>
      )}
    </svg>
  );
}
