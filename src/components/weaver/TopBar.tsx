"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { LanguageToggle } from "./LanguageToggle";
import { VoiceNavFab } from "./VoiceNavFab";
import { useI18n } from "@/lib/i18n/context";
import { cachedJson, invalidateCached } from "@/lib/client-cache";

export function TopBar() {
  const { t } = useI18n();
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = await cachedJson<{ user?: { name?: string } }>(
          "/api/auth/me",
        );
        setName(data.user?.name ?? null);
      } catch {
        /* signed-out / transient */
      }
    })();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    invalidateCached();
    try {
      sessionStorage.removeItem("nesavu-assistant-session-opened");
      sessionStorage.removeItem("nesavu-assistant-auto-open-v2");
      sessionStorage.removeItem("nesavu-assistant-intro-v3");
      sessionStorage.removeItem("nesavu-assistant-intro-v4");
    } catch {
      /* ignore */
    }
    window.location.href = "/";
  }

  const shortName = name?.split("(")[0]?.trim() ?? null;

  return (
    <header className="sticky top-0 z-40 border-b border-loom-border/70 bg-[#142033]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between gap-2 px-3">
        <Link
          href="/"
          className="flex h-11 items-center rounded-xl px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="font-[family-name:var(--font-loom-display)] text-xl font-semibold tracking-tight">
            Nesavu
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <VoiceNavFab variant="topbar" />
          <LanguageToggle />
          {shortName ? (
            <Link
              href="/profile"
              className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-white"
              aria-label={shortName}
              title={shortName}
            >
              <UserRound className="size-5" aria-hidden />
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => void logout()}
            className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-white"
            aria-label={t("topbar.signOut")}
          >
            <LogOut className="size-4.5" aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}
