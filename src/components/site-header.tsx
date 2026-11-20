import { MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";

/** `compact`: the thin bar on inner pages, aligned with their 74rem content column. */
export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header
      className={
        compact
          ? "mx-auto flex max-w-[74rem] items-center justify-between gap-4 px-4 py-3 sm:px-6"
          : "mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 pt-6 sm:px-12"
      }
    >
      <Link
        href="/"
        className="flex items-center gap-2.5 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-ink">
          <MapPin aria-hidden className="size-[22px] text-brand" strokeWidth={2.2} />
        </span>
        <span dir="ltr" className="text-2xl font-extrabold tracking-tight">
          Trippo
        </span>
      </Link>
    </header>
  );
}