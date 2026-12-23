import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

const SITE = "https://ajrealestateva.com";
const copy = {
  home: { title: "meta.title", description: "meta.description", image: "og", version: "" },
  photos: { title: "meta.photosTitle", description: "meta.description", image: "og", version: "" },
  gift: { title: "reveal.metaTitle", description: "reveal.metaDescription", image: "gift-og", version: "?v=20261223" },
} as const;

// Unlisted pages: shared by link, kept out of search engines. The share card
// uses an absolute URL because WhatsApp ignores relative ones, and it remembers
// pictures by address: raise the version when a picture changes.
export async function galaMetadata(locale: string, path: string, page: keyof typeof copy): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "winterGala" });
  const title = t(copy[page].title);
  const description = t(copy[page].description);
  const image = `${SITE}/images/events/winter-gala/${copy[page].image}-${locale === "es" ? "es" : "en"}.jpg${copy[page].version}`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: `${SITE}/${locale}${path}`, languages: { en: `${SITE}/en${path}`, es: `${SITE}/es${path}` } },
    openGraph: {
      title,
      description,
      url: `${SITE}/${locale}${path}`,
      type: "website",
      locale: locale === "es" ? "es_US" : "en_US",
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: page === "gift" ? title : t("meta.imageAlt") }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
