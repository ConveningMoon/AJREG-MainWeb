import type { CSSProperties, ReactNode } from "react";

// The house from the A&J logo (a gable with one arched window), drawn in HTML
// so the window itself can be a live, touchable element. Used on arrival and
// again at the end of the page, when visitors step back outside.

const LIGHTS_PER_SIDE = 13;
const lights = Array.from({ length: LIGHTS_PER_SIDE * 2 - 1 }, (_, i) => {
  const along = i / (LIGHTS_PER_SIDE * 2 - 2);
  const side = Math.abs(along - 0.5) * 2;
  // Between two hooks the cord sags a little.
  const sag = i % 2 ? 1.1 : 0;
  return { left: along * 100, top: side * 100 + sag, delay: (i * 0.73) % 4 };
});

function Pine({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 420" className={className} aria-hidden="true">
      {[
        [100, 0, 46, 96], [100, 58, 62, 122], [100, 124, 78, 138], [100, 196, 92, 150], [100, 276, 100, 144],
      ].map(([x, y, w, h], i) => (
        <g key={y}>
          <path
            d={`M${x} ${y} C${x + w * 0.25} ${y + h * 0.45} ${x + w * 0.7} ${y + h * 0.8} ${x + w} ${y + h} Q${x + w * 0.55} ${y + h * 0.88} ${x + w * 0.4} ${y + h} Q${x + w * 0.1} ${y + h * 0.9} ${x - w * 0.12} ${y + h * 1.02} Q${x - w * 0.5} ${y + h * 0.9} ${x - w} ${y + h} C${x - w * 0.7} ${y + h * 0.8} ${x - w * 0.25} ${y + h * 0.45} ${x} ${y}Z`}
            fill={i % 2 ? "#17324d" : "#132a42"}
          />
          <path
            d={`M${x} ${y} C${x - w * 0.25} ${y + h * 0.45} ${x - w * 0.7} ${y + h * 0.8} ${x - w} ${y + h} Q${x - w * 0.62} ${y + h * 0.78} ${x - w * 0.3} ${y + h * 0.62} Q${x - w * 0.1} ${y + h * 0.36} ${x} ${y}Z`}
            fill="#dbe9f4" opacity={0.72 - i * 0.08}
          />
        </g>
      ))}
    </svg>
  );
}

export function GalaHouse({ children }: { children: ReactNode }) {
  return (
    <div className="wg-house-scene">
      <Pine className="wg-pine wg-pine-left" />
      <Pine className="wg-pine wg-pine-right" />
      <div className="wg-house">
        <div className="wg-house-wall" aria-hidden="true" />
        <div className="wg-house-roof" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M-2 102 L50 0 L102 102" fill="none" stroke="#0c1b2d" strokeWidth="34" vectorEffect="non-scaling-stroke" />
            <path d="M-3 100 Q12 68 24 49 T50 -3 Q64 26 76 50 T103 100" fill="none" stroke="#eef5fb" strokeWidth="15" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {lights.map((light) => (
            <i key={light.left} style={{ left: `${light.left}%`, top: `${light.top}%`, "--delay": `${light.delay}s` } as CSSProperties} />
          ))}
        </div>
        {children}
      </div>
      <svg className="wg-snowbank" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 96 C220 30 420 60 640 78 S1130 20 1440 88 V220 H0Z" fill="#b9cfe2" />
        <path d="M0 138 C260 84 520 104 760 122 S1210 86 1440 132 V220 H0Z" fill="#e6f0f8" />
      </svg>
    </div>
  );
}

// The two casements. They only carry the white glazing bars; the picture and
// the frost live behind them.
export function Sash({ side }: { side: "left" | "right" }) {
  return <span className={`wg-sash wg-sash-${side}`} aria-hidden="true" />;
}
