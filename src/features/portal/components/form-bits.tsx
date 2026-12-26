"use client";

import { useState, type ComponentProps } from "react";
import { CheckCircle2, Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Input } from "@/features/forms/ui";
import { cn } from "@/features/forms/ui";

/** Native <select> styled like `Input`. */
export const selectClass =
  "h-11 w-full rounded-[var(--radius-control)] border border-line-strong bg-surface px-3.5 text-[15px] text-fg transition-colors focus:border-brand focus:outline-none aria-[invalid=true]:border-brand";

export function FormAlert({ tone, children }: { tone: "error" | "success" | "info"; children: string }) {
  const Icon = tone === "error" ? TriangleAlert : CheckCircle2;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-[var(--radius-control)] border px-3.5 py-3 text-sm leading-relaxed",
        tone === "error" ? "border-brand-line bg-brand-soft text-fg" : "border-line bg-surface text-fg",
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", tone === "error" ? "text-brand" : "text-success")} aria-hidden />
      <span>{children}</span>
    </div>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const t = useTranslations("Portal");
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pe-11" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-fg-subtle hover:text-fg"
      >
        {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

/** Action error → text: our own codes are translated, backend messages shown as-is. */
export function useErrorText() {
  const t = useTranslations("Portal.errors");
  return (code: string): string => {
    if (t.has(code)) return t(code as Parameters<typeof t>[0]);
    return code || t("generic");
  };
}
