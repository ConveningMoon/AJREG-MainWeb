"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Download, Link2, Mail, MessageCircle, Star } from "lucide-react";
import { brand } from "@/lib/brand";
import {
  cleanName, emailShare, giftHash, giftNotes, giftStyles, NAME_MAX, whatsappShare, type Gift,
} from "@/lib/gala-gift";
import { GiftCard } from "./GiftCard";
import { giftImage } from "./gift-image";

type Step = "review" | "write" | "ready";

// Three short steps: an invitation to review, the names, and one-tap sharing.
// The review is asked for first but never required. Google does not allow
// anything to be given in exchange for one, so both paths lead to the card.
export function GiftStudio() {
  const t = useTranslations("winterGala.studio");
  const tCard = useTranslations("winterGala.card");
  const locale = useLocale();
  const [step, setStep] = useState<Step>("review");
  const [reviewed, setReviewed] = useState(false);
  const [made, setMade] = useState(false);
  const [gift, setGift] = useState<Gift>({ to: "", from: "", note: "dream", style: "night" });
  const [notice, setNotice] = useState<"copied" | "copyFailed" | "imageFailed" | null>(null);
  const [drawing, setDrawing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const url = () => `${window.location.origin}/${locale}/events/winter-gala/gift${giftHash(gift)}`;
  const text = () => t(gift.to ? "message" : "messagePlain", { to: gift.to, url: url() });
  const set = (values: Partial<Gift>) => { setNotice(null); setGift((value) => ({ ...value, ...values })); };

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setNotice("copied");
    } catch {
      setNotice("copyFailed");
    }
  }

  async function saveImage() {
    setDrawing(true);
    setNotice(null);
    try {
      const blob = await giftImage(gift, {
        title: tCard("title"),
        note: tCard(`notes.${gift.note}`),
        toLabel: tCard("to"),
        fromLabel: tCard("from"),
        to: gift.to || tCard("toEmpty"),
        from: gift.from || tCard("fromEmpty"),
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = t("fileName");
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    } catch {
      setNotice("imageFailed");
    } finally {
      setDrawing(false);
    }
  }

  const steps: Step[] = ["review", "write", "ready"];

  return (
    <div className="wg-studio" data-step={step}>
      <div className="wg-studio-card"><GiftCard gift={gift} /></div>
      <div className="wg-studio-panel">
        <ol className="wg-steps" aria-label={t("progress")}>
          {steps.map((key, i) => (
            <li key={key} aria-current={step === key ? "step" : undefined} data-done={i < steps.indexOf(step) || undefined}>
              {/* Any step already reached stays one tap away, and nothing typed is lost. */}
              <button type="button" onClick={() => setStep(key)} disabled={key === "ready" && !made}>{t(`steps.${key}`)}</button>
            </li>
          ))}
        </ol>

        {step === "review" && (
          <div className="wg-step" key="review">
            <h3 ref={heading} tabIndex={-1}>{t(reviewed ? "review.thanks" : "review.title")}</h3>
            <p>{t(reviewed ? "review.thanksBody" : "review.body")}</p>
            <div className="wg-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={34} strokeWidth={1.25} style={{ animationDelay: `${i * 110}ms` }} />)}
            </div>
            <div className="wg-actions">
              <a className={`wg-button ${reviewed ? "wg-button-line" : "wg-button-gold"}`} href={brand.googleReviewUrl} target="_blank" rel="noopener noreferrer" onClick={() => setReviewed(true)}>
                {t(reviewed ? "review.writeAgain" : "review.write")}
              </a>
              <button type="button" className={`wg-button ${reviewed ? "wg-button-gold" : "wg-button-line"}`} onClick={() => setStep("write")}>
                {t("review.continue")}
              </button>
            </div>
            {!reviewed && <p className="wg-fine">{t("review.voluntary")}</p>}
          </div>
        )}

        {step === "write" && (
          <form className="wg-step" key="write" onSubmit={(event) => { event.preventDefault(); setMade(true); setStep("ready"); }}>
            <h3 ref={heading} tabIndex={-1}>{t("write.title")}</h3>
            <div className="wg-names">
              <label>{t("write.to")}
                <input value={gift.to} maxLength={NAME_MAX} autoComplete="off" onChange={(event) => set({ to: cleanName(event.target.value) })} placeholder={t("write.toExample")} />
              </label>
              <label>{t("write.from")}
                <input value={gift.from} maxLength={NAME_MAX} autoComplete="given-name" onChange={(event) => set({ from: cleanName(event.target.value) })} placeholder={t("write.fromExample")} />
              </label>
            </div>
            <fieldset>
              <legend>{t("write.note")}</legend>
              <div className="wg-notes">
                {giftNotes.map((note) => (
                  <label key={note}><input type="radio" name="note" checked={gift.note === note} onChange={() => set({ note })} /><span>{tCard(`notes.${note}`)}</span></label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>{t("write.style")}</legend>
              <div className="wg-swatches">
                {giftStyles.map((style) => (
                  <label key={style}>
                    <input type="radio" name="style" checked={gift.style === style} onChange={() => set({ style })} />
                    <span className="wg-swatch" data-style={style} aria-hidden="true" />{t(`styles.${style}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="wg-actions">
              <button type="submit" className="wg-button wg-button-gold">{t("write.create")}</button>
              <button type="button" className="wg-button wg-button-line" onClick={() => setStep("review")}>{t("write.back")}</button>
            </div>
          </form>
        )}

        {step === "ready" && (
          <div className="wg-step" key="ready">
            <h3 ref={heading} tabIndex={-1}>{gift.to ? t("ready.title", { to: gift.to }) : t("ready.titlePlain")}</h3>
            <p>{t("ready.body")}</p>
            <div className="wg-share">
              <a className="wg-button wg-button-gold" href={whatsappShare(text())} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={20} aria-hidden="true" />{t("ready.whatsapp")}
              </a>
              <a className="wg-button wg-button-gold" href={emailShare(t(gift.from ? "subject" : "subjectPlain", { from: gift.from }), text())}>
                <Mail size={20} aria-hidden="true" />{t("ready.email")}
              </a>
              <button type="button" className="wg-button wg-button-line" onClick={copy}>
                {notice === "copied" ? <Check size={18} aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}
                {t(notice === "copied" ? "ready.copied" : "ready.copy")}
              </button>
              <button type="button" className="wg-button wg-button-line" onClick={saveImage} disabled={drawing}>
                <Download size={18} aria-hidden="true" />{t(drawing ? "ready.drawing" : "ready.image")}
              </button>
            </div>
            <p role="status" className="wg-fine">{notice && notice !== "copied" ? t(`ready.${notice}`) : ""}</p>
            <button type="button" className="wg-text-button" onClick={() => setStep("write")}>{t("ready.edit")}</button>
            <button type="button" className="wg-text-button" onClick={() => { setGift({ ...gift, to: "" }); setStep("write"); }}>{t("ready.another")}</button>
          </div>
        )}
      </div>
    </div>
  );
}
