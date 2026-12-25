import Icon from "./Icon";

type Step = { title: string; text: string; icon: string };

/**
 * A step-by-step route. On desktop the steps sit on one dashed track, each with a round icon node,
 * a stem and a card. On phones the same steps run down a vertical track.
 */
export default function ProcessDiagram({ steps, tone = "page", plain = false }: { steps: Step[]; tone?: "page" | "soft"; plain?: boolean }) {
  const n = steps.length;
  const ring = tone === "soft" ? "ring-soft" : "ring-page";
  return (
    <ol
      className="relative mx-auto grid max-w-6xl gap-8 lg:gap-0 lg:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
      style={{ "--n": n } as React.CSSProperties}
    >
      <span
        aria-hidden
        className="absolute top-8 hidden h-0 border-t-[3px] border-dashed border-brand/35 lg:block"
        style={{ left: `${50 / n}%`, right: `${50 / n}%` }}
      />
      {steps.map((s, i) => (
        <li
          key={s.title}
          className="relative flex gap-4 before:absolute before:bottom-[-2rem] before:left-[27px] before:top-14 before:w-0.5 before:bg-brand/30 last:before:hidden lg:flex-col lg:items-center lg:gap-0 lg:px-3 lg:before:hidden"
        >
          <div className="relative z-10 shrink-0">
            <span className={`flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white ring-8 lg:h-16 lg:w-16 ${ring}`}>
              <Icon name={s.icon} size={26} />
            </span>
            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-brand bg-surface text-[12px] font-semibold text-brand-ink">
              {i + 1}
            </span>
          </div>
          <span aria-hidden className="hidden h-6 w-px bg-brand/35 lg:block" />
          <div className={plain ? "flex-1 pt-1 lg:w-full lg:text-center" : "card flex-1 p-5 lg:w-full lg:text-center"}>
            <h3 className={plain ? "text-[14.5px] font-bold uppercase tracking-[0.08em] text-brand-ink" : "text-[15px] font-semibold text-ink"}>{s.title}</h3>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/70">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
