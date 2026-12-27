"use client";

import { useState } from "react";
import { Languages } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
} from "@/lib/voice/languages";
import { useI18n } from "@/lib/i18n/context";

export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  function select(code: LanguageCode) {
    setLang(code);
    setOpen(false);
  }

  const current =
    LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("auth.language") + " · " + current.label}
        className="flex h-12 min-w-12 items-center justify-center gap-2 rounded-xl border border-loom-border bg-loom-surface px-3 text-loom-ink shadow-[var(--loom-shadow)]"
      >
        <Languages className="hidden size-6 shrink-0 sm:block" aria-hidden />
        <span className="text-base font-semibold">{current.label}</span>
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-48 max-h-[65dvh] overflow-y-auto rounded-xl border border-loom-border bg-loom-surface shadow-lg">
          <ul role="listbox" aria-label={t("auth.language")}>
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = option.code === lang;
              return (
                <li key={option.code} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => select(option.code)}
                    className={`flex h-12 w-full items-center gap-3 px-4 text-left text-base ${
                      selected
                        ? "bg-loom-primary-soft font-semibold text-loom-primary"
                        : "text-loom-ink hover:bg-loom-bg"
                    }`}
                  >
                    <span className="min-w-[4.5rem]">{option.label}</span>
                    <span className="text-loom-muted">{option.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>


        </div>
      ) : null}
    </div>
  );
}

export { LANGUAGE_OPTIONS, type LanguageCode } from "@/lib/voice/languages";
