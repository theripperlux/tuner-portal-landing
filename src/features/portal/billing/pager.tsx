import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/features/portal/navigation";
import { buttonClass } from "@/features/forms/ui";

/** Previous / next links for a `?page=` list. */
export async function Pager({ pathname, page, totalPages }: { pathname: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const t = await getTranslations("Portal.billing.history");
  const href = (n: number) => ({ pathname, query: n > 1 ? { page: String(n) } : {} });
  return (
    <div className="flex items-center justify-between text-sm text-fg-muted">
      <span>{t("pageOf", { page, pages: totalPages })}</span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={href(page - 1)} className={buttonClass("secondary")}>
            <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
            {t("previous")}
          </Link>
        )}
        {page < totalPages && (
          <Link href={href(page + 1)} className={buttonClass("secondary")}>
            {t("next")}
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
