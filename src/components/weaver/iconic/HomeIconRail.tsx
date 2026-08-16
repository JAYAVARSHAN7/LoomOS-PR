"use client";

import {
  CalendarClock,
  ClipboardList,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { IconSection, IconScrollRow, IconTile } from "./IconicPrimitives";

const TILE = "min-w-[5.75rem] w-[5.75rem]";

/** Big-tap shortcuts — icons first, 1-word labels. */
export function HomeIconRail() {
  return (
    <IconSection title="Go" tone="navy">
      <IconScrollRow>
        <IconTile
          className={TILE}
          label="Orders"
          icon={ClipboardList}
          href="/orders"
          tone="teal"
        />
        <IconTile
          className={TILE}
          label="Plan"
          icon={CalendarClock}
          href="/plan"
          tone="sun"
        />
        <IconTile
          className={TILE}
          label="Money"
          icon={Wallet}
          href="/money"
          tone="leaf"
        />
        <IconTile
          className={TILE}
          label="Festivals"
          icon={Sparkles}
          href="/plan/festivals"
          tone="coral"
        />
        <IconTile
          className={TILE}
          label="Buyer"
          icon={Store}
          href="/buyer"
          tone="plum"
        />
      </IconScrollRow>
    </IconSection>
  );
}
