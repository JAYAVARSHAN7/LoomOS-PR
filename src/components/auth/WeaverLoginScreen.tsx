"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Volume2 } from "lucide-react";
import { DEMAND_CATEGORIES } from "@/lib/demand/types";
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
} from "@/lib/voice/languages";
import { useI18n } from "@/lib/i18n/context";
import { DEMO_WEAVER_LOGINS } from "@/lib/demo/logins";
import { DEMO_BUYERS } from "@/lib/demo/cluster";
import { localizedCategoryLabel } from "@/lib/i18n/extras";
import { invalidateCached } from "@/lib/client-cache";
import {
  INDIA_STATES,
  clustersForState,
  coopForLocation,
} from "@/lib/auth/regions";
import { PHONE_COUNTRY_OPTIONS } from "@/lib/auth/phone";

type AuthMode = "login" | "register";
type Role = "WEAVER" | "BUYER";

type Props = {
  onSuccess?: (info: { role: Role }) => void;
  loadError?: string | null;
  checking?: boolean;
  /** Default tab: weaver (home) or buyer (/buyer) */
  defaultRole?: Role;
};

const WEAVE_CATEGORY_OPTIONS = [
  ...DEMAND_CATEGORIES.map((c) => c.label),
  "cotton lungi",
];

const BUYER_BUSINESS_TYPES = [
  "Festival retail boutique",
  "Seasonal wholesale desk",
  "Reseller / marketplace",
  "Export desk",
  "Other",
];

/**
 * Unified Weaver + Buyer login — phone only (no OTP).
 * Register collects state + handloom cluster; cooperative society name
 * matches the selected cluster.
 */
