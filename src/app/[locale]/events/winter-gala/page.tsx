import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { arrivalScript } from "@/components/events/winter-gala/arrival";
import { ArrivalCover } from "@/components/events/winter-gala/ArrivalCover";
import { ComeInAgain } from "@/components/events/winter-gala/ComeInAgain";
import { GalaDock } from "@/components/events/winter-gala/GalaDock";
import { GalaHeader } from "@/components/events/winter-gala/GalaHeader";
import { GalaHouse, Sash } from "@/components/events/winter-gala/GalaHouse";
import { GalaSnow } from "@/components/events/winter-gala/GalaSnow";
import { GiftStudio } from "@/components/events/winter-gala/GiftStudio";
import { HeroVideo } from "@/components/events/winter-gala/HeroVideo";
import { Letter } from "@/components/events/winter-gala/Letter";
import { GalaImage, PhotoGallery } from "@/components/events/winter-gala/PhotoGallery";
import { DanceFloor, Drapes, LongTable, PhotoBooth, Prints, WrappedGifts } from "@/components/events/winter-gala/Scenes";
import { galaMetadata } from "@/components/events/winter-gala/metadata";
import {
  chapterPhotos, galleryPhotos, getPhoto, highlightPhotos, showGiftSection, sponsors, type ChapterId,
} from "@/data/winterGala";
import { Link } from "@/i18n/navigation";
import "@/components/events/winter-gala/winter-gala.css";
import "@/components/events/winter-gala/cover.css";
import "@/components/events/winter-gala/scenes.css";
import "@/components/events/winter-gala/gift.css";

const PATH = "/events/winter-gala";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return galaMetadata(locale, PATH, "home");
}

export default async function WinterGalaRecap({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("winterGala");
  const head = (id: ChapterId) => (
    <div className="wg-chapter-head">
      <h3 id={`wg-${id}`}>{t(`chapters.${id}.title`)}</h3>
      <p>{t(`chapters.${id}.body`)}</p>
    </div>
  );

  return (
    <main className="winter-gala">
      <div className="wg-arrival" suppressHydrationWarning>
        {/* Static string, no user data: hides the cover before first paint for returning visitors. */}
        <script dangerouslySetInnerHTML={{ __html: arrivalScript }} />
        <ArrivalCover />
        <noscript><style>{".wg-cover{display:none}html{overflow:auto!important}"}</style></noscript>
      </div>

      <PhotoGallery photos={highlightPhotos}>
        <HeroVideo header={<GalaHeader />}>
          <h1 id="wg-title" tabIndex={-1}>{t("hero.title")}</h1>
          <div>
            <p className="wg-hero-when">{t("hero.when")}</p>
            <p className="wg-hero-lead">{t("hero.lead")}</p>
            <div className="wg-actions">
              <Link href={`${PATH}/photos`} className="wg-button wg-button-gold">{t("hero.photos")}</Link>
            </div>
          </div>
        </HeroVideo>

        <section className="wg-letter" aria-labelledby="wg-letter-title">
          <Letter>
            <h2 id="wg-letter-title">{t("letter.title")}</h2>
            <p>{t("letter.p1")}</p>
            <p>{t("letter.p2")}</p>
            <p className="wg-letter-closing">{t("letter.closing")}<strong>{t("letter.signature")}</strong></p>
          </Letter>
        </section>

        <section id="photos" className="wg-gallery" aria-labelledby="wg-gallery-title">
          <div className="wg-gallery-head">
            <h2 id="wg-gallery-title">{t("gallery.title")}</h2>
            <p>{t("gallery.lead")}</p>
          </div>
          <section className="wg-chapter" aria-labelledby="wg-night">{head("night")}<Prints photos={chapterPhotos("night")} /></section>
          <section className="wg-chapter" aria-labelledby="wg-tree">{head("tree")}<PhotoBooth photos={chapterPhotos("tree")} /></section>
          <section className="wg-chapter" aria-labelledby="wg-hosts">{head("hosts")}<Drapes photos={chapterPhotos("hosts")} /></section>
          <section className="wg-chapter wg-chapter-wide" aria-labelledby="wg-dinner">{head("dinner")}<LongTable photos={chapterPhotos("dinner")} /></section>
          <section className="wg-chapter" aria-labelledby="wg-gifts">{head("gifts")}<WrappedGifts photos={chapterPhotos("gifts")} /></section>
        </section>

        <DanceFloor photos={chapterPhotos("dance")} title={t("chapters.dance.title")} body={t("chapters.dance.body")} />

        <section className="wg-wall" aria-labelledby="wg-wall-title">
          <span className="wg-wall-photos" aria-hidden="true" />
          <div>
            <h2 id="wg-wall-title">{t("wall.title")}</h2>
            <p>{t("wall.body", { count: galleryPhotos.length })}</p>
            <Link href={`${PATH}/photos`} className="wg-button wg-button-gold">{t("wall.button")}</Link>
          </div>
        </section>
      </PhotoGallery>

      {showGiftSection && (
        <section id="gift" className="wg-gift" aria-labelledby="wg-gift-title">
          <div className="wg-gift-head">
            <h2 id="wg-gift-title">{t("giftSection.title")}</h2>
            <p>{t("giftSection.body")}</p>
          </div>
          <GiftStudio />
        </section>
      )}

      <section className="wg-sponsors" aria-labelledby="wg-sponsors-title">
        <h2 id="wg-sponsors-title">{t("sponsors.title")}</h2>
        <p>{t("sponsors.body")}</p>
        <ul>
          {sponsors.map((sponsor) => (
            <li key={sponsor.name}>
              <Image src={sponsor.logo} alt={sponsor.name} width={sponsor.w} height={sponsor.h} sizes="240px" />
            </li>
          ))}
        </ul>
      </section>

      {/* Back outside: the same house, now seen from the garden on the way home. */}
      <section className="wg-closing" aria-labelledby="wg-closing-title">
        <GalaHouse>
          <div className="wg-window">
            <div className="wg-glass wg-glass-lit"><GalaImage photo={getPhoto(223)} sizes="420px" /></div>
            <Sash side="left" />
            <Sash side="right" />
            <span className="wg-sill" aria-hidden="true" />
          </div>
        </GalaHouse>
        <div className="wg-cover-snow" aria-hidden="true"><GalaSnow /></div>
        <div className="wg-closing-copy">
          <h2 id="wg-closing-title">{t("closing.title")}</h2>
          <p>{t("closing.body")}</p>
          <div className="wg-actions">
            <ComeInAgain />
            <Link href="/contact-us" className="wg-button wg-button-line">{t("closing.contact")}</Link>
          </div>
        </div>
      </section>
      <GalaDock showGift={showGiftSection} />
    </main>
  );
}
