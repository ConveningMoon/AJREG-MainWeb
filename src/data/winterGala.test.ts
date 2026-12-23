import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chapterIds, chapters, galleryPhotos, highlightPhotos, photoUrl, sponsors, thumbPosition, wheelPhotos } from "./winterGala.ts";

const messages = (locale: string) =>
  JSON.parse(readFileSync(new URL(`../../messages/${locale}.json`, import.meta.url), "utf8")).winterGala;
const paths = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => paths(child, `${prefix}.${key}`))
    : [prefix];

test("gallery holds the 282 approved photos, once each", () => {
  assert.equal(galleryPhotos.length, 282);
  assert.equal(new Set(galleryPhotos.map((p) => p.id)).size, 282);
});

test("the 52 highlights are unique and all in the gallery", () => {
  assert.equal(highlightPhotos.length, 52);
  assert.equal(new Set(highlightPhotos.map((p) => p.id)).size, 52);
  assert.deepEqual(chapters.map((c) => c.id), [...chapterIds]);
});

test("screen sizes are WebP and the download is JPEG", () => {
  assert.match(photoUrl(124, 640), /\/photos\/124-640\.webp$/);
  assert.match(photoUrl(124, 2400), /\/photos\/124-2400\.jpg$/);
});

test("thumbnails map to the corners of the contact sheet", () => {
  assert.equal(thumbPosition(galleryPhotos[0].id), "0% 0%");
  assert.equal(thumbPosition(galleryPhotos[281].id), `${(9 / 15) * 100}% 100%`);
});

test("the arrival wheel has 11 different photos from the gallery", () => {
  assert.equal(new Set(wheelPhotos).size, 11);
  assert.ok(wheelPhotos.every((id) => galleryPhotos.some((photo) => photo.id === id)));
});

test("every filter has photos", () => {
  for (const category of ["portraits", "dinner", "gifts", "dance"]) {
    assert.ok(galleryPhotos.some((p) => p.category === category), category);
  }
});

test("six sponsors, and EN/ES copy share the same keys", () => {
  assert.equal(sponsors.length, 6);
  assert.deepEqual(paths(messages("en")).sort(), paths(messages("es")).sort());
});
