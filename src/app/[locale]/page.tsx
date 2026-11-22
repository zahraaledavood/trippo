import { ArrowLeft, BedDouble, Bus, Car, Plane, TrainFront, Ellipsis } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { BudgetSlip } from "@/features/home/components/budget-slip";
import { TripSearchBox } from "@/features/search/components/trip-search-box";
import { POPULAR_ROUTES } from "@/features/search/data/popular-routes";
import { Link } from "@/i18n/navigation";

// "live": a real provider is connected. "soon": no source yet, so no prices are shown.
const COSTS: ReadonlyArray<{ id: string; Icon: LucideIcon; status: "live" | "soon" }> = [
  { id: "bus", Icon: Bus, status: "live" },
  { id: "car", Icon: Car, status: "soon" },
  { id: "train", Icon: TrainFront, status: "soon" },
  { id: "flight", Icon: Plane, status: "soon" },
  { id: "stay", Icon: BedDouble, status: "soon" },
  { id: "other", Icon: Ellipsis, status: "soon" },
];

export const instant = false;

export default async function HomePage() {
  const t = await getTranslations("landing");
  

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <section className="
        relative
        bg-brand
        rounded-br-[clamp(140px,18vw,280px)]
      ">
        {/* Hero content */}
      
        <svg
           className="
             absolute bottom-0 right-0
             w-[clamp(140px,18vw,280px)]
             aspect-square
             overflow-visible
             pointer-events-none
             z-10
           "
           viewBox="0 0 280 280"
           fill="none"
           aria-hidden="true"
         >
           <defs>
             <marker
               id="corner-arrow"
               markerWidth="12"
               markerHeight="12"
               refX="9"
               refY="6"
               orient="auto"
               markerUnits="userSpaceOnUse"
             >
               <path
                 d="M2 2 L10 6 L2 10"
                 stroke="#1F2937"
                 strokeWidth="2.5"
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 fill="none"
               />
             </marker>
           </defs>
       
           <path
             d="M 0 280 A 280 280 0 0 0 250 120"
             stroke="#1F2937"
             strokeWidth="2.5"
             strokeLinecap="round"
             markerEnd="url(#corner-arrow)"
           />
         </svg>
        <SiteHeader />
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-10 gap-y-12 px-5 pb-40 pt-10 sm:px-12 lg:pb-40 lg:pt-14">
          <div className="min-w-0 flex-1 basis-[420px]">
            <h1 className="mb-6 text-4xl font-black leading-[1.3] tracking-tight sm:text-6xl lg:text-[68px] lg:leading-[1.25]">
              <span className="block">{t("titleLine1")}</span>
              <span className="block">{t("titleLine2")}</span>
            </h1>
            <p className="max-w-[470px] text-lg font-medium leading-loose sm:text-xl">
              {t("subtitle")}
            </p>
          </div>
          <BudgetSlip />
        </div>
      </section>

      <section className="px-4 sm:px-12">
        <div className="relative z-10 mx-auto -mt-24 max-w-[1200px] rounded-[28px] bg-white p-4 shadow-[0_24px_60px_rgba(30,36,48,0.16)] sm:-mt-28 sm:p-6">
          <h2 className="sr-only">{t("searchTitle")}</h2>
          <TripSearchBox />
        </div>
      </section>

      <section className="px-5 pb-16 pt-20 sm:px-12 lg:pb-24 lg:pt-28">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-start justify-between gap-x-16 gap-y-10">
          <div className="min-w-0 flex-1 basis-80">
            <h2 className="mb-4 text-3xl font-extrabold leading-snug sm:text-4xl">
              {t("ledgerTitle")}
            </h2>
            <p className="max-w-sm text-lg leading-loose text-muted">
              {t("ledgerIntro")}
            </p>
          </div>

          <ul className="min-w-0 flex-[1.6_1_480px] border-t-2 border-ink">
            {COSTS.map(({ id, Icon, status }) => (
              <li
                key={id}
                className="flex items-center gap-3 border-b border-line py-5 sm:gap-4 sm:py-[22px]"
              >
                <Icon aria-hidden className="size-7 shrink-0" strokeWidth={1.8} />
                <div className="min-w-0">
                  <p className="text-xl font-extrabold sm:text-[22px]">
                    {t(`costs.${id}.name`)}
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {t(`costs.${id}.detail`)}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="mt-3 hidden h-0 min-w-6 flex-1 border-b-2 border-dotted border-ink/40 sm:block"
                />
                <span
                  className={`ms-auto shrink-0 rounded-full px-4 py-1.5 text-sm sm:ms-0 ${
                    status === "live"
                      ? "bg-ink font-bold text-white"
                      : "border-[1.5px] border-muted font-semibold text-muted"
                  }`}
                >
                  {status === "live" ? t("statusActive") : t("statusSoon")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#F7F7F8] px-5 pb-20 pt-14 sm:px-12 sm:pt-[72px]">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="mb-6 text-2xl font-extrabold sm:text-3xl">{t("routesTitle")}</h2>
          <ul className="grid border-t-2 border-ink md:grid-cols-2 md:gap-x-16">
            {POPULAR_ROUTES.map(({ from, to }) => (
              <li key={`${from.id}-${to.id}`}>
                <Link
                  href={{ pathname: "/search", query: { from: from.id, to: to.id } }}
                  className="flex min-h-11 items-center justify-between gap-4 border-b border-line py-5 text-xl font-bold hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info sm:py-[22px] sm:text-2xl"
                >
                  <span>
                    {from.name} ← {to.name}
                  </span>
                  <ArrowLeft aria-hidden className="size-[22px] shrink-0 ltr:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mt-auto bg-ink px-5 py-8 sm:px-12 sm:py-10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <span dir="ltr" className="text-2xl font-extrabold text-white">
            Trippo
          </span>
          <p className="max-w-[620px] text-sm leading-loose text-line">{t("footerNote")}</p>
        </div>
      </footer>
    </div>
  );
}
