"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowLeft, Pause, Play } from "lucide-react";
import { recap } from "@/data/winterGala";
import { ENTER_EVENT, isAlreadyInside } from "./arrival";

// The party video is the first thing people see. A short silent loop fills the
// hero; pressing it swaps in the full video, with sound, in the same place.
export function HeroVideo({ header, children }: { header: ReactNode; children: ReactNode }) {
  const t = useTranslations("winterGala.video");
  const tHero = useTranslations("winterGala.hero");
  const section = useRef<HTMLElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const full = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [entered, setEntered] = useState(false);
  const [visible, setVisible] = useState(true);
  // null: still deciding; the loop never starts for reduced motion or data saver.
  const [moving, setMoving] = useState<boolean | null>(null);

  useEffect(() => {
    const enter = () => {
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      setMoving(!saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setEntered(true);
    };
    window.addEventListener(ENTER_EVENT, enter);
    const frame = isAlreadyInside() ? requestAnimationFrame(enter) : 0;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    if (section.current) observer.observe(section.current);
    return () => {
      window.removeEventListener(ENTER_EVENT, enter);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (entered && moving && visible && !playing) loop.current?.play().catch(() => { /* autoplay blocked: the poster stays */ });
    else loop.current?.pause();
    if (!visible) full.current?.pause();
  }, [entered, moving, visible, playing]);

  async function play() {
    // Shown before play() runs, inside the same tap, so phones allow the sound.
    flushSync(() => { setFailed(false); setPlaying(true); });
    try {
      await full.current?.play();
      full.current?.focus({ preventScroll: true });
    } catch (error) {
      // AbortError only means the visitor paused before playback began.
      if (!(error instanceof DOMException && error.name === "AbortError")) fail();
    }
  }

  // Leaves the full video. The page is restored first, so the jump lands right.
  function leave(next?: "photos") {
    full.current?.pause();
    flushSync(() => setPlaying(false));
    if (next) {
      document.getElementById(next)?.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    section.current?.scrollIntoView({ block: "start", behavior: "instant" });
    playButton.current?.focus({ preventScroll: true });
  }

  function fail() {
    setPlaying(false);
    setFailed(true);
  }

  return (
    <section id="video" ref={section} className="wg-hero" data-playing={playing || undefined} aria-labelledby="wg-title"
      onKeyDown={(event) => { if (event.key === "Escape" && playing && !document.fullscreenElement) leave(); }}
    >
      {header}
      <div className="wg-stage">
        <video
          ref={loop}
          className="wg-loop"
          src={recap.teaser}
          poster={recap.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
        {/* preload="none": the full video is not downloaded until someone asks for it. */}
        <video
          ref={full}
          className="wg-full"
          src={recap.src}
          poster={recap.poster}
          aria-label={t("title")}
          controls={playing}
          playsInline
          preload="none"
          hidden={!playing}
          onEnded={() => setPlaying(false)}
          onError={fail}
        />
      </div>
      {playing && (
        <div className="wg-exit">
          <button type="button" onClick={() => leave()}><ArrowLeft size={18} aria-hidden="true" />{t("back")}</button>
          <button type="button" onClick={() => leave("photos")}>{t("continue")}<ArrowDown size={18} aria-hidden="true" /></button>
        </div>
      )}
      {!playing && (
        <>
          <button ref={playButton} type="button" className="wg-play" onClick={play}>
            <span className="wg-play-disc" aria-hidden="true"><Play size={36} fill="currentColor" strokeWidth={1} /></span>
            <span className="wg-play-label">{tHero("play")}<small>{t("length")}</small></span>
          </button>
          {moving !== null && (
            <button type="button" className="wg-loop-toggle" onClick={() => setMoving(!moving)} aria-label={t(moving ? "pauseLoop" : "playLoop")}>
              {moving ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
          )}
        </>
      )}
      <div className="wg-hero-copy">
        {failed && <p role="alert" className="wg-video-error">{t("error")}</p>}
        {children}
      </div>
    </section>
  );
}
