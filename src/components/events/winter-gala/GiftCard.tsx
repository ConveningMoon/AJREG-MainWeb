"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Gift } from "@/lib/gala-gift";
import { Bow } from "./Scenes";

// The card itself. It leans toward the pointer and its foil catches the light.
export function GiftCard({ gift, tilt = true }: { gift: Gift; tilt?: boolean }) {
  const t = useTranslations("winterGala.card");
  const ref = useRef<HTMLDivElement>(null);

  function lean(event: React.PointerEvent) {
    const card = ref.current;
    if (!tilt || !card || event.pointerType === "touch") return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--rx", String((event.clientY - box.top) / box.height - 0.5));
    card.style.setProperty("--ry", String((event.clientX - box.left) / box.width - 0.5));
  }

  return (
    <div
      className="wg-card-space"
      onPointerMove={lean}
      onPointerLeave={() => { ref.current?.style.setProperty("--rx", "0"); ref.current?.style.setProperty("--ry", "0"); }}
    >
      <div className="wg-card" ref={ref} data-style={gift.style}>
        <span className="wg-card-art" aria-hidden="true" />
        <span className="wg-card-ribbon" aria-hidden="true"><Bow /></span>
        <div className="wg-card-text">
          <Image src="/images/logo-white_2.webp" width={160} height={94} alt="A&J Real Estate Group" className="wg-card-logo" />
          <p className="wg-card-title">{t("title")}</p>
          <p className="wg-card-note">{t(`notes.${gift.note}`)}</p>
          <dl>
            <div><dt>{t("to")}</dt><dd>{gift.to || t("toEmpty")}</dd></div>
            <div><dt>{t("from")}</dt><dd>{gift.from || t("fromEmpty")}</dd></div>
          </dl>
        </div>
        <span className="wg-card-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}
