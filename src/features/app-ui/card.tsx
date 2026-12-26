import type { ComponentProps } from "react";

import { cn } from "@/features/forms/ui";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-[var(--radius-card)] border border-line bg-bg-raised shadow-card", className)}
      {...props}
    />
  );
}
