"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "motion/react";
import { parseGift } from "@/lib/gala-gift";
import { GiftCard } from "./GiftCard";
import { Bow } from "./Scenes";

const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

// What the friend sees: a wrapped present that unties itself on tap.
export function GiftReveal({ children }: { children: React.ReactNode }) {
  const t = useTranslations("winterGala.reveal");
  const reduce = useReducedMotion();
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const gift = parseGift(hash);
  const [open, setOpen] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    title.current?.focus({ preventScroll: true });
    if (reduce) return;
    // Loaded on demand: only people who open a present need it.
    const timer = window.setTimeout(() => {
      void import("canvas-confetti").then(({ default: confetti }) => {
        void confetti({
          particleCount: 90, spread: 110, startVelocity: 34, gravity: 0.55, ticks: 320, scalar: 0.8,
          origin: { y: 0.42 }, colors: ["#ffffff", "#dbe9f4", "#c7a260", "#e4c88f"], disableForReducedMotion: true,
        });
      });
    }, 550);
    return () => window.clearTimeout(timer);
  }, [open, reduce]);

  return (
    <div className="wg-reveal" data-open={open || undefined}>
      <h1 ref={title} tabIndex={-1}>
        {open
          ? (gift.to ? t("openTitle", { to: gift.to }) : t("openTitlePlain"))
          : (gift.from ? t("title", { from: gift.from }) : t("titlePlain"))}
      </h1>
      <div className="wg-reveal-stage">
        <GiftCard gift={gift} />
        <button type="button" className="wg-wrap" onClick={() => setOpen(true)} tabIndex={open ? -1 : 0} aria-hidden={open || undefined} aria-label={t("open")}>
          <span className="wg-paper wg-paper-left" />
          <span className="wg-paper wg-paper-right" />
          <span className="wg-ribbon wg-ribbon-v" />
          <span className="wg-ribbon wg-ribbon-h" />
          <Bow />
        </button>
      </div>
      {open
        ? <div className="wg-reveal-more">{children}</div>
        : <button type="button" className="wg-button wg-button-gold" onClick={() => setOpen(true)}>{t("open")}</button>}
    </div>
  );
}
