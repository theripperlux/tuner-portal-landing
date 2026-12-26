"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { Field, Input, Textarea } from "@/features/forms/ui";
import { useRouter } from "@/features/portal/navigation";

import { PORTAL_PATHS } from "../auth/constants";
import { FormAlert, useErrorText } from "../components/form-bits";
import { createTicketAction } from "./actions";
import { AttachmentPicker } from "./attachment-picker";
import { MAX_SUBJECT_LENGTH, MAX_TICKET_ATTACHMENT_BYTES, MAX_TICKET_TEXT_LENGTH } from "./types";

export function NewTicketForm({
  initialSubject = "",
  initialText = "",
}: {
  /** Pre-filled request (e.g. asking for the hosted admin panel); editable. */
  initialSubject?: string;
  initialText?: string;
}) {
  const t = useTranslations("Portal.support");
  const router = useRouter();
  const errorText = useErrorText();
  const [subject, setSubject] = useState(initialSubject);
  const [text, setText] = useState(initialText);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (picked: File | null) => {
    setError(null);
    if (picked && picked.size > MAX_TICKET_ATTACHMENT_BYTES) {
      setError(errorText("attachmentTooLarge"));
      return;
    }
    setFile(picked);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.set("subject", subject);
    form.set("text", text);
    if (file) form.set("file", file);
    const result = await createTicketAction(form);
    if (!result.ok) {
      setBusy(false);
      setError(errorText(result.error));
      return;
    }
    router.push(`${PORTAL_PATHS.support}/${result.data.id}`);
  };

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        <Field id="ticket-subject" label={t("subject")}>
          <Input
            id="ticket-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            minLength={2}
            maxLength={MAX_SUBJECT_LENGTH}
            required
            autoFocus
          />
        </Field>
        <Field id="ticket-text" label={t("message")} hint={t("messageHint")}>
          <Textarea
            id="ticket-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            maxLength={MAX_TICKET_TEXT_LENGTH}
            required
          />
        </Field>
        <AttachmentPicker file={file} onChange={pick} />
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <div className="flex justify-end">
          <Button type="submit" loading={busy} disabled={subject.trim().length < 2 || !text.trim()}>
            {t("send")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
