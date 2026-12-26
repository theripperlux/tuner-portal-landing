import type { ReactNode } from "react";
import { KeyRound } from "lucide-react";

import { Card } from "@/features/app-ui/card";
import { Container } from "@/features/app-ui/container";

interface Props {
  badge: string;
  title: string;
  lead: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

/** Centered card used by every signed-out portal page. */
export function AuthCard({ badge, title, lead, children, footer, wide }: Props) {
  return (
    <section className="glow-top -mt-16 pt-32 pb-24 sm:pt-40">
      <Container className={wide ? "max-w-2xl" : "max-w-md"}>
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-medium text-fg-muted">
            <KeyRound className="size-3.5" aria-hidden />
            {badge}
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
          <p className="mt-3 leading-relaxed text-pretty text-fg-muted">{lead}</p>
        </div>
        <Card className="mt-8 p-6 sm:p-8">{children}</Card>
        {footer && <div className="mt-6 space-y-2 text-center text-sm text-fg-muted">{footer}</div>}
      </Container>
    </section>
  );
}
