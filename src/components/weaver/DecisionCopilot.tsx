"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ClipboardList, ArrowUpRight, Sprout } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { localizedAdvice, localizedCategoryLabel, localizedOrderState } from "@/lib/i18n/extras";
import { cachedJson } from "@/lib/client-cache";
import type { PaymentOrder } from "@/lib/payments/types";
import type { Recommendation } from "@/lib/types";
import { DriftScorePanel } from "./DriftScorePanel";
import { DailyActionPlan, ReasonTagsRow } from "./StandeeEngineUI";
import { ListenButton } from "./ListenButton";

type WorkOrder = PaymentOrder & {neededBy?: string};

export function DecisionCopilot() {
  const { t, lang } = useI18n();
  const [orders, setOrders] = useState<WorkOrder[] | null>(null);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [ordersFailed, setOrdersFailed] = useState(false);
  const [marketFailed, setMarketFailed] = useState(false);
  const load = useCallback(async () => {
    setOrdersFailed(false);
    setMarketFailed(false);
    await Promise.all([
      cachedJson<{orders: {order: WorkOrder}[]}>("/api/orders")
        .then(data => setOrders(data.orders.map(row => row.order)))
        .catch(() => setOrdersFailed(true)),
      cachedJson<Recommendation>("/api/recommendations/today")
        .then(setRec).catch(() => setMarketFailed(true))
    ]);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const active = orders?.filter(order => !["settlement_released", "resolved"].includes(order.state));
  active?.sort((a,b) => (a.neededBy ?? "9999").localeCompare(b.neededBy ?? "9999"));
  const order = active?.find(order => order.state === "production_in_progress") ?? active?.[0];
  const product = order ? localizedCategoryLabel(lang, order.category) : "";
  const state = order ? localizedOrderState(lang, order.state) : "";
  const nextStep = order?.state === "production_in_progress" ? t("simple.weave") : "";
  const deadline = order?.neededBy ? t("simple.by") + " · " + new Date(order.neededBy+"T12:00:00").toLocaleDateString(lang, {day:"numeric",month:"long",year:"numeric"}) : "";
  const advice = rec ? localizedAdvice(lang, rec) : "";
  const status = (failed: boolean) => <div role="status">
    <p>{t(failed ? "simple.failed" : "simple.loading")}</p>
    {failed && <button className="loom-text-action" onClick={load}>{t("simple.retry")}</button>}
  </div>;
  return <div className="loom-page">
    <h1 className="loom-heading">{t("simple.today")}</h1>
    <div className="loom-today-grid">
      <article className="loom-card loom-work">
        <div className="loom-kicker"><ClipboardList aria-hidden />{order ? t("simple.confirmed") : t("nav.orders")}</div>
        {ordersFailed || !orders ? status(ordersFailed) : order ? <>
          <h2>{product}</h2>
          <p className="loom-buyer">{order.buyerName}</p>
          <p className="loom-state">{nextStep || state}</p>
          {deadline && <p>{deadline}</p>}
          <ListenButton text={[t("simple.confirmed"), product, order.buyerName, nextStep || state, deadline].filter(Boolean).join(". ")} />
        </> : <><h2>{t("simple.empty")}</h2><ListenButton text={t("simple.empty")} /></>}
        <Link className="loom-text-action" href={order ? "/money#order-"+encodeURIComponent(order.id) : "/orders"}>{t("simple.view")} <ArrowUpRight size={18} /></Link>
      </article>
      <article className="loom-card loom-market">
        <div className="loom-kicker"><Sprout aria-hidden />{t("simple.market")}</div>
        {marketFailed || !rec ? status(marketFailed) : <>
          <h2>{localizedCategoryLabel(lang, rec.categoryId)}</h2>
          {rec.drift?.belowThreshold && <p>{t("simple.caution")}</p>}
          <ListenButton text={[t("simple.market"),localizedCategoryLabel(lang,rec.categoryId),rec.drift?.belowThreshold && t("simple.caution")].filter(Boolean).join(". ")} />
          <details><summary>{t("home.why")}</summary>
            <p data-voice-advice>{advice}</p>
            <p>{t("home.demandScore", {category: localizedCategoryLabel(lang,rec.categoryId)})} {rec.demandScore}/100</p>
            {rec.drift && <DriftScorePanel drift={rec.drift} />}
            <ReasonTagsRow tags={rec.reasonTags} />
            <DailyActionPlan actions={rec.dailyActions} />
          </details>
        </>}
      </article>
    </div>
  </div>;
}
