"use client";

import type { MatchEvent } from "@/lib/types";

/** Rolling heat trail — “innovation” viz for match tension arc */
export function PressureSparkline({ events }: { events: MatchEvent[] }) {
  const pts = events.slice(-36);
  if (pts.length < 2) return null;

  const maxHeat = 5;
  const w = 280;
  const h = 44;
  const pad = 4;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const step = innerW / Math.max(pts.length - 1, 1);

  const d = pts
    .map((e, i) => {
      const x = pad + i * step;
      const y = pad + (1 - Math.min(e.heat, maxHeat) / maxHeat) * innerH;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col gap-1">
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="text-emerald-400/90"
        aria-hidden
      >
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(52 211 153)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="rgb(52 211 153)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${d} L ${pad + (pts.length - 1) * step} ${h - pad} L ${pad} ${h - pad} Z`}
          fill="url(#spark-fill)"
        />
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="text-[10px] text-zinc-600">
        Heat index over last deliveries (demo feed)
      </p>
    </div>
  );
}
