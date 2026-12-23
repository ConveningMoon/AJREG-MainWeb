"use client";

import { useTranslations } from "next-intl";
import { ARRIVED_KEY } from "./arrival";

// Replays the arrival: forget the visit and load the page from the door.
export function ComeInAgain() {
  const t = useTranslations("winterGala.closing");
  return (
    <button
      type="button"
      className="wg-button wg-button-gold"
      onClick={() => {
        try { sessionStorage.removeItem(ARRIVED_KEY); } catch { /* the page still reloads from the top */ }
        window.history.scrollRestoration = "manual";
        window.location.assign(window.location.pathname);
      }}
    >
      {t("again")}
    </button>
  );
}
