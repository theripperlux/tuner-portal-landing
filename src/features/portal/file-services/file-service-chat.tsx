"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Info, Lock, Paperclip, Send, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { Textarea } from "@/features/forms/ui";

import { FormAlert, useErrorText } from "../components/form-bits";
import { getMessagesAction, sendMessageAction } from "./actions";
import { MAX_CHAT_ATTACHMENT_BYTES, MAX_CHAT_TEXT_LENGTH } from "./limits";
import type { PortalMessage } from "./types";

const POLL_MS = 15_000;

type Props = { fileServiceId: string; initialMessages: PortalMessage[] };

/**
 * One thread shared by the account's customers (their messages arrive
 * through the account's app via the API), the account's team and the
 * platform team. Internal notes are seen by the account and the platform
 * only. No live socket here — the thread is refreshed every 15 s while
 * the tab is visible.
 */
export function FileServiceChat({ fileServiceId, initialMessages }: Props) {
  const t = useTranslations("Portal.fileServices.chat");
  const format = useFormatter();
  const errorText = useErrorText();

  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [internal, setInternal] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    const result = await getMessagesAction(fileServiceId);
    if (result.ok) setMessages(result.data);
  }, [fileServiceId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  const pickFile = (picked: File | null) => {
    setError(null);
    if (picked && picked.size > MAX_CHAT_ATTACHMENT_BYTES) {
      setError(errorText("attachmentTooLarge"));
      setFile(null);
      return;
    }
    setFile(picked);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    const form = new FormData();
    form.set("text", text);
    form.set("internal", internal ? "true" : "false");
    if (file) form.set("file", file);
    const result = await sendMessageAction(fileServiceId, form);
    setSending(false);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setMessages((current) => [...current, result.data]);
    setText("");
    setFile(null);
    setInternal(false);
    if (fileInput.current) fileInput.current.value = "";
  };

  const label = (m: PortalMessage): string => {
    if (m.from === "customer") return t("fromCustomer", { name: m.authorName ?? t("customer") });
    if (m.from === "platform") return m.authorName ?? t("platformTeam");
    return t("yourTeam");
  };

  return (
    <Card className="flex flex-col p-0">
      <div className="flex items-start gap-2.5 border-b border-line px-5 py-4 text-sm text-fg-muted">
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
        <p className="leading-relaxed">{t("howItWorks")}</p>
      </div>

      <div className="max-h-[560px] min-h-[240px] space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-fg-muted">{t("empty")}</p>}
        {messages.map((m) => {
          const time = m.createdAt ? format.dateTime(new Date(m.createdAt), { dateStyle: "medium", timeStyle: "short" }) : "";
          const attachment = m.attachmentName ? (
            <a
              href={`/api/portal/file-service/${fileServiceId}/messages/${m.id}/attachment`}
              download={m.attachmentName}
              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-md border border-line px-2 py-1 text-xs font-medium hover:border-line-strong"
            >
              <Paperclip className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{m.attachmentName}</span>
            </a>
          ) : null;

          if (m.from === "system") {
            return (
              <div key={m.id} className="mx-auto max-w-[85%] rounded-lg bg-surface px-3 py-2 text-center text-xs text-fg-muted">
                <p className="whitespace-pre-wrap">{m.text}</p>
                {attachment}
                <p className="mt-1 text-fg-subtle">{time}</p>
              </div>
            );
          }

          const own = m.from === "tenant";
          return (
            <div key={m.id} className={cn("flex", own ? "justify-end" : "justify-start")}>
              <div className="max-w-[80%] min-w-0">
                <p className={cn("mb-1 text-xs text-fg-subtle", own && "text-end")}>
                  {label(m)} · {time}
                </p>
                <div
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm leading-relaxed break-words",
                    m.internal
                      ? "border border-dashed border-warning bg-warning-soft"
                      : own
                        ? "bg-brand-soft"
                        : m.from === "customer"
                          ? "bg-surface"
                          : "border border-line bg-bg-raised",
                  )}
                >
                  {m.internal && (
                    <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-warning">
                      <Lock className="size-3" aria-hidden />
                      {t("internalBadge")}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {attachment}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <form onSubmit={submit} className="space-y-3 border-t border-line px-5 py-4">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={MAX_CHAT_TEXT_LENGTH}
          placeholder={internal ? t("placeholderInternal") : t("placeholder")}
          aria-label={t("placeholder")}
        />
        {file && (
          <div className="flex items-center gap-2 text-xs text-fg-muted">
            <Paperclip className="size-3.5" aria-hidden />
            <span className="truncate">{file.name}</span>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileInput.current) fileInput.current.value = "";
              }}
              aria-label={t("removeFile")}
              className="text-fg-subtle hover:text-fg"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
            <Paperclip className="size-4" aria-hidden />
            {t("attach")}
            <input
              ref={fileInput}
              type="file"
              className="sr-only"
              onChange={(e) => pickFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
            />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-fg-muted">
            <input
              type="checkbox"
              checked={internal}
              onChange={(e) => setInternal(e.target.checked)}
              className="size-4 accent-[var(--color-warning)]"
            />
            {t("internalToggle")}
          </label>
          <Button type="submit" loading={sending} disabled={!text.trim()} className="ms-auto">
            {!sending && <Send className="size-4" aria-hidden />}
            {t("send")}
          </Button>
        </div>
        <p className="text-xs text-fg-subtle">{t("attachHint", { mb: MAX_CHAT_ATTACHMENT_BYTES / 1024 / 1024 })}</p>
      </form>
    </Card>
  );
}
