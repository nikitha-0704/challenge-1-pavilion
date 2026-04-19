"use client";

import type { PulseMetrics } from "@/lib/insight";

type Props = {
  pulse: PulseMetrics;
  subtitle?: string;
};

const STROKE: Record<keyof PulseMetrics, string> = {
  roar: "#fbbf24",
  nerves: "#c084fc",
  spark: "#34d399",
};

export function CrowdPulse({ pulse, subtitle }: Props) {
  const rings: { key: keyof PulseMetrics; label: string }[] = [
    { key: "roar", label: "Roar" },
    { key: "nerves", label: "Nerves" },
    { key: "spark", label: "Spark" },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#0f172a] to-[#0a1628] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Crowd pulse
        </p>
        {subtitle && (
          <span className="text-[10px] text-zinc-600">{subtitle}</span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {rings.map(({ key, label }) => {
          const v = pulse[key];
          const dash = `${(v / 100) * 97.4} 97.4`;
          const stroke = STROKE[key];
          return (
            <div key={key} className="flex flex-col items-center gap-2">
              <div className="relative h-16 w-16">
                <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke={stroke}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={dash}
                    className="transition-[stroke-dasharray] duration-700 ease-out"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-white">
                  {v}
                </span>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-center text-[10px] leading-relaxed text-zinc-600">
        Tri-signal blend: model read + your row&apos;s reactions (demo).
      </p>
    </div>
  );
}
