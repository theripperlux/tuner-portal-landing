"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Paperclip, Send } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { Textarea } from "@/features/forms/ui";

import { FormAlert, useErrorText } from "../components/form-bits";
import { closeTicketAction, getTicketAction, replyTicketAction } from "./actions";
import { AttachmentPicker } from "./attachment-picker";
import { TicketStatusBadge } from "./ticket-status";
import { MAX_TICKET_ATTACHMENT_BYTES, MAX_TICKET_TEXT_LENGTH, type PortalTicket } from "./types";

const POLL_MS = 15_000;

/** No socket on the portal: the thread refreshes every 15 s while the tab is visible. */
export function TicketThread({ initial }: { initial: PortalTicket }) {
  const t = useTranslations("Portal.support");
  const format = useFormatter();
  const errorText = useErrorText();
  const [ticket, setTicket] = useState(initial);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState<"send" | "close" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    const result = await getTicketAction(initial.id);
    if (result.ok) setTicket(result.data);
  }, [initial.id]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [ticket.messages.length]);

  const pick = (picked: File | null) => {
    setError(null);
    if (picked && picked.size > MAX_TICKET_ATTACHMENT_BYTES) {
      setError(errorText("attachmentTooLarge"));
      return;
    }
    setFile(picked);
  };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || (!text.trim() && !file)) return;
    setBusy("send");
    setError(null);
    const form = new FormData();
    form.set("text", text);
    if (file) form.set("file", file);
    const result = await replyTicketAction(ticket.id, form);
    setBusy(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setTicket(result.data);
    setText("");
    setFile(null);
  };

  const close = async () => {
    setBusy("close");
    setError(null);
    const result = await closeTicketAction(ticket.id);
    setBusy(null);
    if (!result.ok) {
      setError(errorText(result.error));
      return;
    }
    setTicket(result.data);
  };

  return (
    <Card className="flex flex-col p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-lg font-semibold">{ticket.subject}</h1>
          <TicketStatusBadge status={ticket.status} />
        </div>
        {ticket.status !== "closed" && (
          <Button
            variant="secondary"
            className="h-9 px-3"
            loading={busy === "close"}
            disabled={busy !== null}
            onClick={() => void close()}
          >
            {t("close")}
          </Button>
        )}
      </div>

      <div className="max-h-[560px] min-h-[240px] space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
        {ticket.messages.map((m) => {
          const time = m.createdAt
            ? format.dateTime(new Date(m.createdAt), { dateStyle: "medium", timeStyle: "short" })
            : "";
          if (m.from === "system") {
            // The backend words its close notes for the admin apps ("…by the buyer").
            let systemText = m.text;
            if (m.text === "Ticket closed by the buyer.") systemText = t("closedByYou");
            else if (m.text === "Ticket closed by the platform.") systemText = t("closedByUs");
            return (
              <p
                key={m.id}
                className="mx-auto max-w-[85%] rounded-lg bg-surface px-3 py-2 text-center text-xs text-fg-muted"
              >
                {systemText} · {time}
              </p>
            );
          }
          const own = m.from === "you";
          return (
            <div key={m.id} className={cn("flex", own ? "justify-end" : "justify-start")}>
              <div className="max-w-[80%] min-w-0">
                <p className={cn("mb-1 text-xs text-fg-subtle", own && "text-end")}>
                  {own ? t("you") : t("supportTeam")} · {time}
                </p>
                <div
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm leading-relaxed break-words",
                    own ? "bg-brand-soft" : "border border-line bg-bg-raised",
                  )}
                >
                  {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
                  {m.attachment && (
                    <a
                      href={`/api/portal/support/${ticket.id}/attachments/${encodeURIComponent(m.attachment.storedName)}`}
                      download={m.attachment.name}
                      className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-md border border-line px-2 py-1 text-xs font-medium hover:border-line-strong"
                    >
                      <Paperclip className="size-3.5 shrink-0" aria-hidden />
                      <span className="truncate">{m.attachment.name}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <form onSubmit={send} className="space-y-3 border-t border-line px-5 py-4">
        {ticket.status === "closed" && <p className="text-xs text-fg-muted">{t("closedHint")}</p>}
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={MAX_TICKET_TEXT_LENGTH}
          placeholder={t("replyPlaceholder")}
          aria-label={t("replyPlaceholder")}
        />
        <div className="flex flex-wrap items-center gap-3">
          <AttachmentPicker file={file} onChange={pick} />
          <Button
            type="submit"
            loading={busy === "send"}
            disabled={busy !== null || (!text.trim() && !file)}
            className="ms-auto"
          >
            {busy !== "send" && <Send className="size-4" aria-hidden />}
            {t("reply")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
