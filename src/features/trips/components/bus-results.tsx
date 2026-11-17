import { getLocale, getTranslations } from "next-intl/server";
import { searchBuses } from "@/mcp/mrbilit/buses";
import type { City } from "@/features/types/city";
import type { ModeResult } from "@/features/trips/types";

type BusResultsProps = {
  origin: City;
  destination: City;
  date?: string;
};

/** Tomorrow in Tehran as YYYY-MM-DD. */
function defaultDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(
    new Date(Date.now() + 24 * 60 * 60 * 1000),
  );
}

export async function BusResults({ origin, destination, date }: BusResultsProps) {
  const [t, locale] = await Promise.all([getTranslations("search"), getLocale()]);
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : defaultDate();

  let result: ModeResult;
  try {
    result = await searchBuses(origin, destination, day);
  } catch (error) {
    console.error("[bus-results]", error);
    return <p role="alert" className="text-muted">{t("loadError")}</p>;
  }

  if (result.status === "unavailable") {
    return <p className="text-muted">{t("noBuses")}</p>;
  }

  const number = new Intl.NumberFormat(locale);

  return (
    <ul className="space-y-3">
      {result.options.map((o) => (
        <li key={o.id} className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-ink">{o.provider}</p>
              <p className="text-sm text-muted">
                <span dir="ltr">{o.departureAt.slice(11, 16)}</span>
                {o.arrivalAt && (
                  <>
                    {" – "}
                    <span dir="ltr">{o.arrivalAt.slice(11, 16)}</span>
                  </>
                )}
              </p>
              {o.tags.length > 0 && (
                <p className="mt-1 text-xs text-muted">{o.tags.join("، ")}</p>
              )}
            </div>
            <div className="text-end">
              {o.priceToman === null ? (
                <p className="text-muted">{t("priceUnknown")}</p>
              ) : (
                <p className="font-bold text-ink">
                  {number.format(o.priceToman)} {t("toman")}
                </p>
              )}
              <p className="text-xs text-muted">{t("perSeat")}</p>
              {o.seatsLeft !== null && (
                <p className="text-xs text-muted">
                  {t("seatsLeft", { count: o.seatsLeft })}
                </p>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}