export function WeaverLoginScreen({
  onSuccess,
  loadError,
  checking,
  defaultRole = "WEAVER",
}: Props) {
  const { t, lang, setLang } = useI18n();
  const [role, setRole] = useState<Role>(defaultRole);
  const [mode, setMode] = useState<AuthMode>("login");
  /** National number only — empty by default so users type 10 digits */
  const [phone, setPhone] = useState("");
  const [dialCode, setDialCode] = useState("91");
  const [name, setName] = useState("");
  const [region, setRegion] = useState("Tamil Nadu");
  const [district, setDistrict] = useState(
    () => clustersForState("Tamil Nadu")[0] ?? "Kanchipuram",
  );
  const sampleAudio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => sampleAudio.current?.pause(), []);
  function chooseLanguage(code: LanguageCode) {
    setLang(code);
    setError(null);
    sampleAudio.current?.pause();
    const audio = new Audio("/voice/" + code + ".wav");
    sampleAudio.current = audio;
    void audio.play().catch(() => setError(t("voice.speakFailed")));
  }
  const [businessType, setBusinessType] = useState(BUYER_BUSINESS_TYPES[0]);
  const [email, setEmail] = useState("");

  const [categories, setCategories] = useState<string[]>([
    DEMAND_CATEGORIES[0]?.label ?? "Cotton saree",
  ]);
  const [error, setError] = useState<string | null>(null);
  const [busyPhone, setBusyPhone] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const busy = busyPhone !== null;

  const categorySet = useMemo(() => new Set(categories), [categories]);
  const coopPreview = useMemo(
    () => coopForLocation(region, district),
    [region, district],
  );
  const clusterOptions = useMemo(
    () => clustersForState(region),
    [region],
  );
  const selectedCountry =
    PHONE_COUNTRY_OPTIONS.find((c) => c.dial === dialCode) ??
    PHONE_COUNTRY_OPTIONS[0];
  const nationalMaxLen = selectedCountry.nationalLength;

  function onStateChange(nextState: string) {
    setRegion(nextState);
    const nextClusters = clustersForState(nextState);
    setDistrict(nextClusters[0] ?? "");
  }

  function toggleCategory(label: string) {
    setCategories((prev) =>
      prev.includes(label)
        ? prev.filter((c) => c !== label)
        : [...prev, label],
    );
  }

  function switchRole(next: Role) {
    if (next === role) return;
    setRole(next);
    setMode("login");
    setError(null);
    setPhone("");
    setDialCode("91");
  }

  async function loginWithPhone(
    nextPhone: string,
    nextMode: AuthMode = "login",
    nextRole: Role = role,
    nextDial: string = dialCode,
  ) {
    if (busyPhone) return;
    setError(null);
    setBusyPhone(nextPhone);
    const controller = new AbortController();
    // Neon cold start can take a while — allow enough room, keep UI responsive
    const timer = setTimeout(() => controller.abort(), 25_000);
    try {
      const body: Record<string, unknown> = {
        phone: nextPhone,
        dialCode: nextRole === "WEAVER" ? "91" : nextDial,
        role: nextRole,
        mode: nextMode,
      };
      if (nextMode === "register") {
        body.name = name;
        body.region = region;
        if (nextRole === "WEAVER") {
          body.primaryLanguage = lang;
          body.categories = categories;
          body.district = district;

        } else {
          body.businessType = businessType;
          body.email = email;
          body.district = district;
        }
      }
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data.error === "string" ? data.error : "Could not sign in",
        );
        return;
      }
      invalidateCached();
      const signedRole = (data.user?.role as Role | undefined) ?? nextRole;
      setBusyPhone(null);
      onSuccess?.({ role: signedRole });
    } catch {
      setError(t("simple.failed") + " " + t("simple.retry"));
    } finally {
      clearTimeout(timer);
      setBusyPhone(null);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "register") {
      if (!name.trim()) {
        setError(
          role === "BUYER"
            ? "Enter your business name to register."
            : t("auth.yourName"),
        );
        return;
      }
      if (!region.trim()) {
        setError(t("auth.region"));
        return;
      }
      if (!district.trim()) {
        setError(t("simple.town"));
        return;
      }
      if (role === "WEAVER" && categories.length === 0) {
        setError(t("auth.categoriesHint"));
        return;
      }
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== nationalMaxLen) {
      setError(t("auth.phone") + " · " + nationalMaxLen);
      return;
    }
    await loginWithPhone(digits, mode, role, dialCode);
  }

  async function enterAsDemo(demoPhone: string, demoRole: Role) {
    setRole(demoRole);
    setMode("login");
    setDialCode("91");
    setPhone(demoPhone);
    setError(null);
    await loginWithPhone(demoPhone, "login", demoRole, "91");
  }

  return (
    <div className="loom-entry">
      <header className="loom-entry-head">
        <div className="loom-selvedge" aria-hidden />
        <div className="loom-brand"><span aria-hidden className="loom-mark">▧</span> Nesavu</div>
        <h1>{role === "BUYER" ? t("simple.buyer") : t("auth.weaverTitle")}</h1>
        <p>{t(mode === "login" ? "auth.loginSubtitle" : "auth.registerSubtitle")}</p>
        <div className="loom-languages">
          <button type="button" lang="ta" aria-label="தமிழ்" onClick={() => chooseLanguage("ta")}><Volume2 size={20} aria-hidden />தமிழ்</button>
          <button type="button" aria-expanded={langOpen} aria-label={t("auth.language")} onClick={() => setLangOpen(!langOpen)}>{t("auth.language")}<ChevronDown size={16}/></button>
        </div>
        {langOpen && <div className="loom-language-list">
          {LANGUAGE_OPTIONS.map(opt => <button key={opt.code} lang={opt.code} type="button" onClick={() => {chooseLanguage(opt.code); setLangOpen(false);}}><Volume2 size={16} aria-hidden />{opt.label}</button>)}
        </div>}
        {checking && <span role="status">{t("auth.checkingSignIn")}</span>}
      </header>
      <div className="loom-entry-form">
        {loadError ? (
          <p className="rounded-xl border border-amber-400 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            {loadError}
          </p>
        ) : null}

        <div className="rounded-2xl bg-white p-4 shadow-[0_12px_40px_rgba(60,36,21,0.18)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">{t(mode === "login" ? "auth.login" : "auth.register")}</h2>
            <button type="button" className="loom-text-action text-sm" onClick={() => switchRole(role === "WEAVER" ? "BUYER" : "WEAVER")}>{t(role === "WEAVER" ? "simple.buyer" : "auth.weaverTitle")}</button>
          </div>
          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            {mode === "register" ? (
              <>
                <label className="block text-sm font-medium text-[#1a1f24]">
                  {role === "BUYER" ? "Business name" : t("auth.yourName")}
                  <input
                    className="mt-1.5 w-full rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      role === "BUYER" ? "Your shop / brand" : "e.g. Kavita"
                    }
                    required
                  />
                </label>

                {role === "BUYER" ? (
                  <>
                    <label className="block text-sm font-medium text-[#1a1f24]">
                      Business type
                      <select
                        className="mt-1.5 w-full rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                      >
                        {BUYER_BUSINESS_TYPES.map((bt) => (
                          <option key={bt} value={bt}>
                            {bt}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-sm font-medium text-[#1a1f24]">
                      Email (optional)
                      <input
                        type="email"
                        className="mt-1.5 w-full rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="orders@yourshop.com"
                      />
                    </label>
                  </>
                ) : null}

                <label className="block text-sm font-medium text-[#1a1f24]">
                  {t("auth.region")}
                  <select
                    className="mt-1.5 w-full rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base"
                    value={region}
                    onChange={(e) => onStateChange(e.target.value)}
                    required
                  >
                    {INDIA_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#1a1f24]">
                  {t("simple.town")}
                  <select
                    className="mt-1.5 w-full rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                  >
                    {clusterOptions.length === 0 ? (
                      <option value="">No clusters listed</option>
                    ) : (
                      clusterOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))
                    )}
                  </select>
                </label>

                {role === "WEAVER" ? (
                  <div className="rounded-xl border border-[#e8e2d8] bg-[#f3efe6]/70 px-3 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#5c6570]">
                      {t("simple.coop")}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1a1f24]">
                      {coopPreview.cooperativeName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5c6570]">
                      {t("simple.town")} · {district || region}
                    </p>
                  </div>
                ) : (
                  <p className="rounded-lg bg-[#f3efe6] px-3 py-2 text-xs text-[#5c6570]">
                    Buying needs you post will match weavers in {region}
                    {district ? ` · ${district}` : ""}.
                  </p>
                )}

                {role === "WEAVER" ? (
                  <>
                    <fieldset>
                      <legend className="text-sm font-medium text-[#1a1f24]">
                        {t("auth.categories")}
                      </legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {WEAVE_CATEGORY_OPTIONS.map((label) => {
                          const on = categorySet.has(label);
                          return (
                            <button
                              key={label}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggleCategory(label)}
                              className={`rounded-lg border px-3 py-2 text-sm ${
                                on
                                  ? "border-[#3c2415] bg-[#3c2415]/10 font-semibold text-[#3c2415]"
                                  : "border-[#d9d2c4] text-[#5c6570]"
                              }`}
                            >
                              {localizedCategoryLabel(lang,label)}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  </>
                ) : null}
              </>
            ) : null}

            <div>
              <label htmlFor="weaver-phone" className="block text-sm font-medium text-[#1a1f24]">
                {t("auth.phone")}
              </label>
              <div className="mt-1.5 flex gap-2">
                {role === "BUYER" ? (
                  <select
                    aria-label="Country code"
                    className="w-[7.5rem] shrink-0 rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-2 py-3 text-sm font-semibold text-[#3c2415]"
                    value={dialCode}
                    onChange={(e) => {
                      setDialCode(e.target.value);
                      setPhone("");
                    }}
                  >
                    {PHONE_COUNTRY_OPTIONS.map((c) => (
                      <option key={c.dial} value={c.dial}>
                        +{c.dial} {c.flag}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div
                    className="flex w-[4.75rem] shrink-0 items-center justify-center rounded-xl border border-[#d9d2c4] bg-[#f3efe6] px-2 py-3 text-sm font-semibold text-[#3c2415]"
                    aria-label="India country code"
                  >
                    +91
                  </div>
                )}
                <input
                  inputMode="numeric"
                  id="weaver-phone"
                  autoComplete="tel-national"
                  className="min-w-0 flex-1 rounded-xl border border-[#d9d2c4] bg-[#fffdf8] px-3 py-3 text-base tracking-wide"
                  value={phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    setPhone(digits.slice(0, nationalMaxLen));
                  }}
                  placeholder={"•".repeat(nationalMaxLen)}
                  maxLength={nationalMaxLen}
                  required
                />
              </div>
            </div>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#3c2415] text-base font-semibold text-white disabled:opacity-60"
            >
              {busy && busyPhone === phone
                ? t("simple.loading")
                : mode === "login"
                  ? t("auth.login")
                  : t("auth.register")}
            </button>

            {mode === "login" ? (
              <p className="pt-1 text-center text-xs text-[#5c6570]">

                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                  className="font-semibold text-[#3c2415] underline underline-offset-2"
                >
                  {t("auth.register")}
                </button>
              </p>
            ) : (
              <p className="pt-1 text-center text-xs text-[#5c6570]">

                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                  className="font-semibold text-[#3c2415] underline underline-offset-2"
                >
                  {t("auth.login")}
                </button>
              </p>
            )}
          </form>
        </div>

        <details className="rounded-2xl border border-loom-border bg-white p-4">
          <summary className="cursor-pointer font-semibold">{t("simple.sample")}</summary>
          <ul className="mt-3 space-y-2">
            {role === "WEAVER"
              ? DEMO_WEAVER_LOGINS.slice(0, 2).map((d) => (
                  <li key={d.phone}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void enterAsDemo(d.phone, "WEAVER")}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-3 text-left transition disabled:opacity-60 ${
                        busyPhone === d.phone
                          ? "border-[#3c2415] bg-[#3c2415]/15"
                          : phone === d.phone
                            ? "border-[#3c2415] bg-[#3c2415]/8"
                            : "border-[#e8e2d8] hover:border-[#3c2415]/40"
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-semibold text-[#1a1f24]">
                          {busyPhone === d.phone
                            ? `Signing in as ${d.givenName}…`
                            : d.givenName}
                        </span>

                      </span>
                      <code className="shrink-0 rounded bg-[#f3efe6] px-2 py-1 text-xs font-semibold text-[#3c2415]">
                        +91 {d.phone}
                      </code>
                    </button>
                  </li>
                ))
              : DEMO_BUYERS.slice(0, 2).map((d) => (
                  <li key={d.phone}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void enterAsDemo(d.phone, "BUYER")}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-3 text-left transition disabled:opacity-60 ${
                        busyPhone === d.phone
                          ? "border-[#3c2415] bg-[#3c2415]/15"
                          : phone === d.phone
                            ? "border-[#3c2415] bg-[#3c2415]/8"
                            : "border-[#e8e2d8] hover:border-[#3c2415]/40"
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-semibold text-[#1a1f24]">
                          {busyPhone === d.phone
                            ? `Signing in as ${d.shortName}…`
                            : `Enter as ${d.shortName}`}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#5c6570]">
                          {d.businessType} · {d.focus}
                        </span>
                      </span>
                      <code className="shrink-0 rounded bg-[#f3efe6] px-2 py-1 text-xs font-semibold text-[#3c2415]">
                        +91 {d.phone}
                      </code>
                    </button>
                  </li>
                ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
