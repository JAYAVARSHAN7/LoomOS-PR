import Link from "next/link";
import { ArrowRight, Check, Leaf, PackageOpen } from "lucide-react";
import { CONTRIBUTOR_PRODUCT } from "@/lib/products/catalog";
import { PitchHero } from "@/components/pitch/PitchExplain";

export default function ProductsPage() {
  const product = CONTRIBUTOR_PRODUCT;
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-28 pt-4">
      <PitchHero eyebrow="New product" title="A product you can start small" body="Try this handloom product when a buyer asks for a light cotton stole or when you want to test a small batch." icon={PackageOpen} />
      <article className="overflow-hidden rounded-3xl border border-loom-border bg-loom-surface shadow-[var(--loom-shadow)]">
        <div className="relative overflow-hidden bg-[#234e40] px-5 pb-8 pt-7 text-[#fff9ea]">
          <div className="absolute -right-8 -top-10 size-40 rounded-full border-[18px] border-[#e8bd70]/40" aria-hidden />
          <Leaf className="size-8 text-[#e8bd70]" aria-hidden />
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-[#dbe8d7]">Contributor product</p>
          <h2 className="mt-2 max-w-xl font-[family-name:var(--font-loom-display)] text-3xl font-semibold leading-tight sm:text-4xl">{product.name}</h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#eff5ea]">{product.shortDescription}</p>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-[1.2fr_0.8fr] sm:p-7">
          <div>
            <p className="text-base leading-relaxed text-loom-ink">{product.description}</p>
            <ul className="mt-5 space-y-3">
              {product.materials.map((material) => <li key={material} className="flex items-center gap-3 text-base text-loom-ink"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-loom-success-soft text-loom-success"><Check className="size-4" aria-hidden /></span>{material}</li>)}
            </ul>
          </div>
          <dl className="grid gap-3 self-start">
            <div className="rounded-2xl bg-loom-bg p-4"><dt className="text-sm text-loom-muted">Suggested price</dt><dd className="mt-1 text-xl font-semibold text-loom-ink">{product.priceRange}</dd></div>
            <div className="rounded-2xl bg-loom-bg p-4"><dt className="text-sm text-loom-muted">Production time</dt><dd className="mt-1 text-xl font-semibold text-loom-ink">{product.leadTime}</dd></div>
            <div className="rounded-2xl bg-loom-bg p-4"><dt className="text-sm text-loom-muted">Colours to test</dt><dd className="mt-1 text-base font-semibold text-loom-ink">{product.colors.join(" · ")}</dd></div>
          </dl>
        </div>
        <div className="border-t border-loom-border bg-loom-bg/70 p-5 sm:px-7">
          <Link href={`/plan?product=${product.id}`} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-loom-primary px-5 py-3 text-center text-base font-semibold text-white transition hover:brightness-110">Plan this product <ArrowRight className="size-5" aria-hidden /></Link>
          <p className="mt-3 text-center text-sm text-loom-muted">The planner will use existing stole / dupatta timings and local buyer demand.</p>
        </div>
      </article>
    </div>
  );
}
