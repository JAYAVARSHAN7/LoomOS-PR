/**
 * Shared pitch-friendly explainers — iconic / short-label mode.
 * Body text is optional so screens stay visual-first for kids.
 */

import type { LucideIcon } from "lucide-react";

export function PitchHero({
  eyebrow,
  title,
  body,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  icon?: LucideIcon;
}) {
  return (
    <header className="flex items-center gap-3 px-0.5 py-1">
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-loom-primary text-white"
        aria-hidden
      >
        {Icon ? (
          <Icon className="size-6" strokeWidth={2.4} />
        ) : (
          <span className="text-sm font-bold">
            {eyebrow.slice(0, 1).toUpperCase()}
          </span>
        )}
      </span>
      <div className="min-w-0">
        <h1 className="font-[family-name:var(--font-loom-display)] text-2xl font-semibold leading-tight tracking-tight text-loom-ink">
          {title}
        </h1>
        {body ? (
          <p className="mt-0.5 line-clamp-1 text-sm text-loom-muted">{body}</p>
        ) : null}
      </div>
    </header>
  );
}

export function PitchSteps({
  steps,
  active,
  onSelect,
}: {
  steps: { n: number; label: string; icon?: LucideIcon }[];
  active?: number;
  onSelect?: (n: number) => void;
}) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="How this screen works">
      {steps.map((s) => {
        const on = active === s.n;
        const className = `flex min-w-[4.5rem] flex-col items-center gap-1 rounded-2xl border px-2.5 py-2 text-xs font-bold transition ${
          on
            ? "border-loom-primary bg-loom-primary text-white"
            : "border-loom-border bg-white text-loom-ink"
        } ${onSelect ? "cursor-pointer hover:border-loom-primary" : ""}`;
        const StepIcon = s.icon;
        const inner = (
          <>
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
                on ? "bg-white/20" : "bg-loom-primary-soft text-loom-primary"
              }`}
            >
              {StepIcon ? (
                <StepIcon className="size-5" strokeWidth={2.3} aria-hidden />
              ) : (
                s.n
              )}
            </span>
            <span className="line-clamp-1 max-w-[4.5rem] text-center">
              {s.label}
            </span>
          </>
        );
        return (
          <li key={s.n}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(s.n)}
                aria-current={on ? "step" : undefined}
                className={className}
              >
                {inner}
              </button>
            ) : (
              <span className={className}>{inner}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function PitchStepBlock({
  step,
  title,
  hint,
  id,
  children,
}: {
  step?: number;
  title: string;
  hint?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-20 rounded-2xl border border-loom-border bg-loom-surface p-4"
    >      <div className="mb-3 flex items-start gap-3">
        {step != null ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-loom-primary text-sm font-bold text-white">
            {step}
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-loom-ink">{title}</h2>
          {hint ? (
            <p className="mt-0.5 text-sm leading-snug text-loom-muted">{hint}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}

export function PitchOneLiner({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border-l-4 border-loom-primary bg-loom-primary-soft/50 px-4 py-3 text-sm font-semibold leading-snug text-loom-ink">
      {children}
    </p>
  );
}
