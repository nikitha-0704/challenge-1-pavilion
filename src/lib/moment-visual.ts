/** Deterministic “capsule” palette from an event id (purely visual, demo-only) */

export type CapsuleTheme = {
  angle: number;
  a: string;
  b: string;
  c: string;
  glow: string;
};

function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PALETTES: Omit<CapsuleTheme, "angle">[] = [
  {
    a: "#0f766e",
    b: "#1e3a5f",
    c: "#422006",
    glow: "rgba(16, 185, 129, 0.35)",
  },
  {
    a: "#7c2d12",
    b: "#1e1b4b",
    c: "#0c4a6e",
    glow: "rgba(251, 146, 60, 0.3)",
  },
  {
    a: "#14532d",
    b: "#312e81",
    c: "#713f12",
    glow: "rgba(52, 211, 153, 0.35)",
  },
  {
    a: "#831843",
    b: "#0f172a",
    c: "#164e63",
    glow: "rgba(244, 114, 182, 0.28)",
  },
];

export function capsuleThemeForId(id: string): CapsuleTheme {
  const h = hash32(id);
  const palette = PALETTES[h % PALETTES.length];
  const angle = 120 + (h % 140);
  return { ...palette, angle };
}
