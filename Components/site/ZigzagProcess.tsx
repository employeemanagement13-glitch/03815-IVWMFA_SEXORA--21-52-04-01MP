import { Flag } from "lucide-react";
import Icon from "./Icon";
import InView from "./InView";
import ProcessDiagram from "./ProcessDiagram";

type Step = { title: string; text: string; icon: string };

// Drawing area 1200 x 640. A winding road runs left to right; each step sits on a bend,
// alternating below and above the road.
const W = 1200;
const H = 680;
const LOW = 400;
const HIGH = 250;
const FIRST = 185;
const LAST = 1035;

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** A winding road with the steps along it. On smaller screens it becomes a simple vertical route. */
export default function ZigzagProcess({ steps, tone = "page" }: { steps: Step[]; tone?: "page" | "soft" }) {
  const n = steps.length;
  if (n < 3 || n > 5) return <ProcessDiagram steps={steps} tone={tone} />;
  const centres = steps.map((_, i) => Math.round(FIRST + (i * (LAST - FIRST)) / (n - 1)));
  const ys = steps.map((_, i) => (i % 2 === 0 ? LOW : HIGH));
  const flat = n >= 5 ? 36 : 60;
  // The road passes flat through every step and glides between them in smooth S-curves.
  let road = `M 20 ${ys[0]} H ${centres[0] + flat}`;
  for (let i = 1; i < n; i++) {
    const a = centres[i - 1] + flat;
    const b = centres[i] - flat;
    const mx = Math.round((a + b) / 2);
    road += ` C ${mx} ${ys[i - 1]} ${mx} ${ys[i]} ${b} ${ys[i]} H ${centres[i] + flat}`;
  }
  road += " H 1130";
  const endY = ys[n - 1];
  const ring = tone === "soft" ? "ring-soft" : "ring-surface";
  return (
    <>
      <div className="lg:hidden">
        <ProcessDiagram steps={steps} tone={tone} plain />
      </div>
      <InView className="relative mx-auto hidden w-full max-w-[1300px] lg:block">
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            {/* road edge, surface and centre line */}
            <path d={road} pathLength={1} fill="none" strokeWidth={46} strokeLinecap="round" className="road-draw stroke-brand/15" />
            <path d={road} pathLength={1} fill="none" strokeWidth={34} strokeLinecap="round" className="road-draw stroke-brand" />
            <path d={road} fill="none" strokeWidth={3} strokeLinecap="round" strokeDasharray="2 14" className="stroke-white/70" />
          </svg>

          {steps.map((s, i) => {
            const cx = centres[i];
            const low = i % 2 === 0;
            const y = low ? LOW : HIGH;
            const stemFrom = low ? y + 44 : y - 44;
            const stemTo = low ? 505 : 155;
            return (
              <div key={s.title}>
                <span
                  aria-hidden
                  className={`absolute flex -translate-x-1/2 items-center ${low ? "flex-col" : "flex-col-reverse"}`}
                  style={{ left: pct(cx, W), top: pct(Math.min(stemFrom, stemTo), H), height: pct(Math.abs(stemTo - stemFrom), H) }}
                >
                  <span className="w-px flex-1 bg-brand/60" />
                  <span className="h-2.5 w-2.5 shrink-0 bg-brand" />
                </span>
                <span
                  className={`absolute flex h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg ring-[10px] ${ring}`}
                  style={{ left: pct(cx, W), top: pct(y, H) }}
                >
                  <Icon name={s.icon} size={28} />
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-brand bg-surface text-[12px] font-bold text-brand-ink">{i + 1}</span>
                </span>
                <div
                  className={`absolute w-[22%] -translate-x-1/2 text-left ${low ? "" : "-translate-y-full"}`}
                  style={{ left: pct(cx, W), top: pct(stemTo + (low ? 14 : -14), H) }}
                >
                  <p className="text-[13px] font-semibold tracking-[0.22em] text-ink/45">0{i + 1}</p>
                  <h3 className="mt-0.5 text-[14.5px] font-bold uppercase tracking-[0.08em] text-brand-ink">{s.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink/75">{s.text}</p>
                </div>
              </div>
            );
          })}

          {/* finish flag */}
          <span
            className="step-pop absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-brand bg-surface text-brand-ink shadow-md"
            style={{ left: pct(1150, W), top: pct(endY, H), ["--d" as string]: "2s" }}
            aria-hidden
          >
            <Flag size={20} />
          </span>
        </div>
      </InView>
    </>
  );
}
