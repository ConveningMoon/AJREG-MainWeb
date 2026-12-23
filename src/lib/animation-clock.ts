// Progress of one animation, always from 0 to 1. The clock starts on its first
// frame: a frame's timestamp can be earlier than performance.now() at the moment
// the animation was requested, and measuring from there gives negative progress
// (and NaN once it is raised to a fractional power).
export class Clock {
  private begun: number | null = null;
  private readonly duration: number;

  constructor(duration: number) {
    this.duration = duration;
  }

  at(now: number) {
    this.begun ??= now;
    return Math.min(1, Math.max(0, (now - this.begun) / this.duration));
  }
}
