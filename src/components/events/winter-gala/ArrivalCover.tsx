"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { getPhoto, photoUrl, recap, wheelPhotos } from "@/data/winterGala";
import { ARRIVED_KEY, ENTER_EVENT, isAlreadyInside } from "./arrival";
import { FrostWheel, SLOTS } from "./frost-wheel";
import { GalaHouse, Sash } from "./GalaHouse";
import { GalaSnow } from "./GalaSnow";

const FROST = "/images/events/winter-gala/frost.webp";
// Party photos, and last the opening frame of the video: the wheel stops there.
const wheel = [
  ...wheelPhotos.map((id) => ({ src: photoUrl(id, 640), blur: getPhoto(id).blur })),
  { src: recap.poster, blur: recap.posterBlur },
];
const VIDEO_SLOT = wheel.length - 1;
const WIPED_ENOUGH = 0.6;
const GRID = 12;

const noSubscription = () => () => {};

type Phase = "outside" | "melting" | "opening" | "inside";
type Point = { x: number; y: number };

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

// Visitors arrive at the lit house. Behind the frosted glass a wheel of party
// photos keeps turning, one by one; they wipe the glass to look for themselves
// (or just press the button). The wheel stops on the first frame of the
// video, the window swings open and the page begins with it already playing.
export function ArrivalCover() {
  const t = useTranslations("winterGala.arrival");
  const reduce = useReducedMotion();
  const skipped = useSyncExternalStore(noSubscription, isAlreadyInside, () => false);
  const [phase, setPhase] = useState<Phase>("outside");
  const [zoom, setZoom] = useState({ x: 0, y: 0, scale: 1 });
  const [origin, setOrigin] = useState("50% 52%");
  const [seen, setSeen] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const engine = useRef<FrostWheel | null>(null);
  const wiped = useRef(new Set<number>());
  const last = useRef<Point | null>(null);
  const travelled = useRef(0);
  const leaving = useRef(false);

  const enter = useCallback((from?: Point) => {
    if (leaving.current) return;
    leaving.current = true;
    const box = glass.current?.getBoundingClientRect();
    if (box) {
      setOrigin(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
      setZoom({
        x: window.innerWidth / 2 - (box.left + box.width / 2),
        y: window.innerHeight / 2 - (box.top + box.height / 2),
        scale: Math.max(window.innerWidth / box.width, window.innerHeight / box.height) * 1.12,
      });
    }
    if (reduce || !box || !engine.current) { setPhase("opening"); return; }
    setPhase("melting");
    engine.current.finish(from ?? { x: box.width / 2, y: box.height / 2 }, VIDEO_SLOT, () => setPhase("opening"));
  }, [reduce]);

  useEffect(() => {
    if (skipped) return;
    let cancelled = false;
    const element = canvas.current;
    const hub = disc.current;
    if (!element || !hub) return;
    void Promise.all([loadImage(FROST), ...wheel.map((photo) => loadImage(`data:image/webp;base64,${photo.blur}`))])
      .then(([frost, ...blurs]) => {
        if (cancelled) return;
        engine.current = new FrostWheel({ canvas: element, wheel: hub, frost, blurs, still: Boolean(reduce), onTurn: setSeen });
      })
      // Without the frost artwork the photos still show and the button still works.
      .catch(() => {})
      .finally(() => { if (!cancelled) element.dataset.ready = "true"; });
    return () => {
      cancelled = true;
      engine.current?.destroy();
      engine.current = null;
    };
  }, [reduce, skipped]);

  useEffect(() => {
    if (phase === "opening") window.dispatchEvent(new Event(ENTER_EVENT));
    if (phase !== "inside") return;
    // Stored only once the scene is over: `skipped` reads the same key.
    try { sessionStorage.setItem(ARRIVED_KEY, "1"); } catch { /* private mode: the arrival simply plays again */ }
    document.getElementById("wg-title")?.focus({ preventScroll: true });
  }, [phase]);

  function local(event: React.PointerEvent) {
    const box = (glass.current ?? event.currentTarget).getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top, width: box.width, height: box.height };
  }

  function wipe(event: React.PointerEvent) {
    const from = last.current;
    if (!from || phase !== "outside") return;
    const point = local(event);
    const distance = Math.hypot(point.x - from.x, point.y - from.y);
    travelled.current += distance;
    const radius = point.width * 0.13;
    const steps = Math.ceil(distance / (radius / 4)) || 1;
    for (let step = 0; step <= steps; step += 1) {
      const f = step / steps;
      const x = from.x + (point.x - from.x) * f;
      const y = from.y + (point.y - from.y) * f;
      engine.current?.stamp({ x, y }, radius);
      const column = Math.floor((x / point.width) * GRID);
      const row = Math.floor((y / point.height) * GRID);
      for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const c = column + dc;
        const r = row + dr;
        if (c >= 0 && r >= 0 && c < GRID && r < GRID) wiped.current.add(r * GRID + c);
      }
    }
    last.current = point;
    if (wiped.current.size / (GRID * GRID) > WIPED_ENOUGH) enter(point);
  }

  if (skipped || phase === "inside") return null;

  const opening = phase === "opening";
  return (
    <LazyMotion features={domAnimation}>
      <m.section
        className="wg-cover"
        data-phase={phase}
        aria-label={t("label")}
        initial={false}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: reduce ? 0.3 : 0.5, delay: opening && !reduce ? 1.35 : 0 }}
        onAnimationComplete={() => { if (opening) setPhase("inside"); }}
      >
        <m.div
          className="wg-cover-scene"
          style={{ transformOrigin: origin }}
          initial={false}
          animate={opening && !reduce ? zoom : { x: 0, y: 0, scale: 1 }}
          transition={{ duration: 1.35, delay: 0.42, ease: [0.62, 0, 0.18, 1] }}
        >
          <GalaHouse>
            <div className="wg-house-title">
              <Image src="/images/logo-white_2.webp" width={160} height={94} alt="A&J Real Estate Group" priority />
              <p>Winter Gala</p>
            </div>
            {/* The whole window listens, so a swipe may start on its frame. */}
            <div
              className="wg-window"
              onPointerDown={(event) => {
                engine.current?.takeOver();
                travelled.current = 0;
                last.current = local(event);
                event.currentTarget.setPointerCapture(event.pointerId);
                wipe(event);
              }}
              onPointerMove={wipe}
              onPointerUp={(event) => {
                // A plain tap means "let me in"; a drag keeps clearing the glass.
                if (last.current && travelled.current < 10) enter(local(event));
                last.current = null;
              }}
              onPointerCancel={() => { last.current = null; }}
            >
              <div ref={glass} className="wg-glass">
                <div className="wg-wheel" ref={disc} aria-hidden="true">
                  {wheel.map((photo, i) => (
                    <div key={photo.src} className="wg-slot" style={{ rotate: `${(i * 360) / SLOTS}deg`, backgroundImage: `url(data:image/webp;base64,${photo.blur})` }}>
                      {/* Photos load just ahead of their turn; the video frame is ready from the start. */}
                      {(i <= seen + 2 || i === VIDEO_SLOT || phase !== "outside") && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo.src} alt="" draggable={false} />
                      )}
                    </div>
                  ))}
                </div>
                <canvas ref={canvas} aria-hidden="true" />
              </div>
              <Sash side="left" />
              <Sash side="right" />
              <span className="wg-sill" aria-hidden="true" />
            </div>
            <div className="wg-house-enter">
              <p>{t("hint")}</p>
              <button type="button" onClick={() => enter()} disabled={phase !== "outside"}>{t("enter")}</button>
            </div>
          </GalaHouse>
        </m.div>
        <div className="wg-cover-snow" aria-hidden="true"><GalaSnow /></div>
        <LocaleSwitcher className="wg-cover-language" />
      </m.section>
    </LazyMotion>
  );
}
