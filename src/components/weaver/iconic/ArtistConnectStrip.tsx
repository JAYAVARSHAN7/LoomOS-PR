"use client";

import { Users } from "lucide-react";
import { DEMO_CLUSTER, DEMO_CLUSTER_WEAVERS } from "@/lib/demo/cluster";
import { IconSection } from "./IconicPrimitives";

/**
 * Visual “points to connect the artists” — cluster weavers as icon nodes
 * with connecting dots (infographic, not a social graph).
 */
export function ArtistConnectStrip({
  highlightId,
  title = "Your cluster",
}: {
  highlightId?: string | null;
  title?: string;
}) {
  const weavers = DEMO_CLUSTER_WEAVERS;

  return (
    <IconSection title={title} tone="leaf">
      <p className="mb-3 text-sm font-semibold text-white/90">
        {DEMO_CLUSTER.shortName}
      </p>
      <div className="flex items-center justify-between gap-1 rounded-2xl bg-white/15 px-2 py-3">
        {weavers.map((w, i) => {
          const on =
            highlightId != null &&
            (highlightId === w.id ||
              highlightId.toLowerCase().includes(w.givenName.toLowerCase()));
          return (
            <div key={w.id} className="flex flex-1 items-center">
              <div className="flex w-full flex-col items-center gap-1.5">
                <span
                  className={`flex size-12 items-center justify-center rounded-full text-sm font-bold ${
                    on
                      ? "bg-white text-[#15803d] ring-2 ring-white ring-offset-2 ring-offset-[#15803d]"
                      : "bg-white/90 text-[#15803d]"
                  }`}
                  aria-current={on ? "true" : undefined}
                  title={w.givenName}
                >
                  {w.givenName.slice(0, 1)}
                </span>
                <span className="max-w-[4.5rem] truncate text-center text-[10px] font-bold text-white">
                  {w.givenName}
                </span>
              </div>
              {i < weavers.length - 1 ? (
                <span
                  className="mx-0.5 h-0.5 w-3 shrink-0 rounded-full bg-white/70"
                  aria-hidden
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-white/90">
        <Users className="size-4" aria-hidden />
        <span>{weavers.length} artists · one loom family</span>
      </div>
    </IconSection>
  );
}
