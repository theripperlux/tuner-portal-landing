"use client";

import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { useTranslations } from "next-intl";

/** "Attach" link + chosen file chip. The parent owns the File. */
export function AttachmentPicker({ file, onChange }: { file: File | null; onChange: (file: File | null) => void }) {
  const t = useTranslations("Portal.support");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
        <Paperclip className="size-4" aria-hidden />
        {t("attach")}
        <input
          ref={input}
          type="file"
          className="sr-only"
          onChange={(e) => onChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
        />
      </label>
      {file && (
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-fg-muted">
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            aria-label={t("removeFile")}
            className="text-fg-subtle hover:text-fg"
            onClick={() => {
              onChange(null);
              if (input.current) input.current.value = "";
            }}
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </span>
      )}
    </div>
  );
}
