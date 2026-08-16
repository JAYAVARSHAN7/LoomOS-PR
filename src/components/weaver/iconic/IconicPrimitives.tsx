"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Color wash for Amazon-style section blocks — kid-friendly, high contrast. */
export type IconicTone =
  | "navy"
  | "teal"
  | "sun"
  | "coral"
  | "leaf"
  | "plum"
  | "sky";

const TONE_BG: Record<IconicTone, string> = {
  navy: "bg-[#1e3a5f]",
  teal: "bg-[#0f766e]",
  sun: "bg-[#d97706]",
  coral: "bg-[#c2410c]",
  leaf: "bg-[#15803d]",
  plum: "bg-[#7c2d12]",
  sky: "bg-[#0369a1]",
};

const TONE_SOFT: Record<IconicTone, string> = {
  navy: "bg-[#1e3a5f]/12",
  teal: "bg-[#0f766e]/12",
  sun: "bg-[#d97706]/14",
  coral: "bg-[#c2410c]/12",
  leaf: "bg-[#15803d]/12",
  plum: "bg-[#7c2d12]/12",
  sky: "bg-[#0369a1]/12",
};

const TONE_INK: Record<IconicTone, string> = {
  navy: "text-[#1e3a5f]",
  teal: "text-[#0f766e]",
  sun: "text-[#b45309]",
  coral: "text-[#c2410c]",
  leaf: "text-[#15803d]",
  plum: "text-[#7c2d12]",
  sky: "text-[#0369a1]",
};

/** Short page title — brand-sized, no essay body. */
export function IconicHero({
  title,
  icon: Icon,
  tone = "navy",
}: {
  title: string;
  icon?: LucideIcon;
  tone?: IconicTone;
}) {
  return (
    <header className="flex items-center gap-3 px-1 py-1">
      {Icon ? (
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-white ${TONE_BG[tone]}`}
          aria-hidden
        >
          <Icon className="size-6" strokeWidth={2.4} />
        </span>
      ) : null}
      <h1 className="font-[family-name:var(--font-loom-display)] text-2xl font-semibold leading-tight tracking-tight text-loom-ink">
        {title}
      </h1>
    </header>
  );
}

/** Colored promo block with short header + optional 2×2 / scroll grid. */
export function IconSection({
  title,
  tone = "teal",
  children,
  action,
}: {
  title: string;
  tone?: IconicTone;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section
      className={`overflow-hidden rounded-3xl p-4 text-white shadow-sm ${TONE_BG[tone]}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-[family-name:var(--font-loom-display)] text-xl font-semibold leading-snug">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Single tappable tile — icon first, 1–3 word label. */
export function IconTile({
  label,
  icon: Icon,
  href,
  onClick,
  badge,
  tone = "navy",
  soft = true,
  active,
  className: extraClass,
}: {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  badge?: string;
  tone?: IconicTone;
  soft?: boolean;
  active?: boolean;
  className?: string;
}) {
  const className = [
    "relative flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl p-2 text-center transition active:scale-[0.97]",
    soft
      ? `bg-white ${TONE_INK[tone]}`
      : `${TONE_SOFT[tone]} ${TONE_INK[tone]}`,
    active ? "ring-2 ring-white ring-offset-2 ring-offset-transparent" : "",
    extraClass,
  ].join(" ");

  const inner = (
    <>
      <Icon className="size-8 shrink-0" strokeWidth={2.2} aria-hidden />
      <span className="line-clamp-2 text-xs font-bold leading-tight">
        {label}
      </span>
      {badge ? (
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#b91c1c] px-1.5 py-0.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {inner}
      </button>
    );
  }

  return <div className={className}>{inner}</div>;
}

/** 2×2 (or N-col) grid of tiles inside a section. */
export function IconTileGrid({
  children,
  cols = 2,
}: {
  children: ReactNode;
  cols?: 2 | 3 | 4;
}) {
  const grid =
    cols === 4
      ? "grid-cols-4"
      : cols === 3
        ? "grid-cols-3"
        : "grid-cols-2";
  return <div className={`grid ${grid} gap-2.5`}>{children}</div>;
}

/** Horizontal swipe row of tiles. */
export function IconScrollRow({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  );
}

/** Big number bubble — score / money / count. */
export function StatBubble({
  value,
  label,
  tone = "navy",
  icon: Icon,
}: {
  value: string | number;
  label: string;
  tone?: IconicTone;
  icon?: LucideIcon;
}) {
  return (
    <div
      className={`flex min-w-[7.5rem] flex-1 flex-col items-center justify-center rounded-2xl bg-white px-3 py-4 ${TONE_INK[tone]}`}
    >
      {Icon ? <Icon className="mb-1 size-6" strokeWidth={2.2} aria-hidden /> : null}
      <p className="font-[family-name:var(--font-loom-display)] text-3xl font-semibold tabular-nums leading-none">
        {value}
      </p>
      <p className="mt-1.5 text-center text-[11px] font-bold uppercase tracking-wide opacity-80">
        {label}
      </p>
    </div>
  );
}

/** Soft white surface for nested content inside colored sections. */
export function IconPad({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white/95 p-3 text-loom-ink shadow-sm">
      {children}
    </div>
  );
}
