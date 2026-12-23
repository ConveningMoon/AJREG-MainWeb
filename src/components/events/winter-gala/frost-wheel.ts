// Engine behind the arrival window: a big wheel of photos turns behind frosted
// glass. One animation loop moves the wheel, paints the frost and erases it
// where the visitor wipes. No React in here; ArrivalCover owns the phases.

import { Clock } from "@/lib/animation-clock";

export const SLOTS = 12;
const STEP = (Math.PI * 2) / SLOTS;

// Wheel geometry, in units of the window's width. The hub sits below the sill,
// so each photo passes upright across the glass. Keep in step with `.wg-wheel`
// and `.wg-slot` in cover.css.
const HUB_Y = 2.906;
const SLOT_TOP = -0.031;
const SLOT_WIDTH = 1.574;
const SLOT_HEIGHT = 1.154;
const SLOT_INNER = 0.955;

const REST = 950;
const TURN = 850;
const FINAL_SPIN = 1500;
const MELT = 900;
const HINT = { wait: 800, trace: 1700, hold: 900, refreeze: 1900 };

const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const easeOut = (p: number) => 1 - (1 - p) ** 3;

type Point = { x: number; y: number };
type Options = {
  canvas: HTMLCanvasElement;
  wheel: HTMLElement;
  frost: HTMLImageElement;
  blurs: HTMLImageElement[];
  still: boolean;
  onTurn: (index: number) => void;
};

export class FrostWheel {
  private readonly mask = document.createElement("canvas");
  private readonly observer: ResizeObserver;
  private frame = 0;
  private width = 0;
  private height = 0;
  private ratio = 1;
  private dirty = true;
  private index = 0;
  private angle = 0;
  private turn: { from: number; to: number; clock: Clock; ease: (p: number) => number; done?: () => void } | null = null;
  private rest: Clock | null = new Clock(REST);
  private melting: { from: Point; clock: Clock } | null = null;
  private hint: { stage: keyof typeof HINT; clock: Clock } | null = { stage: "wait", clock: new Clock(HINT.wait) };
  private last = 0;

  constructor(private readonly options: Options) {
    if (options.still) { this.rest = null; this.hint = null; }
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(options.canvas);
    this.resize();
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
  }

  // Call when the visitor touches the glass: the demonstration has done its job.
  takeOver() { this.hint = null; }

  stamp({ x, y }: Point, radius: number, solid = 0.5) {
    const context = this.mask.getContext("2d");
    if (!context) return;
    const brush = context.createRadialGradient(x, y, radius * solid, x, y, radius);
    brush.addColorStop(0, "#000");
    brush.addColorStop(1, "transparent");
    context.fillStyle = brush;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    this.dirty = true;
  }

  // Melts the glass from a point while the wheel makes one last long spin and
  // stops on `slot`.
  finish(from: Point, slot: number, done: () => void) {
    this.hint = null;
    this.rest = null;
    this.melting = { from, clock: new Clock(MELT) };
    let target = this.index + SLOTS / 2;
    while (target % SLOTS !== slot) target += 1;
    this.index = target;
    this.turn = { from: this.angle, to: -target * STEP, clock: new Clock(FINAL_SPIN), ease: easeOut, done };
  }

