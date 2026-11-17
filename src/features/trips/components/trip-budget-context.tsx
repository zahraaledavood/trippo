"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { TripOption } from "@/features/trips/types";

type TripBudgetValue = {
  selected: TripOption | null;
  toggle: (option: TripOption) => void;
  clear: () => void;
};

const TripBudgetContext = createContext<TripBudgetValue | null>(null);

export function TripBudgetProvider({ children }: { children: ReactNode }) {
  // One transport pick for now. Several legs and lodging come later.
  const [selected, setSelected] = useState<TripOption | null>(null);

  const value = useMemo<TripBudgetValue>(
    () => ({
      selected,
      toggle: (option) =>
        setSelected((current) => (current?.id === option.id ? null : option)),
      clear: () => setSelected(null),
    }),
    [selected],
  );

  return <TripBudgetContext value={value}>{children}</TripBudgetContext>;
}

export function useTripBudget(): TripBudgetValue {
  const value = useContext(TripBudgetContext);
  if (!value) throw new Error("useTripBudget must be used inside TripBudgetProvider");
  return value;
}