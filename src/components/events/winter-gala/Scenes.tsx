"use client";

// One scene per chapter of the night. Each has a single idea taken from the
// party itself: the photo booth by the tree, the venue's sheer drapes, the
// plaid-wrapped prizes, the lights over the dance floor.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { LazyMotion, domAnimation, m, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Expand, Pause, Play } from "lucide-react";
import type { GalaPhoto } from "@/data/winterGala";
import { GalaImage, PhotoTile, Thumb, useOpenPhoto, usePhotoAlt } from "./PhotoGallery";

const settle = [0.16, 1, 0.3, 1] as const;

/* Prints dropped on the table, one after another. */
const PRINTS = [
  { rotate: -5, y: 0 }, { rotate: 3, y: 26 }, { rotate: -2, y: -8 }, { rotate: 5, y: 18 },
];
export function Prints({ photos }: { photos: GalaPhoto[] }) {
  const reduce = useReducedMotion();
  return (
    <LazyMotion features={domAnimation}>
      <div className="wg-prints">
        {photos.map((photo, i) => (
          <m.div
            key={photo.id}
            className="wg-print"
            initial={reduce ? false : { opacity: 0, y: -140, rotate: PRINTS[i].rotate * -3, scale: 1.25 }}
            whileInView={{ opacity: 1, y: PRINTS[i].y, rotate: PRINTS[i].rotate, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75, delay: i * 0.16, ease: settle }}
          >
            <PhotoTile photo={photo} sizes="(min-width: 800px) 28vw, 46vw" />
          </m.div>
        ))}
      </div>
    </LazyMotion>
  );
}

/* Everyone stood on the same spot by the tree, so flipping through the
   portraits looks like a photo booth: the tree stays and the people change. */
