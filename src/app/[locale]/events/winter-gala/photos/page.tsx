import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { GalaDock } from "@/components/events/winter-gala/GalaDock";
import { GalaHeader } from "@/components/events/winter-gala/GalaHeader";
import { AllPhotos } from "@/components/events/winter-gala/PhotoGallery";
import { galaMetadata } from "@/components/events/winter-gala/metadata";
import { galleryPhotos, showGiftSection } from "@/data/winterGala";
import { Link } from "@/i18n/navigation";
import "@/components/events/winter-gala/winter-gala.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return galaMetadata(locale, "/events/winter-gala/photos", "photos");
}

export default async function WinterGalaPhotos({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("winterGala.photos");
  return (
    <main className="winter-gala">
      <div className="wg-photos-head">
        <GalaHeader />
        <div>
          <Link href="/events/winter-gala" className="wg-back">
            <ArrowLeft size={18} aria-hidden="true" />
            {t("back")}
          </Link>
          <h1>{t("title")}</h1>
          <p>{t("lead")}</p>
        </div>
      </div>
      <AllPhotos photos={galleryPhotos} />
      <GalaDock page="photos" showGift={showGiftSection} />
    </main>
  );
}
