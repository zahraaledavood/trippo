"use client";

import { useTransition } from "react";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { DatePicker } from "@/features/search/components/date-picker";
import { Link, useRouter } from "@/i18n/navigation";
import { useTehranToday } from "@/lib/date/use-tehran-today";

type TripSummaryBarProps = {
  originId: number;
  destinationId: number;
  originName: string;
  destinationName: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
};

export function TripSummaryBar({
  originId,
  destinationId,
  originName,
  destinationName,
  date,
}: TripSummaryBarProps) {
  const t = useTranslations("search");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const today = useTehranToday();

  function changeDate(nextDate: string) {
    startTransition(() => {
      router.push({
        pathname: "/search",
        query: { from: originId, to: destinationId, date: nextDate },
      });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <p className="flex items-center gap-3 rounded-xl bg-ink/5 px-4 py-2.5 font-bold text-ink">
        <span>{originName}</span>
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-0 ltr:rotate-180" />
        <span>{destinationName}</span>
      </p>
      <div className="w-full sm:w-64">
        <DatePicker
          label={t("travelDate")}
          value={date}
          min={today}
          onChange={changeDate}
        />
      </div>
      <p role="status" className="text-sm text-muted">
        {isPending ? t("updating") : ""}
      </p>
      <Link
        href="/"
        className="ms-auto rounded-xl border border-info px-4 py-2.5 text-sm font-semibold text-info focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {t("editSearch")}
      </Link>
    </div>
  );
}