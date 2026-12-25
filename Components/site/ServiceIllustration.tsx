// Flat illustrations for each service. They are drawn with theme colours, so they look right in light and dark mode.
type Props = { slug: string; className?: string };

const base = "h-full w-full";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 400 240" role="img" className={base} preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="240" className="fill-tint" />
      {children}
    </svg>
  );
}

function MobileErp() {
  return (
    <Frame>
      <circle cx="70" cy="60" r="28" className="fill-brand/10" />
      <circle cx="340" cy="190" r="36" className="fill-brand/10" />
      <rect x="150" y="20" width="100" height="200" rx="16" className="fill-surface stroke-ink/30" strokeWidth="3" />
      <rect x="190" y="26" width="20" height="4" rx="2" className="fill-ink/30" />
      <rect x="160" y="42" width="80" height="34" rx="8" className="fill-brand" />
      <rect x="168" y="50" width="30" height="5" rx="2" className="fill-white/70" />
      <rect x="168" y="60" width="50" height="8" rx="2" className="fill-white" />
      <rect x="160" y="84" width="37" height="30" rx="6" className="fill-soft" />
      <rect x="203" y="84" width="37" height="30" rx="6" className="fill-soft" />
      <rect x="166" y="92" width="20" height="4" rx="2" className="fill-ink/30" />
      <rect x="209" y="92" width="20" height="4" rx="2" className="fill-ink/30" />
      <rect x="166" y="101" width="24" height="6" rx="2" className="fill-brand" />
      <rect x="209" y="101" width="18" height="6" rx="2" className="fill-brand" />
      <rect x="160" y="122" width="80" height="62" rx="8" className="fill-soft" />
      <rect x="168" y="130" width="46" height="5" rx="2" className="fill-ink/40" />
      <rect x="168" y="140" width="64" height="4" rx="2" className="fill-ink/20" />
      <rect x="168" y="162" width="30" height="16" rx="8" className="fill-brand" />
      <rect x="204" y="162" width="28" height="16" rx="8" className="fill-surface stroke-line" />
      <rect x="160" y="192" width="80" height="18" rx="6" className="fill-soft" />
      <rect x="40" y="96" width="82" height="44" rx="10" className="fill-surface stroke-line" />
      <rect x="50" y="106" width="30" height="5" rx="2" className="fill-ink/40" />
      <path d="M50 128l12-10 10 6 12-12" className="fill-none stroke-brand" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="278" y="64" width="86" height="46" rx="10" className="fill-surface stroke-line" />
      <circle cx="298" cy="87" r="10" className="fill-brand" />
      <path d="M293 87l4 4 7-8" className="fill-none stroke-white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="314" y="79" width="40" height="5" rx="2" className="fill-ink/40" />
      <rect x="314" y="90" width="28" height="4" rx="2" className="fill-ink/20" />
    </Frame>
  );
}

function Pos() {
  return (
    <Frame>
      <rect x="110" y="40" width="180" height="116" rx="12" className="fill-surface stroke-ink/30" strokeWidth="3" />
      <rect x="122" y="52" width="104" height="92" rx="6" className="fill-soft" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="130" y={60 + i * 18} width="50" height="5" rx="2" className="fill-ink/40" />
          <rect x="190" y={60 + i * 18} width="28" height="5" rx="2" className="fill-ink/25" />
        </g>
      ))}
      <rect x="130" y="128" width="88" height="10" rx="3" className="fill-brand" />
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => <rect key={`${r}${c}`} x={236 + c * 26} y={54 + r * 28} width="22" height="22" rx="5" className={r === 2 && c === 1 ? "fill-brand" : "fill-soft"} />)
      )}
      <rect x="170" y="156" width="60" height="18" className="fill-ink/25" />
      <rect x="140" y="174" width="120" height="12" rx="6" className="fill-ink/30" />
      <rect x="298" y="120" width="56" height="66" rx="4" className="fill-surface stroke-line" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="306" y={130 + i * 12} width={i === 3 ? 20 : 40} height="4" rx="2" className="fill-ink/30" />)}
      <rect x="50" y="130" width="60" height="22" rx="6" className="fill-brand" />
      <path d="M62 141h36M68 136v10M78 136v10M86 136v10M94 136v10" className="stroke-white" strokeWidth="2" strokeLinecap="round" />
      <path d="M110 146c20 4 40 10 60 18" className="fill-none stroke-ink/25" strokeWidth="3" strokeLinecap="round" />
    </Frame>
  );
}

