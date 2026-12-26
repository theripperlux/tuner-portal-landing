import { getTranslations } from "next-intl/server";
import { Bot, Download, Send, SlidersHorizontal, type LucideIcon } from "lucide-react";

import { Card } from "@/features/app-ui/card";
import { IconBadge } from "@/features/app-ui/icon-badge";

const STEPS: { key: string; icon: LucideIcon }[] = [
  { key: "send", icon: Send },
  { key: "tune", icon: Bot },
  { key: "result", icon: Download },
  { key: "control", icon: SlidersHorizontal },
];

/** The Auto-Managed flow in four plain steps. */
export async function HowItWorks() {
  const t = await getTranslations("Portal.autoManaged.how");
  return (
    <Card className="p-6">
      <h2 className="font-semibold">{t("title")}</h2>
      <ol className="mt-5 grid gap-4 md:grid-cols-2">
        {STEPS.map(({ key, icon }, index) => (
          <li key={key} className="flex gap-3 rounded-xl border border-line bg-bg-raised p-4">
            <IconBadge icon={icon} />
            <div>
              <p className="font-medium">
                <span className="me-1.5 text-fg-subtle tabular-nums">{index + 1}.</span>
                {t(`${key}Title`)}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t(`${key}Body`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
