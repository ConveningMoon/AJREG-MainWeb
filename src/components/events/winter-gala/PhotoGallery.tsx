"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronLeft, ChevronRight, Download, Heart, Pause, Play, Share2, X } from "lucide-react";
import { photoUrl, thumbPosition, type GalaPhoto, type PhotoCategory } from "@/data/winterGala";
import { favorites } from "./favorites";

type OpenPhoto = (id: number, from?: HTMLElement) => void;
const PhotoContext = createContext<OpenPhoto>(() => {});
export const useOpenPhoto = () => useContext(PhotoContext);

const DESCRIBED = new Set([1, 4, 7, 16, 124, 161, 207, 223, 289]);
const SLIDE_MS = 3800;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function usePhotoAlt() {
  const t = useTranslations("winterGala.alt");
  return (photo: GalaPhoto) => (DESCRIBED.has(photo.id) ? t(`p${photo.id}`) : t(photo.category, { id: photo.id }));
}

export function useFavorites() {
  return useSyncExternalStore(favorites.subscribe, favorites.get, favorites.getServer);
}

export const photoSrcSet = (id: number) => `${photoUrl(id, 640)} 640w, ${photoUrl(id, 1600)} 1600w`;

// Plain picture: used by tiles and by the scenes that animate their own frame.
export function GalaImage({ photo, sizes, eager = false, alt = "" }: { photo: GalaPhoto; sizes: string; eager?: boolean; alt?: string }) {
  return (
    // Files are pre-sized in Blob, so the Next image optimizer is not used.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl(photo.id, 640)}
      srcSet={photoSrcSet(photo.id)}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
      draggable={false}
      style={{ backgroundImage: `url(data:image/webp;base64,${photo.blur})` }}
    />
  );
}

// Tiny picture cut from one shared contact sheet, so 282 of them cost one request.
export function Thumb({ id }: { id: number }) {
  return <span className="wg-thumb" aria-hidden="true" style={{ backgroundPosition: thumbPosition(id) }} />;
}

export function PhotoTile({ photo, sizes, eager = false, showHeart = false }: { photo: GalaPhoto; sizes: string; eager?: boolean; showHeart?: boolean }) {
  const open = useOpenPhoto();
  const t = useTranslations("winterGala.viewer");
  const alt = usePhotoAlt()(photo);
  return (
    <button
      type="button"
      className="wg-tile"
      data-portrait={photo.h > photo.w || undefined}
      onClick={(event) => open(photo.id, event.currentTarget)}
      aria-label={t("open", { alt })}
    >
      <GalaImage photo={photo} sizes={sizes} eager={eager} />
      {showHeart && <Heart className="wg-tile-heart" size={18} fill="currentColor" aria-hidden="true" />}
    </button>
  );
}

