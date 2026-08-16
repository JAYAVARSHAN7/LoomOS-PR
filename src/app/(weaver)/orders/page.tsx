"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  ClipboardList,
  Globe2,
  Landmark,
  MapPin,
  Package,
  Store,
} from "lucide-react";
import type { BuyerRequirement } from "@/lib/demand/types";
import {
  buyerDisplayName,
  planHrefForRequirement,
} from "@/lib/demand/order-plan";
import { formatDisplayDate } from "@/lib/production-defaults";
import { useI18n } from "@/lib/i18n/context";
import { localizedCategoryLabel } from "@/lib/i18n/extras";
import { cachedJson } from "@/lib/client-cache";
import { PitchHero } from "@/components/pitch/PitchExplain";
import { IconTile } from "@/components/weaver/iconic";
import { WeaverOrdersMap } from "@/components/map/WeaverOrdersMapLazy";
import type {
  DemandHeatScope,
  OrderHeatPoint,
} from "@/lib/map/build-map-data";
import { PRIMARY_DEMAND, isIitClusterDistrict } from "@/lib/map/hub-geo";

function filterRows(
  all: BuyerRequirement[],
  scope: DemandHeatScope,
  region: string,
  district: string,
): BuyerRequirement[] {
  const open = all.filter((r) => r.status === "open");
  if (scope === "national") return open;
  const state = (region || PRIMARY_DEMAND.region).toLowerCase();
  const inState = open.filter((r) => r.region.toLowerCase() === state);
  if (scope === "state") return inState;
  const d = (district || PRIMARY_DEMAND.district).toLowerCase();
  return inState.filter((r) => {
    const rd = (r.district ?? "").toLowerCase();
    if (rd === d) return true;
    if (isIitClusterDistrict(d) && isIitClusterDistrict(rd)) return true;
    return false;
  });
}

