/** Structured output from Pavilion’s multi-agent insight API */

export type PulseMetrics = {
  roar: number;
  nerves: number;
  spark: number;
};

export type AgentInsight = {
  poet: string;
  tactician: string;
  hype: string;
  bridgeQuestion: string;
  pulse: PulseMetrics;
};

export const FALLBACK_INSIGHT: AgentInsight = {
  poet: "Floodlights hum; fifty thousand throats decide the next chapter in unison.",
  tactician: "Field spread vs. boundary riders — this over is about risk control, not style.",
  hype: "THIS STAND DOES NOT BLINK",
  bridgeQuestion: "What would you steal from the field set for the next ball?",
  pulse: { roar: 62, nerves: 44, spark: 71 },
};

export function clampPulse(p: Partial<PulseMetrics>): PulseMetrics {
  const n = (x: number) => Math.min(100, Math.max(0, Math.round(x)));
  return {
    roar: n(p.roar ?? 50),
    nerves: n(p.nerves ?? 50),
    spark: n(p.spark ?? 50),
  };
}

export function localPulseFromMoment(
  heat: number,
  reactionTotal: number,
): PulseMetrics {
  const base = heat * 18 + Math.min(40, reactionTotal * 4);
  return clampPulse({
    roar: 35 + base * 0.45 + heat * 3,
    nerves: 55 - heat * 5 + reactionTotal * 2,
    spark: 40 + heat * 8,
  });
}
