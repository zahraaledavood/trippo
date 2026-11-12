import { MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TripSearchBox } from "@/features/search/components/trip-search-box";
import { Link } from "@/i18n/navigation";

type Step = {
  title: string;
  description: string;
};

export const instant = false;

export default async function Home() {
  const t = await getTranslations();

  const steps = t.raw("home.steps") as Step[];

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-line bg-white">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 text-xl font-black">
            <span>{t("common.brand")}</span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-ink">
              <MapPin size={18} />
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#search" className="rounded-lg bg-blue-50 px-3 py-2 text-info">
              {t("navigation.search")}
            </a>
            <a href="#budget" className="text-ink">
              {t("navigation.budget")}
            </a>
            <a href="#trips" className="text-ink">
              {t("navigation.myTrips")}
            </a>
          </div>

          <button className="rounded-lg border border-line px-4 py-2 text-sm">
            {t("common.login")}
          </button>
        </nav>
      </header>

      {/* Hero */}
      <section className="bg-[#f7f7f8]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-28 pt-14 md:grid-cols-2 md:pb-32">
          <div className="relative hidden h-52 items-center justify-center md:flex">
            <div className="absolute h-36 w-72 rounded-full border border-dashed border-blue-300" />

            <div className="absolute left-1/4 top-5 rounded-xl bg-blue-100 px-5 py-3 text-blue-500 shadow-sm">
              <div className="h-1.5 w-10 rounded bg-blue-400" />
              <div className="mt-2 h-1.5 w-6 rounded bg-blue-300" />
            </div>

            <div className="absolute bottom-7 right-1/4 rounded-xl bg-white px-5 py-4 shadow-sm">
              <div className="h-1.5 w-8 rounded bg-gray-200" />
              <div className="mt-2 h-2 w-14 rounded bg-brand" />
            </div>

            <div className="absolute bottom-5 left-1/4 size-5 rounded-full border-2 border-ink bg-white" />
            <div className="absolute right-1/4 top-8 size-5 rounded-full bg-brand" />
          </div>

          <div className="text-right">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {t("common.version")}
            </span>

            <h1 className="mt-5 text-3xl font-black leading-relaxed text-ink md:text-5xl">
              {t("home.title")}
            </h1>

            <p className="mt-4 max-w-xl text-md leading-8 text-muted">
              {t("home.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Search */}
      <section
        id="search"
        className="relative mx-auto -mt-12 max-w-7xl px-5"
      >
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_8px_30px_rgba(30,36,48,0.08)]">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-md font-bold">
            <span>{t("home.searchTitle")}</span>

            {["flight", "train", "bus", "car"].map((type) => (
              <span key={type} className="text-xs font-normal text-muted">
                {t(`transport.${type}`)}
              </span>
            ))}
          </div>

          <TripSearchBox />

        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="mb-8 text-center text-xl font-black text-ink">
          {t("home.howItWorks")}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <article
              key={index}
              className="rounded-2xl border border-line p-6 text-right"
            >
              <span className="mb-5 flex size-9 items-center justify-center rounded-xl bg-amber-100 font-bold text-ink">
                {index + 1}
              </span>

              <h3 className="mb-2 font-bold text-ink">{step.title}</h3>

              <p className="text-sm leading-7 text-muted">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#f7f7f8] px-5 py-5 text-center text-xs leading-6 text-muted">
        {t("footer.disclaimer")}
      </footer>
    </main>
  );
}
