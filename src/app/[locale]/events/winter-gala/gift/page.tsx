import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, MessageCircle } from "lucide-react";
import { GalaHeader } from "@/components/events/winter-gala/GalaHeader";
import { GalaSnow } from "@/components/events/winter-gala/GalaSnow";
import { GiftReveal } from "@/components/events/winter-gala/GiftReveal";
import { galaMetadata } from "@/components/events/winter-gala/metadata";
import { guides } from "@/data/winterGala";
import { Link } from "@/i18n/navigation";
import { brand } from "@/lib/brand";
import "@/components/events/winter-gala/winter-gala.css";
import "@/components/events/winter-gala/scenes.css";
import "@/components/events/winter-gala/gift.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return galaMetadata(locale, "/events/winter-gala/gift", "gift");
}

export default async function WinterGalaGift({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("winterGala");
  const included = t.raw("reveal.what") as string[];
  return (
    <main className="winter-gala wg-gift-page">
      <div className="wg-snow" aria-hidden="true"><GalaSnow /></div>
      <GalaHeader />
      <GiftReveal>
        <div>
          <h2>{t("reveal.whatTitle")}</h2>
          <ul className="wg-included">{included.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="wg-actions">
            <Link href="/contact-us" className="wg-button wg-button-gold">{t("reveal.book")}</Link>
            <a href={brand.whatsappHref} target="_blank" rel="noopener noreferrer" className="wg-button wg-button-line">
              <MessageCircle size={18} aria-hidden="true" />{t("reveal.whatsapp")}
            </a>
          </div>
          <p className="wg-fine">{t("reveal.fine")}</p>
        </div>
        <div className="wg-guides">
          <h2>{t("reveal.guidesTitle")}</h2>
          <ul>
            {guides.map((guide) => (
              <li key={guide.id}>
                <a href={guide.href} target="_blank" rel="noopener noreferrer">
                  {t(`guides.${guide.id}`)}
                  <span className="sr-only"> {t("guides.newTab")}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </GiftReveal>
    </main>
  );
}
