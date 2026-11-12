import { getTranslations } from "next-intl/server";
import { getCityById } from "@/features/search/utils/search-cities";

type SearchPageProps = {
  searchParams: Promise<{ from?: string; to?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const t = await getTranslations("search");
  const { from, to } = await searchParams;

  const origin = getCityById(Number(from));
  const destination = getCityById(Number(to));

  if (!origin || !destination) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-10 text-ink">
        {t("invalidRoute")}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="text-xl font-black text-ink">
        {origin.name} ← {destination.name}
      </h1>
    </main>
  );
}