  private resize() {
    const { canvas } = this.options;
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || (clientWidth === this.width && clientHeight === this.height)) return;
    this.width = clientWidth;
    this.height = clientHeight;
    this.ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const surface of [canvas, this.mask]) {
      surface.width = clientWidth * this.ratio;
      surface.height = clientHeight * this.ratio;
      surface.getContext("2d")?.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    }
    this.dirty = true;
  }

  private tick = (now: number) => {
    const elapsed = this.last ? now - this.last : 16;
    this.last = now;
    this.moveWheel(now);
    this.moveHint(now, elapsed);
    if (this.melting) {
      const progress = this.melting.clock.at(now);
      const reach = Math.hypot(this.width, this.height) * 1.35;
      this.stamp(this.melting.from, Math.max(1, reach * progress ** 1.7), 0.62);
      if (progress === 1) this.melting = null;
    }
    if (this.dirty) this.paint();
    this.frame = requestAnimationFrame(this.tick);
  };

  private moveWheel(now: number) {
    if (this.rest?.at(now) === 1) {
      this.rest = null;
      this.index += 1;
      this.turn = { from: this.angle, to: -this.index * STEP, clock: new Clock(TURN), ease: easeInOut };
      this.options.onTurn(this.index);
    }
    if (!this.turn) return;
    const { from, to, clock, ease, done } = this.turn;
    const progress = clock.at(now);
    this.angle = from + (to - from) * ease(progress);
    this.options.wheel.style.transform = `rotate(${this.angle}rad)`;
    this.dirty = true;
    if (progress < 1) return;
    this.turn = null;
    if (done) done();
    else this.rest = new Clock(REST);
  }

  // Two strokes across the glass, then the frost creeps back and it repeats.
  private moveHint(now: number, elapsed: number) {
    if (!this.hint) return;
    const { stage, clock } = this.hint;
    const progress = clock.at(now);
    if (stage === "trace") {
      const p = easeInOut(progress) * 2;
      const back = p > 1;
      const across = back ? 2 - p : p;
      this.stamp({
        x: this.width * (0.24 + across * 0.52),
        y: this.height * ((back ? 0.52 : 0.34) - Math.sin(across * Math.PI) * 0.05 + (back ? 0 : across * 0.13)),
      }, this.width * 0.13);
    }
    if (stage === "refreeze") {
      const context = this.mask.getContext("2d");
      if (context) {
        context.globalCompositeOperation = "destination-out";
        context.fillStyle = `rgba(0, 0, 0, ${1 - Math.exp(-elapsed / 420)})`;
        context.fillRect(0, 0, this.width, this.height);
        context.globalCompositeOperation = "source-over";
        if (progress === 1) context.clearRect(0, 0, this.width, this.height);
        this.dirty = true;
      }
    }
    if (progress < 1) return;
    const next = ({ wait: "trace", trace: "hold", hold: "refreeze", refreeze: "wait" } as const)[stage];
    this.hint = { stage: next, clock: new Clock(HINT[next]) };
  }

  private paint() {
    const context = this.options.canvas.getContext("2d");
    if (!context) return;
    this.dirty = false;
    const w = this.width;
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, w, this.height);
    // Behind the frost: the same wheel out of focus, so its lights show through.
    const current = Math.round(-this.angle / STEP);
    for (let i = current - 1; i <= current + 1; i += 1) {
      const top = (SLOT_TOP - HUB_Y) * w;
      const bottom = top + SLOT_HEIGHT * w;
      context.save();
      context.translate(w / 2, HUB_Y * w);
      context.rotate(this.angle + i * STEP);
      context.beginPath();
      context.moveTo((-SLOT_WIDTH / 2) * w, top);
      context.lineTo((SLOT_WIDTH / 2) * w, top);
      context.lineTo((SLOT_INNER / 2) * w, bottom);
      context.lineTo((-SLOT_INNER / 2) * w, bottom);
      context.closePath();
      context.clip();
      context.drawImage(this.options.blurs[((i % SLOTS) + SLOTS) % SLOTS], (-SLOT_WIDTH / 2) * w, top, SLOT_WIDTH * w, SLOT_HEIGHT * w);
      context.restore();
    }
    // Warm party light inside, cold frost on top.
    context.globalCompositeOperation = "screen";
    const glow = context.createRadialGradient(w / 2, this.height * 0.6, 0, w / 2, this.height * 0.6, w * 0.75);
    glow.addColorStop(0, "rgba(255, 168, 74, .62)");
    glow.addColorStop(1, "rgba(120, 84, 160, .3)");
    context.fillStyle = glow;
    context.fillRect(0, 0, w, this.height);
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 0.86;
    context.drawImage(this.options.frost, 0, 0, w, this.height);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "destination-out";
    context.drawImage(this.mask, 0, 0, w, this.height);
  }
}
