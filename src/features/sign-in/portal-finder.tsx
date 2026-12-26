"use client";

import { ArrowRight, Building2, Clock, Globe, User, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState, type FormEvent } from "react";

import { SITE_URL } from "@/config/site";
import { cn } from "@/features/forms/ui";
import { Button } from "@/features/forms/ui";
import { cleanHost, isValidHost } from "@/lib/domain";

export type SignInRole = "team" | "customer";

interface RecentPortal {
  host: string;
  role: SignInRole;
}

/** Per-device convenience only: the last few portal addresses opened from here. */
const RECENT_KEY = "tp-recent-portals";
const RECENT_MAX = 3;

function readRecent(): RecentPortal[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (r): r is RecentPortal =>
          typeof r === "object" &&
          r !== null &&
          typeof (r as RecentPortal).host === "string" &&
          isValidHost((r as RecentPortal).host) &&
          ((r as RecentPortal).role === "team" || (r as RecentPortal).role === "customer"),
      )
      .slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

function writeRecent(list: RecentPortal[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
  } catch {
    // storage blocked — nothing is remembered, everything else still works
  }
}

const OWN_HOSTS = new Set([new URL(SITE_URL).hostname, `www.${new URL(SITE_URL).hostname}`]);

/**
 * Sends a visitor to their own portal. Every portal lives on the tenant's own
 * domain, so this site never sees a password: it only opens the address the
 * visitor types (no lookup — portal addresses are the tenants' business).
 */
export function PortalFinder() {
  const t = useTranslations("SignIn");
  const id = useId();
  const [role, setRole] = useState<SignInRole>("team");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [opening, setOpening] = useState("");
  const [recent, setRecent] = useState<RecentPortal[]>([]);

  useEffect(() => {
    setRecent(readRecent());
    // Coming back with the browser's Back button restores this page from cache — reset the spinner.
    const onShow = () => {
      setOpening("");
      setRecent(readRecent());
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const open = (host: string, asRole: SignInRole) => {
    writeRecent([{ host, role: asRole }, ...readRecent().filter((r) => r.host !== host)]);
    setOpening(host);
    // The portal itself decides where its sign-in lives; its start page always leads there.
    window.location.assign(`https://${host}`);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const host = cleanHost(address);
    if (!host) return setError(t("errorEmpty"));
    if (!isValidHost(host)) return setError(t("errorInvalid"));
    if (OWN_HOSTS.has(host)) return setError(t("errorThisSite"));
    setError("");
    open(host, role);
  };

  const forget = (host: string) => {
    const next = recent.filter((r) => r.host !== host);
    writeRecent(next);
    setRecent(next);
  };

  const roles = [
    { value: "team" as const, icon: Building2, title: t("roleTeam"), desc: t("roleTeamDesc") },
    { value: "customer" as const, icon: User, title: t("roleCustomer"), desc: t("roleCustomerDesc") },
  ];
  const inputId = `${id}-address`;
  const describedBy = error ? `${inputId}-error` : `${inputId}-hint`;

  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-bg-raised p-6 shadow-card sm:p-8">
      {recent.length > 0 && (
        <div className="mb-8">
          <p className="flex items-center gap-2 text-sm font-medium text-fg-muted">
            <Clock className="size-4" aria-hidden />
            {t("recentTitle")}
          </p>
          <ul className="mt-3 space-y-2">
            {recent.map((r) => (
              <li key={r.host} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => open(r.host, r.role)}
                  className="group flex min-w-0 flex-1 items-center gap-3 rounded-[var(--radius-control)] border border-line-strong bg-surface px-4 py-3 text-start transition-colors hover:border-brand-line"
                >
                  {r.role === "team" ? (
                    <Building2 className="size-5 shrink-0 text-brand" aria-hidden />
                  ) : (
                    <User className="size-5 shrink-0 text-brand" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-sm font-semibold" dir="ltr">
                      {r.host}
                    </span>
                    <span className="block text-xs text-fg-subtle">
                      {r.role === "team" ? t("roleTeam") : t("roleCustomer")}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-fg-subtle group-hover:text-brand rtl:rotate-180" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => forget(r.host)}
                  aria-label={t("recentForget", { host: r.host })}
                  title={t("recentForget", { host: r.host })}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-fg-subtle transition-colors hover:bg-surface hover:text-fg"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-3 text-xs text-fg-subtle uppercase">
            <span className="h-px flex-1 bg-line" />
            {t("recentOr")}
            <span className="h-px flex-1 bg-line" />
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <fieldset>
          <legend className="text-sm font-medium">{t("roleQuestion")}</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {roles.map((option) => {
              const checked = role === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "relative flex cursor-pointer gap-3 rounded-[var(--radius-control)] border p-4 transition-colors",
                    checked ? "border-brand bg-brand-soft" : "border-line-strong hover:border-fg-subtle",
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={checked}
                    onChange={() => {
                      setRole(option.value);
                      setError("");
                    }}
                    className="sr-only"
                  />
                  <option.icon className={cn("mt-0.5 size-5 shrink-0", checked ? "text-brand" : "text-fg-muted")} aria-hidden />
                  <span>
                    <span className="block font-semibold">{option.title}</span>
                    <span className="mt-0.5 block text-sm text-fg-muted">{option.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 space-y-1.5">
          <label htmlFor={inputId} className="block text-sm font-medium">
            {role === "team" ? t("addressLabelTeam") : t("addressLabelCustomer")}
          </label>
          <div
            className={cn(
              "flex h-12 items-center rounded-[var(--radius-control)] border bg-surface transition-colors focus-within:border-brand",
              error ? "border-brand" : "border-line-strong",
            )}
            dir="ltr"
          >
            <Globe className="ms-3.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
            <span className="ps-2 text-[15px] text-fg-subtle select-none">https://</span>
            <input
              id={inputId}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (error) setError("");
              }}
              placeholder={role === "team" ? "admin.yourcompany.com" : "portal.yourtuner.com"}
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy}
              className="h-full min-w-0 flex-1 bg-transparent pe-3.5 text-[15px] text-fg placeholder:text-fg-subtle focus:outline-none"
            />
          </div>
          {error ? (
            <p id={`${inputId}-error`} role="alert" className="text-sm text-brand">
              {error}
            </p>
          ) : (
            <p id={`${inputId}-hint`} className="text-sm text-fg-subtle">
              {role === "team" ? t("addressHintTeam") : t("addressHintCustomer")}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="mt-6 w-full" loading={Boolean(opening)}>
          {opening ? t("opening", { host: opening }) : t("submit")}
          {!opening && <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />}
        </Button>
        <p className="mt-3 text-center text-xs text-fg-subtle">{t("privacyNote")}</p>
      </form>
    </div>
  );
}
