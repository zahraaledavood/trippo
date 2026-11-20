"use client";

import { useId, useMemo, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { getProvinceName } from "@/data/provinces";
import { POPULAR_CITIES } from "@/features/search/data/popular-cities";
import { searchCities } from "@/features/search/utils/search-cities";
import type { City } from "@/features/types/city";

type CityAutocompleteProps = {
  label: string;
  placeholder?: string;
  icon?: ReactNode;
  value: City | null;
  onChange: (city: City | null) => void;
  /** "bare": no border, for use inside a combined field. */
  variant?: "boxed" | "bare";
};

export function CityAutocomplete({
  label,
  placeholder,
  icon,
  value,
  onChange,
  variant = "boxed",
}: CityAutocompleteProps) {
  const t = useTranslations("search");
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasQuery = query.trim() !== "";
  const searchResults = useMemo(() => searchCities(query), [query]);
  // Empty field: show popular cities. Typed text: show search results.
  const items = hasQuery ? searchResults : POPULAR_CITIES;
  const hasItems = items.length > 0;
  const showList = isOpen && hasItems;
  const showEmpty = isOpen && hasQuery && !hasItems;

  function select(city: City) {
    onChange(city);
    setQuery("");
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!hasItems) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!showList) setIsOpen(true);
      else setActiveIndex((index) => (index + 1) % items.length);
    } else if (event.key === "ArrowUp" && showList) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + items.length) % items.length);
    } else if (event.key === "Enter" && showList) {
      event.preventDefault(); // فرم ارسال نشود
      const city = items[activeIndex];
      if (city) select(city);
    }
  }

  return (
    <div className="relative">
      <label
        className={
          variant === "boxed"
            ? "flex min-h-[68px] items-center gap-3 rounded-2xl border border-ink/50 bg-white px-4 focus-within:ring-2 focus-within:ring-info"
            : "flex min-h-[60px] items-center gap-3 rounded-2xl px-4 focus-within:ring-2 focus-within:ring-inset focus-within:ring-info md:min-h-[66px]"
        }
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted">{label}</span>
          <input
            role="combobox"
            aria-expanded={showList}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              showList ? `${listboxId}-${activeIndex}` : undefined
            }
            autoComplete="off"
            className="w-full bg-transparent text-[17px] font-bold outline-none placeholder:font-normal placeholder:text-muted"
            value={value?.name ?? query}
            placeholder={placeholder ?? t("cityPlaceholder")}
            onFocus={(event) => {
              event.currentTarget.select();
              setActiveIndex(0);
              setIsOpen(true);
            }}
            onBlur={() => setIsOpen(false)}
            onKeyDown={handleKeyDown}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
              setIsOpen(true);
              if (value) onChange(null);
            }}
          />
        </span>
      </label>

      {showList && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={hasQuery ? label : t("popularCities")}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-lg"
        >
          {!hasQuery && (
            <li
              role="presentation"
              className="px-4 pb-1 pt-2 text-xs font-semibold text-muted"
            >
              {t("popularCities")}
            </li>
          )}
          {items.map((city, index) => (
            <li
              key={city.id}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => select(city)}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-4 py-2 ${
                index === activeIndex ? "bg-brand/20" : ""
              }`}
            >
              <span className="font-medium text-ink">{city.name}</span>
              <span className="text-sm text-ink/70">
                {getProvinceName(city.provinceId)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {showEmpty && (
        <p
          role="status"
          className="absolute inset-x-0 top-full z-30 mt-1 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink/70 shadow-lg"
        >
          {t("noResults")}
        </p>
      )}
    </div>
  );
}