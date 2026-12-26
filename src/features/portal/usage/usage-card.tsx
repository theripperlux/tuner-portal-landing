import { getFormatter, getTranslations } from "next-intl/server";

import { Card } from "@/features/app-ui/card";

import type { UsageMonth } from "./api";

/** Monthly jobs, credits spent and turnaround — newest month first. */
export async function UsageCard({ months }: { months: UsageMonth[] }) {
  const t = await getTranslations("Portal.usage");
  const format = await getFormatter();
  const rows = [...months].reverse();

  const duration = (minutes: number | null): string => {
    if (minutes === null) return "—";
    if (minutes < 60) return t("minutes", { count: minutes });
    if (minutes < 48 * 60) return t("hours", { count: Math.round(minutes / 60) });
    return t("days", { count: Math.round(minutes / (24 * 60)) });
  };

  return (
    <Card className="p-6">
      <h2 className="font-semibold">{t("title")}</h2>
      <p className="mt-1 text-sm text-fg-muted">{t("lead")}</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-line text-start text-xs font-medium tracking-wide text-fg-subtle uppercase">
              <th className="py-2 pe-4 text-start font-medium">{t("month")}</th>
              <th className="py-2 pe-4 text-end font-medium">{t("jobs")}</th>
              <th className="py-2 pe-4 text-end font-medium">{t("forwarded")}</th>
              <th className="py-2 pe-4 text-end font-medium">{t("completed")}</th>
              <th className="py-2 pe-4 text-end font-medium">{t("spent")}</th>
              <th className="py-2 text-end font-medium">{t("turnaround")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month} className="border-b border-line last:border-0">
                <td className="py-2.5 pe-4">
                  {format.dateTime(new Date(`${row.month}-01T00:00:00Z`), {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </td>
                <td className="py-2.5 pe-4 text-end tabular-nums">{row.jobs}</td>
                <td className="py-2.5 pe-4 text-end tabular-nums">{row.forwarded}</td>
                <td className="py-2.5 pe-4 text-end tabular-nums">{row.completed}</td>
                <td className="py-2.5 pe-4 text-end tabular-nums">
                  {format.number(row.spent, { maximumFractionDigits: 2 })}
                </td>
                <td className="py-2.5 text-end tabular-nums">{duration(row.avgTurnaroundMinutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-fg-subtle">{t("note")}</p>
    </Card>
  );
}
