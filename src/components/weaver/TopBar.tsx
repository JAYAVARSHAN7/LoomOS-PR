"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogOut, PackageOpen, UserRound } from "lucide-react";
import { LanguageToggle } from "./LanguageToggle";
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
    <header className="sticky top-0 z-40 border-b border-loom-border bg-loom-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-14 flex-wrap max-w-4xl items-center justify-between gap-x-2 gap-y-1 px-3 py-1">
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="flex h-12 items-center rounded-xl px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-loom-primary"
          >
            <span className="font-[family-name:var(--font-loom-display)] text-2xl font-semibold tracking-tight text-loom-primary">
              Nesavu
            </span>
          </Link>
        </div>
        <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1">
          <Link href="/products" aria-label="Products" title="Products" className="grid size-11 place-items-center rounded-xl text-white">
            <PackageOpen size={22} aria-hidden />
          </Link>
          <Link href="/profile" aria-label={t("nav.profile")} title={name ?? t("nav.profile")} className="grid size-11 place-items-center rounded-xl text-loom-primary"><UserRound size={22} /></Link>
          <LanguageToggle />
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