function Ai() {
  return (
    <Frame>
      <rect x="150" y="62" width="100" height="84" rx="22" className="fill-brand" />
      <line x1="200" y1="62" x2="200" y2="40" className="stroke-brand" strokeWidth="4" strokeLinecap="round" />
      <circle cx="200" cy="36" r="7" className="fill-brand" />
      <circle cx="176" cy="100" r="11" className="fill-white" />
      <circle cx="224" cy="100" r="11" className="fill-white" />
      <circle cx="176" cy="100" r="5" className="fill-brand-strong" />
      <circle cx="224" cy="100" r="5" className="fill-brand-strong" />
      <rect x="180" y="124" width="40" height="6" rx="3" className="fill-white/80" />
      <rect x="132" y="156" width="136" height="44" rx="12" className="fill-surface stroke-line" />
      <rect x="146" y="168" width="50" height="5" rx="2" className="fill-ink/40" />
      <rect x="146" y="180" width="86" height="4" rx="2" className="fill-ink/20" />
      <rect x="28" y="52" width="92" height="40" rx="12" className="fill-surface stroke-line" />
      <rect x="40" y="64" width="56" height="5" rx="2" className="fill-ink/40" />
      <rect x="40" y="75" width="38" height="4" rx="2" className="fill-ink/20" />
      <rect x="282" y="92" width="92" height="40" rx="12" className="fill-brand/15" />
      <path d="M296 112l6 6 12-12" className="fill-none stroke-brand" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="322" y="106" width="40" height="5" rx="2" className="fill-brand/60" />
      <path d="M120 78c10 0 16 4 30 12M282 112c-10 0-16 0-32-4" className="fill-none stroke-ink/25" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
    </Frame>
  );
}

function Saas() {
  return (
    <Frame>
      <rect x="56" y="30" width="288" height="180" rx="12" className="fill-surface stroke-ink/30" strokeWidth="3" />
      <path d="M56 42a12 12 0 0112-12h264a12 12 0 0112 12v14H56z" className="fill-soft" />
      <circle cx="74" cy="43" r="4" className="fill-ink/30" />
      <circle cx="88" cy="43" r="4" className="fill-ink/30" />
      <circle cx="102" cy="43" r="4" className="fill-ink/30" />
      <rect x="68" y="68" width="62" height="130" rx="8" className="fill-soft" />
      <rect x="76" y="78" width="46" height="8" rx="3" className="fill-brand" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x="76" y={96 + i * 14} width={40 - (i % 2) * 8} height="5" rx="2" className="fill-ink/25" />)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={142 + i * 68} y="68" width="60" height="38" rx="8" className="fill-soft" />
          <rect x={150 + i * 68} y="76" width="26" height="4" rx="2" className="fill-ink/30" />
          <rect x={150 + i * 68} y="88" width="34" height="8" rx="2" className={i === 0 ? "fill-brand" : "fill-ink/40"} />
        </g>
      ))}
      <rect x="142" y="116" width="196" height="82" rx="8" className="fill-soft" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={156 + i * 26} y={180 - [26, 40, 32, 52, 44, 60, 50][i]} width="14" height={[26, 40, 32, 52, 44, 60, 50][i]} rx="3" className={i === 5 ? "fill-brand" : "fill-brand/35"} />)}
      <path d="M300 160l14 36 6-14 14-6z" className="fill-ink stroke-surface" strokeWidth="2" strokeLinejoin="round" />
    </Frame>
  );
}

export default function ServiceIllustration({ slug, className = "" }: Props) {
  const scene =
    slug === "retail-pos-systems" ? <Pos /> : slug === "ai-automation-agents" ? <Ai /> : slug === "custom-saas-development" ? <Saas /> : <MobileErp />;
  return <div className={`overflow-hidden ${className}`}>{scene}</div>;
}
