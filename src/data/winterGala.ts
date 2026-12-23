// Winter Gala 2026 — recap page facts and media map.
// Photo numbers are the photographer's file numbers, so a photo can be found
// again in the original delivery. Visible copy lives in messages (`winterGala`).
import photoManifest from "./winterGalaPhotos.json" with { type: "json" };

// Heavy media lives in Vercel Blob, already resized. The override exists so the
// page can be previewed against local files before anything is uploaded.
const MEDIA_BASE =
  process.env.NEXT_PUBLIC_WINTER_GALA_MEDIA_BASE ??
  "https://0f1swnfk31oszxu1.public.blob.vercel-storage.com/events/winter-gala";

export type PhotoSize = 640 | 1600 | 2400;
export type PhotoCategory = "portraits" | "dinner" | "gifts" | "dance" | "details";
export type GalaPhoto = { id: number; w: number; h: number; blur: string; category: PhotoCategory };

// 640 and 1600 are WebP for the screen; 2400 is the JPEG people download.
export function photoUrl(id: number, size: PhotoSize) {
  return `${MEDIA_BASE}/photos/${id}-${size}.${size === 2400 ? "jpg" : "webp"}`;
}

export const recap = {
  src: `${MEDIA_BASE}/video/winter-gala-recap.mp4`,
  /** Twelve silent seconds that move behind the title; starts on the poster frame. */
  teaser: `${MEDIA_BASE}/video/winter-gala-teaser.mp4`,
  poster: "/images/events/winter-gala/recap-poster.webp",
  posterBlur: "UklGRloAAABXRUJQVlA4IE4AAADwAQCdASoQAAkAA4BaJbACdADc+PZKN4AA/uW86KS9TNG0HTfPnJCZcTHZ6vsNaIUY1IFr7FDkBNXHJMc3CbEZduePUpHKns7IwOq+AAA=",
};

// The wheel behind the arrival window: dancing and portraits take turns. It
// needs exactly 11 photos; the twelfth place is the opening frame of the video,
// where the wheel stops before the window opens onto it.
export const wheelPhotos = [283, 36, 289, 354, 344, 226, 332, 75, 294, 196, 288];

// Set to false to publish without the "gift to share" section.
export const showGiftSection = true;

export const chapterIds = ["night", "tree", "hosts", "dinner", "gifts", "dance"] as const;
export type ChapterId = (typeof chapterIds)[number];

export const chapters: { id: ChapterId; photos: number[] }[] = [
  { id: "night", photos: [16, 1, 4, 7] },
  { id: "tree", photos: [36, 98, 43, 75, 112, 69, 92, 119, 354, 126, 142, 24, 149, 151, 196, 237, 278, 281] },
  { id: "hosts", photos: [161, 124, 223] },
  { id: "dinner", photos: [87, 137, 154, 212, 216, 168, 219, 226] },
  { id: "gifts", photos: [359, 207, 360, 361, 364] },
  { id: "dance", photos: [268, 231, 283, 294, 287, 304, 351, 271, 288, 332, 274, 344, 289, 325] },
];

const DETAILS = new Set([1, 7, 16]);
const DINNER = new Set([
  3, 4, 6, 87, 120, 123, 128, 131, 132, 137, 138, 154, 155, 157, 158, 159, 164, 166, 168, 171, 174, 176, 182, 189,
  210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 221, 222, 226, 227, 228, 291,
]);
const DANCE = new Set([
  85, 86, 134, 194, 229, 230, 231, 239, 240, 241, 242, 243, 244, 245, 248, 250, 251, 266, 267, 268, 269, 271, 272, 274,
]);
const DANCE_PORTRAITS = new Set([299, 353, 354]);

export function categoryOf(id: number): PhotoCategory {
  if (DETAILS.has(id)) return "details";
  if (id === 207 || id >= 355) return "gifts";
  if (DINNER.has(id)) return "dinner";
  if (DANCE.has(id) || (id >= 282 && !DANCE_PORTRAITS.has(id))) return "dance";
  return "portraits";
}

export const galleryPhotos: GalaPhoto[] = photoManifest.map((photo) => ({
  ...photo,
  category: categoryOf(photo.id),
}));

const byId = new Map(galleryPhotos.map((photo) => [photo.id, photo]));

export function getPhoto(id: number): GalaPhoto {
  const photo = byId.get(id);
  if (!photo) throw new Error(`Winter Gala photo ${id} is not in the manifest`);
  return photo;
}

export const highlightPhotos: GalaPhoto[] = [
  ...chapters.flatMap((chapter) => chapter.photos),
].map(getPhoto);

export const chapterPhotos = (id: ChapterId) =>
  chapters.find((chapter) => chapter.id === id)!.photos.map(getPhoto);

// thumbs.webp is one contact sheet with every gallery photo, in manifest order.
const SHEET_COLUMNS = 16;
const SHEET_ROWS = Math.ceil(galleryPhotos.length / SHEET_COLUMNS);
const order = new Map(galleryPhotos.map((photo, index) => [photo.id, index]));

export function thumbPosition(id: number) {
  const index = order.get(id) ?? 0;
  const column = index % SHEET_COLUMNS;
  const row = Math.floor(index / SHEET_COLUMNS);
  return `${(column / (SHEET_COLUMNS - 1)) * 100}% ${(row / (SHEET_ROWS - 1)) * 100}%`;
}

const LOGOS = "/images/events/winter-gala";
export const sponsors = [
  { name: "Veterans United Home Loans", logo: `${LOGOS}/veterans-united.webp`, w: 1114, h: 210 },
  { name: "Chartway Credit Union", logo: `${LOGOS}/chartway.webp`, w: 963, h: 239 },
  { name: "Atlantic Coast Mortgage", logo: `${LOGOS}/atlantic-coast-mortgage.webp`, w: 972, h: 214 },
  { name: "Goosehead Insurance · The Torcia Agency", logo: `${LOGOS}/goosehead-torcia.webp`, w: 480, h: 561 },
  { name: "Lind's Property Inspections", logo: `${LOGOS}/linds.webp`, w: 663, h: 872 },
  { name: "Latin Solutions & Services", logo: `${LOGOS}/latin-solutions.webp`, w: 532, h: 438 },
];

// Guides that already exist; titles stay in each guide's own language.
export const guides = [
  { id: "hispanic", href: "https://lm.ajrealestateva.com/guia-para-familias-hispanas" },
  { id: "firstHome", href: "https://lm.ajrealestateva.com/your-first-home-hampton-roads" },
  { id: "military", href: "https://lm.ajrealestateva.com/pcs-homebuyers-playbook" },
  { id: "brazilian", href: "https://lm.ajrealestateva.com/guia-para-familias-brasileiras" },
] as const;