export default function OrdersPage() {
  const { t, lang } = useI18n();
  const [allRows, setAllRows] = useState<BuyerRequirement[]>([]);
  const [region, setRegion] = useState<string>(PRIMARY_DEMAND.region);
  const [district, setDistrict] = useState<string>(PRIMARY_DEMAND.district);
  const [ready, setReady] = useState(false);
  const [scope, setScope] = useState<DemandHeatScope>("district");
  const [heatPoints, setHeatPoints] = useState<OrderHeatPoint[]>([]);
  const [heatDisclaimer, setHeatDisclaimer] = useState("");
  const [heatFocus, setHeatFocus] = useState<string | null>(PRIMARY_DEMAND.region);
  const [heatDistrict, setHeatDistrict] = useState<string | null>(
    PRIMARY_DEMAND.district,
  );

  const loadHeat = useCallback(
    async (
      heatScope: DemandHeatScope,
      weaverRegion: string,
      weaverDistrict: string,
    ) => {
      try {
        const params = new URLSearchParams({ scope: heatScope });
        if (heatScope !== "national") {
          params.set("region", weaverRegion || PRIMARY_DEMAND.region);
        }
        if (heatScope === "district") {
          params.set(
            "district",
            weaverDistrict || PRIMARY_DEMAND.district,
          );
        }
        const data = await cachedJson<{
          points: OrderHeatPoint[];
          focusRegion: string | null;
          focusDistrict?: string | null;
          disclaimer: string;
        }>(`/api/orders/heatmap?${params.toString()}`);
        setHeatPoints(data.points ?? []);
        setHeatFocus(data.focusRegion);
        setHeatDistrict(data.focusDistrict ?? null);
        setHeatDisclaimer(data.disclaimer ?? "");
      } catch {
        /* keep prior */
      }
    },
    [],
  );

  const load = useCallback(async () => {
    try {
      const me = await cachedJson<{
        user?: { weaver?: { region?: string; categories?: string[] } };
      }>("/api/auth/me");
      // Pitch demand geography is Tamil Nadu / Kanchipuram — primary demo cluster
      setRegion(PRIMARY_DEMAND.region);
      const fromCat = (me.user?.weaver?.categories ?? [])
        .find((c) => c.toLowerCase().startsWith("district:"))
        ?.slice("district:".length)
        .trim();
      const delhiHub =
        fromCat &&
        ["iit delhi", "south delhi", "hauz khas", "saket", "new delhi"].includes(
          fromCat.toLowerCase(),
        )
          ? fromCat
          : PRIMARY_DEMAND.district;
      setDistrict(delhiHub);

      const all = await cachedJson<BuyerRequirement[]>(
        "/api/admin/requirements",
      );
      setAllRows(all);
    } catch {
      /* keep prior */
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!ready) return;
    void loadHeat(scope, region, district);
  }, [scope, region, district, ready, loadHeat]);

  const rows = filterRows(allRows, scope, region, district);

  const emptyLabel =
    scope === "national"
      ? "India"
      : scope === "state"
        ? region || "Delhi"
        : `${district || PRIMARY_DEMAND.district}, ${region || "Delhi"}`;

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 pb-8 pt-4">
      <PitchHero
        eyebrow={t("pitch.ordersEyebrow")}
        title={t("orders.title")}
        icon={ClipboardList}
      />

      <div className="grid grid-cols-3 gap-2">
        <IconTile
          label="Local"
          icon={MapPin}
          tone="teal"
          active={scope === "district"}
          onClick={() => setScope("district")}
        />
        <IconTile
          label="State"
          icon={Landmark}
          tone="sun"
          active={scope === "state"}
          onClick={() => setScope("state")}
        />
        <IconTile
          label="India"
          icon={Globe2}
          tone="navy"
          active={scope === "national"}
          onClick={() => setScope("national")}
        />
      </div>

      {ready ? (
        <WeaverOrdersMap
          points={heatPoints}
          focusRegion={heatFocus}
          focusDistrict={heatDistrict}
          disclaimer={heatDisclaimer}
          scope={scope}
          onScopeChange={setScope}
        />
      ) : null}

      <Link
        href="/buyer"
        className="flex items-center gap-3 rounded-2xl bg-[#7c2d12] px-4 py-3 text-white"
        aria-label={t("pitch.openBuyerPortal")}
      >
        <Store className="size-8 shrink-0" aria-hidden />
        <span className="text-base font-bold">{t("pitch.openBuyerPortal")}</span>
      </Link>

      {ready && rows.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-center">
          <ClipboardList className="size-10 text-loom-muted" aria-hidden />
          <p className="mt-3 text-base text-loom-muted">
            {t("orders.empty", { region: emptyLabel })}
          </p>
        </div>
      ) : null}

      {rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((r) => {
            const label = localizedCategoryLabel(lang, r.categoryId);
            const boutiqueName = buyerDisplayName(r.buyerId, r.buyerName);
            return (
              <li
                key={r.id}
                className="rounded-2xl border border-loom-border bg-loom-surface p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold text-loom-ink">
                      {boutiqueName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-loom-muted">
                      <MapPin className="size-3.5 shrink-0" aria-hidden />
                      {r.district || "—"}
                    </p>
                  </div>
                  <span className="rounded-xl bg-loom-primary-soft px-2 py-1 text-xs font-bold text-loom-primary">
                    {label}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="flex flex-col items-center rounded-xl bg-loom-bg py-2">
                    <Package className="size-5 text-loom-primary" aria-hidden />
                    <span className="mt-1 text-sm font-bold tabular-nums">
                      {r.quantity}
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl bg-loom-bg py-2">
                    <CalendarClock
                      className="size-5 text-[#d97706]"
                      aria-hidden
                    />
                    <span className="mt-1 text-center text-[11px] font-bold leading-tight">
                      {formatDisplayDate(r.neededBy)}
                    </span>
                  </div>
                  <Link
                    href={planHrefForRequirement(r.id)}
                    className="flex flex-col items-center justify-center rounded-xl bg-loom-primary py-2 text-white"
                    aria-label={t("orders.planThis")}
                  >
                    <CalendarClock className="size-5" aria-hidden />
                    <span className="mt-1 text-[11px] font-bold">
                      {t("orders.planThis")}
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