export function PhotoBooth({ photos }: { photos: GalaPhoto[] }) {
  const t = useTranslations("winterGala.booth");
  const tViewer = useTranslations("winterGala.viewer");
  const altFor = usePhotoAlt();
  const open = useOpenPhoto();
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { amount: 0.5 });
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const running = playing && visible && !reduce;
  const count = photos.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setCurrent((value) => (value + 1) % count), 2400);
    return () => window.clearTimeout(timer);
  }, [running, current, count]);

  useEffect(() => {
    const box = strip.current;
    const item = box?.children[current] as HTMLElement | undefined;
    if (box && item) box.scrollTo({ left: item.offsetLeft - box.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [current]);

  const pick = (value: number) => { setPlaying(false); setCurrent((value + count) % count); };

  return (
    <div className="wg-booth">
      <div className="wg-booth-stage" ref={stage}>
        {photos.map((photo, i) => {
          // Only the neighbours are mounted; the rest load as the album advances.
          const near = [0, 1, count - 1].includes((i - current + count) % count);
          return near ? (
            <div key={photo.id} className="wg-booth-frame" data-current={i === current || undefined}>
              <GalaImage photo={photo} sizes="(min-width: 1280px) 1080px, 94vw" />
            </div>
          ) : null;
        })}
        {!reduce && <span key={current} className="wg-booth-flash" aria-hidden="true" />}
        <button
          type="button"
          className="wg-booth-open"
          aria-label={tViewer("open", { alt: altFor(photos[current]) })}
          onClick={(event) => {
            setPlaying(false);
            open(photos[current].id, event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-current]") ?? undefined);
          }}
        >
          <Expand size={20} aria-hidden="true" />
        </button>
        <div className="wg-booth-controls">
          <button type="button" onClick={() => pick(current - 1)} aria-label={tViewer("prev")}><ArrowLeft size={20} aria-hidden="true" /></button>
          {!reduce && (
            <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={t(playing ? "pause" : "play")}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
          )}
          <button type="button" onClick={() => pick(current + 1)} aria-label={tViewer("next")}><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="wg-booth-strip" ref={strip}>
        {photos.map((photo, i) => (
          <button key={photo.id} type="button" aria-current={i === current || undefined} aria-label={tViewer("goTo", { number: i + 1 })} onClick={() => pick(i)}>
            <Thumb id={photo.id} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* The venue's white drapes part over the hosts. */
export function Drapes({ photos }: { photos: GalaPhoto[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.45 });
  return (
    <div className="wg-drapes" ref={ref} data-open={seen || reduce || undefined}>
      <div>
        {photos.map((photo, i) => <PhotoTile key={photo.id} photo={photo} sizes={i ? "(min-width: 800px) 32vw, 47vw" : "(min-width: 800px) 64vw, 94vw"} />)}
      </div>
      <span className="wg-drape wg-drape-left" aria-hidden="true" />
      <span className="wg-drape wg-drape-right" aria-hidden="true" />
    </div>
  );
}

/* One long table: walk along it sideways. */
export function LongTable({ photos }: { photos: GalaPhoto[] }) {
  const t = useTranslations("winterGala.table");
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const box = track.current;
    box?.scrollBy({ left: direction * box.clientWidth * 0.7, behavior: "smooth" });
  };
  return (
    <div className="wg-table">
      <div className="wg-table-track" ref={track} tabIndex={0} role="group" aria-label={t("label")}>
        {photos.map((photo) => <PhotoTile key={photo.id} photo={photo} sizes="(min-width: 800px) 46vw, 80vw" />)}
      </div>
      <div className="wg-table-controls">
        <button type="button" onClick={() => move(-1)} aria-label={t("back")}><ArrowLeft size={22} aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} aria-label={t("forward")}><ArrowRight size={22} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

/* The prizes were wrapped in green-and-gold plaid. So are these. */
export function WrappedGifts({ photos }: { photos: GalaPhoto[] }) {
  const t = useTranslations("winterGala.wrapped");
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const [opened, setOpened] = useState<number[]>([]);
  // The first one opens by itself, which is all the instruction people need.
  const isOpen = (id: number, i: number) => reduce || opened.includes(id) || (i === 0 && seen);
  const allOpen = photos.every((photo, i) => isOpen(photo.id, i));
  return (
    <div className="wg-wrapped" ref={ref}>
      <div className="wg-wrapped-grid">
        {photos.map((photo, i) => {
          const open = isOpen(photo.id, i);
          return (
            <div key={photo.id} className="wg-present" data-open={open || undefined}>
              <PhotoTile photo={photo} sizes="(min-width: 800px) 48vw, 94vw" />
              {!reduce && (
                <button
                  type="button"
                  className="wg-wrap"
                  tabIndex={open ? -1 : 0}
                  aria-hidden={open || undefined}
                  aria-label={t("open", { number: i + 1 })}
                  onClick={() => setOpened((value) => [...value, photo.id])}
                >
                  <span className="wg-paper wg-paper-left" />
                  <span className="wg-paper wg-paper-right" />
                  <span className="wg-ribbon wg-ribbon-v" />
                  <span className="wg-ribbon wg-ribbon-h" />
                  <Bow />
                </button>
              )}
            </div>
          );
        })}
      </div>
      {!allOpen && (
        <button type="button" className="wg-button wg-button-line" onClick={() => setOpened(photos.map((photo) => photo.id))}>
          {t("openAll")}
        </button>
      )}
    </div>
  );
}

export function Bow() {
  return (
    <svg className="wg-bow" viewBox="0 0 120 90" aria-hidden="true">
      <path d="M57 48 C40 66 34 78 26 88 L42 84 L48 90 C52 76 58 62 62 52Z" fill="#a9843f" />
      <path d="M63 48 C80 66 86 78 94 88 L78 84 L72 90 C68 76 62 62 58 52Z" fill="#b8924c" />
      <path d="M60 44 C44 14 14 2 6 16 C-2 32 26 52 60 46Z" fill="#d8b878" />
      <path d="M60 44 C46 26 28 16 18 22 C14 32 36 44 60 45Z" fill="#a9843f" />
      <path d="M60 44 C76 14 106 2 114 16 C122 32 94 52 60 46Z" fill="#cda967" />
      <path d="M60 44 C74 26 92 16 102 22 C106 32 84 44 60 45Z" fill="#98753a" />
      <ellipse cx="60" cy="45" rx="10" ry="9" fill="#e4c88f" />
    </svg>
  );
}

/* Two rows of pictures cross each other as you scroll, under moving lights. */
export function DanceFloor({ photos, title, body }: { photos: GalaPhoto[]; title: string; body: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const forward = useTransform(scrollYProgress, [0.12, 0.88], [0, 1]);
  const backward = useTransform(scrollYProgress, [0.12, 0.88], [1, 0]);
  const half = Math.ceil(photos.length / 2);
  return (
    <LazyMotion features={domAnimation}>
      <section className="wg-dance" ref={ref} aria-labelledby="wg-dance">
        <div className="wg-beams" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="wg-dance-head">
          <h3 id="wg-dance">{title}</h3>
          <p>{body}</p>
        </div>
        {[photos.slice(0, half), photos.slice(half)].map((row, i) => (
          <div key={row[0].id} className="wg-dance-row">
            <m.div className="wg-dance-track" style={{ "--p": i ? backward : forward } as unknown as CSSProperties}>
              {row.map((photo) => <PhotoTile key={photo.id} photo={photo} sizes="(min-width: 800px) 34vw, 72vw" />)}
            </m.div>
          </div>
        ))}
      </section>
    </LazyMotion>
  );
}
