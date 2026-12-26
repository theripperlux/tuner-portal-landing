import type { LucideIcon } from "lucide-react";

import { cn } from "@/features/forms/ui";

export function IconBadge({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-line bg-brand-soft text-brand",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
    </span>
  );
}
