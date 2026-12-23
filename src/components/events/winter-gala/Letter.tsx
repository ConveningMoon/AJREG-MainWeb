"use client";

import { useRef, type ReactNode } from "react";
import { Snowflake } from "lucide-react";
import { LazyMotion, domAnimation, m, useInView, useReducedMotion } from "motion/react";

// The envelope guests opened in October comes back with a thank-you inside:
// the sheet rises out of the pocket when it reaches the middle of the screen.
export function Letter({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.35 });
  const out = seen || reduce;
  return (
    <LazyMotion features={domAnimation}>
      <div className="wg-mail" ref={ref}>
        <span className="wg-mail-back" aria-hidden="true" />
        <m.div
          className="wg-mail-sheet"
          initial={false}
          animate={{ y: out ? "0%" : "62%", rotate: out ? -0.6 : 0 }}
          transition={{ duration: reduce ? 0 : 1.25, ease: [0.2, 0.9, 0.25, 1] }}
        >
          {children}
        </m.div>
        <span className="wg-mail-front" aria-hidden="true">
          <span className="wg-mail-seal"><Snowflake size={20} strokeWidth={1.25} />A&amp;J</span>
        </span>
      </div>
    </LazyMotion>
  );
}
