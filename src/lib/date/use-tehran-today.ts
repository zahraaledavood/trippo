"use client";

import { useSyncExternalStore } from "react";
import { tehranTodayIso } from "@/lib/date/jalaali";

const subscribe = () => () => {}; // The clock is read on each render. No push updates.
const getClientSnapshot = () => tehranTodayIso();
const getServerSnapshot = (): string | undefined => undefined;

/** Today in Tehran (YYYY-MM-DD). `undefined` on the server and during hydration. */
export function useTehranToday(): string | undefined {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}