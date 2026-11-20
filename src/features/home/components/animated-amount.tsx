"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale } from "next-intl";

const DURATION_MS = 900;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerSnapshot = () => false;

type AnimatedAmountProps = {
  target: number;
  /** Wait before counting. Used to match the slip print animation. */
  delayMs: number;
  /** Start from 0 on the first paint (after a click). Not for the server render. */
  startFromZero?: boolean;
  className?: string;
};

export function AnimatedAmount({
  target,
  delayMs,
  startFromZero = false,
  className,
}: AnimatedAmountProps) {
  const locale = useLocale();
  const prefersReducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // The server renders the final amount. No JavaScript = correct number.
  const [value, setValue] = useState(startFromZero ? 0 : target);

  useEffect(() => {
    if (prefersReducedMotion) return;
    let frame = 0;
    const startAt = performance.now() + delayMs;

    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startAt) / DURATION_MS));
      setValue(Math.round(target * (1 - (1 - progress) ** 3))); // ease-out
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, delayMs, prefersReducedMotion]);

  const shown = prefersReducedMotion ? target : value;

  return (
    <span className={className}>{new Intl.NumberFormat(locale).format(shown)}</span>
  );
}