function PhotoViewer({
  photos, index, go, close,
}: { photos: GalaPhoto[]; index: number; go: (id: number) => void; close: () => void }) {
  const t = useTranslations("winterGala.viewer");
  const locale = useLocale();
  const altFor = usePhotoAlt();
  const liked = useFavorites();
  const strip = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const [notice, setNotice] = useState<{ id: number; key: "copied" | "shareFailed" } | null>(null);
  const [playing, setPlaying] = useState(false);
  const photo = photos[index];
  const isLiked = liked.includes(photo.id);
  const step = useCallback(
    (delta: number) => go(photos[(index + delta + photos.length) % photos.length].id),
    [go, index, photos],
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => step(1), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  // Keep the current thumbnail centred and warm both neighbours.
  useEffect(() => {
    // Next frame: on the first photo the dialog is not on screen yet.
    const frame = requestAnimationFrame(() => {
      const box = strip.current;
      const current = box?.children[index] as HTMLElement | undefined;
      if (!box || !current) return;
      const offset = current.getBoundingClientRect().left - box.getBoundingClientRect().left + current.clientWidth / 2 - box.clientWidth / 2;
      box.scrollBy({ left: offset, behavior: Math.abs(offset) > box.clientWidth || reducedMotion() ? "auto" : "smooth" });
    });
    for (const delta of [1, -1]) {
      const image = new Image();
      image.sizes = "100vw";
      image.srcset = photoSrcSet(photos[(index + delta + photos.length) % photos.length].id);
    }
    return () => cancelAnimationFrame(frame);
  }, [index, photos]);

  const manual = (delta: number) => { setPlaying(false); step(delta); };

  async function share() {
    const url = `${window.location.origin}/${locale}/events/winter-gala/photos?foto=${photo.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: t("shareTitle"), url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice({ id: photo.id, key: "copied" });
    } catch {
      setNotice({ id: photo.id, key: "shareFailed" });
    }
  }

  const message = notice?.id === photo.id ? notice.key : null;

  return (
    <div
      className="wg-viewer-body"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") manual(1);
        if (event.key === "ArrowLeft") manual(-1);
      }}
    >
      <div className="wg-viewer-bar">
        <p aria-live={playing ? "off" : "polite"}>{t("counter", { current: index + 1, total: photos.length })}</p>
        <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={t(playing ? "pause" : "slideshow")} title={t(playing ? "pause" : "slideshow")}>
          {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
        <button type="button" onClick={close} aria-label={t("close")}>
          <X size={24} aria-hidden="true" />
        </button>
      </div>
      <div
        className="wg-viewer-stage"
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        onTouchStart={(event) => { touchX.current = event.touches.length === 1 ? event.touches[0].clientX : null; }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const moved = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(moved) > 48) manual(moved < 0 ? 1 : -1);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.id}
          className="wg-viewer-photo"
          data-playing={playing || undefined}
          src={photoUrl(photo.id, 1600)}
          srcSet={photoSrcSet(photo.id)}
          sizes="100vw"
          width={photo.w}
          height={photo.h}
          alt={altFor(photo)}
        />
        <button type="button" className="wg-viewer-step wg-viewer-prev" onClick={() => manual(-1)} aria-label={t("prev")}>
          <ChevronLeft size={28} aria-hidden="true" />
        </button>
        <button type="button" className="wg-viewer-step wg-viewer-next" onClick={() => manual(1)} aria-label={t("next")}>
          <ChevronRight size={28} aria-hidden="true" />
        </button>
      </div>
      <div className="wg-viewer-actions">
        <button type="button" aria-pressed={isLiked} onClick={() => favorites.toggle(photo.id)}>
          <Heart size={20} fill={isLiked ? "currentColor" : "none"} aria-hidden="true" />
          {t(isLiked ? "saved" : "save")}
        </button>
        <a href={`${photoUrl(photo.id, 2400)}?download=1`} download={`winter-gala-2026-${photo.id}.jpg`}>
          <Download size={20} aria-hidden="true" />
          {t("download")}
        </a>
        <button type="button" onClick={share}>
          {message === "copied" ? <Check size={20} aria-hidden="true" /> : <Share2 size={20} aria-hidden="true" />}
          <span role="status">{t(message ?? "share")}</span>
        </button>
      </div>
      <div className="wg-viewer-strip" ref={strip}>
        {photos.map((item, i) => (
          <button
            key={item.id}
            type="button"
            tabIndex={-1}
            aria-current={i === index || undefined}
            aria-label={t("goTo", { number: i + 1 })}
            onClick={() => { setPlaying(false); go(item.id); }}
          >
            <Thumb id={item.id} />
          </button>
        ))}
      </div>
    </div>
  );
}

// Wraps any arrangement of pictures and owns the full-screen viewer for `photos`.
export function PhotoGallery({ photos, children }: { photos: GalaPhoto[]; children: React.ReactNode }) {
  const t = useTranslations("winterGala.viewer");
  const dialog = useRef<HTMLDialogElement>(null);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const index = photos.findIndex((photo) => photo.id === currentId);

  const open = useCallback<OpenPhoto>((id, from) => {
    const element = dialog.current;
    if (!element) return;
    const present = () => {
      flushSync(() => setCurrentId(id));
      if (!element.open) element.showModal();
    };
    const picture = from?.querySelector("img");
    if (!picture || !document.startViewTransition || reducedMotion()) { present(); return; }
    // The picture itself grows out of the page into the viewer.
    picture.style.viewTransitionName = "wg-photo";
    const transition = document.startViewTransition(() => {
      picture.style.viewTransitionName = "";
      present();
      const target = element.querySelector<HTMLElement>(".wg-viewer-photo");
      if (target) target.style.viewTransitionName = "wg-photo";
    });
    transition.finished.finally(() => {
      const target = element.querySelector<HTMLElement>(".wg-viewer-photo");
      if (target) target.style.viewTransitionName = "";
    });
  }, []);

  // A shared link (?foto=124) opens straight on that photo; unknown numbers are ignored.
  const initialPhotos = useRef(photos);
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get("foto"));
    if (!initialPhotos.current.some((item) => item.id === id)) return;
    const frame = requestAnimationFrame(() => open(id));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function onClose() {
    setCurrentId(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("foto")) {
      url.searchParams.delete("foto");
      window.history.replaceState(window.history.state, "", url);
    }
  }

  return (
    <PhotoContext.Provider value={open}>
      {children}
      <dialog ref={dialog} className="wg-viewer" aria-label={t("label")} onClose={onClose}>
        {index >= 0 && (
          <PhotoViewer photos={photos} index={index} go={setCurrentId} close={() => dialog.current?.close()} />
        )}
      </dialog>
    </PhotoContext.Provider>
  );
}

const FILTERS = ["all", "saved", "portraits", "dinner", "gifts", "dance"] as const;
type Filter = (typeof FILTERS)[number];

export function AllPhotos({ photos }: { photos: GalaPhoto[] }) {
  const t = useTranslations("winterGala.photos");
  const liked = useFavorites();
  const [filter, setFilter] = useState<Filter>("all");
  const [saving, setSaving] = useState(false);
  const visible = useMemo(() => {
    if (filter === "all") return photos;
    if (filter === "saved") return photos.filter((photo) => liked.includes(photo.id));
    return photos.filter((photo) => photo.category === (filter as PhotoCategory));
  }, [filter, liked, photos]);

  // One file at a time, with a breath in between, so browsers keep up.
  async function downloadSaved() {
    setSaving(true);
    for (const id of liked) {
      const link = document.createElement("a");
      link.href = `${photoUrl(id, 2400)}?download=1`;
      link.download = `winter-gala-2026-${id}.jpg`;
      link.click();
      await new Promise((resolve) => window.setTimeout(resolve, 700));
    }
    setSaving(false);
  }

  return (
    <PhotoGallery photos={visible}>
      <div className="wg-filters">
        <div role="group" aria-label={t("filterLabel")}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                document.querySelector(".wg-all")?.scrollIntoView({ block: "start" });
              }}
            >
              {key === "saved" && <Heart size={15} fill="currentColor" aria-hidden="true" />}
              {key === "saved" ? t("filters.saved", { count: liked.length }) : t(`filters.${key}`)}
            </button>
          ))}
        </div>
        <p aria-live="polite">{t("count", { count: visible.length })}</p>
      </div>
      {filter === "saved" && (
        <div className="wg-saved">
          <p>{t(visible.length ? "savedReady" : "savedEmpty")}</p>
          {visible.length > 0 && (
            <button type="button" className="wg-button wg-button-navy" onClick={downloadSaved} disabled={saving}>
              <Download size={18} aria-hidden="true" />
              {t(saving ? "savingAll" : "saveAll", { count: visible.length })}
            </button>
          )}
        </div>
      )}
      <div className="wg-all">
        {visible.map((photo, i) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            eager={i < 4}
            showHeart={liked.includes(photo.id)}
            sizes="(min-width: 1100px) 25vw, (min-width: 700px) 33vw, 50vw"
          />
        ))}
      </div>
    </PhotoGallery>
  );
}
