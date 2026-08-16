"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  CalendarClock,
  Wallet,
  ClipboardList,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { MessageKey } from "@/lib/i18n/messages";

type Tab = {
  href: string;
  labelKey: MessageKey;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
  tone: string;
};

const TABS: Tab[] = [
  {
    href: "/",
    labelKey: "nav.home",
    icon: Home,
    match: (p) => p === "/",
    tone: "bg-[#1e3a5f]",
  },
  {
    href: "/orders",
    labelKey: "nav.orders",
    icon: ClipboardList,
    match: (p) => p.startsWith("/orders"),
    tone: "bg-[#0f766e]",
  },
  {
    href: "/plan",
    labelKey: "nav.plan",
    icon: CalendarClock,
    match: (p) => p.startsWith("/plan"),
    tone: "bg-[#d97706]",
  },
  {
    href: "/money",
    labelKey: "nav.money",
    icon: Wallet,
    match: (p) => p.startsWith("/money"),
    tone: "bg-[#15803d]",
  },
  {
    href: "/profile",
    labelKey: "nav.profile",
    icon: UserRound,
    match: (p) => p.startsWith("/profile"),
    tone: "bg-[#0369a1]",
  },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    for (const tab of TABS) {
      router.prefetch(tab.href);
    }
  }, [router]);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-loom-border/80 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(20,32,51,0.06)] backdrop-blur-md"
    >
      <ul className="mx-auto grid h-[4.25rem] max-w-lg grid-cols-5 px-1 pt-1">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <li key={tab.href} className="flex">
              <Link
                href={tab.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className="flex min-h-12 min-w-12 flex-1 flex-col items-center justify-center gap-0.5 px-0.5"
              >
                <span
                  className={`flex size-10 items-center justify-center rounded-2xl transition ${
                    active
                      ? `${tab.tone} text-white shadow-sm`
                      : "bg-transparent text-loom-tab-inactive"
                  }`}
                >
                  <Icon
                    className="size-5"
                    strokeWidth={active ? 2.6 : 2.1}
                    aria-hidden
                  />
                </span>
                <span
                  className={`iconic-label ${
                    active ? "text-loom-ink" : "text-loom-tab-inactive"
                  }`}
                >
                  {t(tab.labelKey)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
