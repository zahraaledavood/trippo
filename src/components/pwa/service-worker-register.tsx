"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";

/** Registers /sw.js in production. In development a service worker would cache dev bundles. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.error("[sw] registration failed", error));
  }, []);
  return null;
}

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

/** Tells the user that what is on screen may be out of date while they are offline. */
export function OfflineNotice() {
  const t = useTranslations("pwa");
  const isOnline = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  if (isOnline) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-20 flex items-center justify-center gap-2 bg-ink px-4 py-2 text-center text-sm font-semibold text-white"
    >
      <WifiOff aria-hidden className="size-4 shrink-0 text-brand" />
      {t("offline")}
    </div>
  );
}
