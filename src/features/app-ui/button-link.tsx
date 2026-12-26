import type { ComponentProps } from "react";

import { buttonClass } from "@/features/forms/ui";
import { Link } from "@/features/portal/navigation";

type Variant = Parameters<typeof buttonClass>[0];
type Size = Parameters<typeof buttonClass>[1];

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

/** Portal link styled as a button (portal paths carry ids, so no fixed pathname table). */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
