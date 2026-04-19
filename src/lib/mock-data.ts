import type { FanProfile, MatchEvent, TeamId } from "./types";

/** Scripted “live” feed — swap for Cricket Data API / your data pipeline on GCP */
export const EVENT_SCRIPT: Omit<MatchEvent, "id" | "at">[] = [
  {
    over: "16.4",
    label: "Boundary",
    detail: "Pulled through midwicket — four. Pressure back on the fielding side.",
    battingTeam: "MI",
    heat: 2,
  },
  {
    over: "16.5",
    label: "Dot ball",
    detail: "Yorker dug out to long-on; batters refuse a risky second.",
    battingTeam: "MI",
    heat: 1,
  },
  {
    over: "16.6",
    label: "SIX",
    detail: "Over the long-off — clean swing, 94m. Crowd noise peaks.",
    battingTeam: "MI",
    heat: 5,
  },
  {
    over: "17.1",
    label: "Wicket",
    detail: "Caught at deep square — breakthrough at the wrong time for the chase.",
    battingTeam: "MI",
    heat: 4,
  },
  {
    over: "17.2",
    label: "Single",
    detail: "Nudged to point; keeps strike rotation ticking.",
    battingTeam: "MI",
    heat: 1,
  },
  {
    over: "17.3",
    label: "SIX",
    detail: "Slower ball picked up — deposited into the sight-screen.",
    battingTeam: "MI",
    heat: 5,
  },
  {
    over: "17.4",
    label: "Wide + review",
    detail: "Umpire signals wide; keeper goes upstairs for a thin edge check.",
    battingTeam: "MI",
    heat: 3,
  },
  {
    over: "17.5",
    label: "Dot",
    detail: "Dot under lights — 9 needed off 3.",
    battingTeam: "MI",
    heat: 2,
  },
  {
    over: "17.6",
    label: "Match-defining moment",
    detail: "Two off the final ball — super-over incoming.",
    battingTeam: "MI",
    heat: 5,
  },
];

export const FAN_POOL: FanProfile[] = [
  { id: "f1", handle: "LowerStand_Leo", team: "MI", vibe: "Chants + stats" },
  { id: "f2", handle: "BoxSeat_Anya", team: "CSK", vibe: "Calm analysis" },
  { id: "f3", handle: "Drums_Deepak", team: "MI", vibe: "Rhythm sections" },
  { id: "f4", handle: "Net_Niharika", team: "CSK", vibe: "Youth academy POV" },
  { id: "f5", handle: "Terrace_Tariq", team: "MI", vibe: "Traveling fan" },
  { id: "f6", handle: "Stats_Sahana", team: "CSK", vibe: "xR overlays" },
];

function mixSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic “fans like you” for demo; replace with vector search + Firestore on GCP */
export function fansForContext(
  myTeam: TeamId,
  reactionKey: string | null,
): FanProfile[] {
  const base = FAN_POOL.filter((f) => f.team === myTeam);
  if (base.length === 0) return [];
  const seed = mixSeed(`${myTeam}:${reactionKey ?? "none"}`);
  const start = base.length > 1 ? seed % base.length : 0;
  return [...base.slice(start), ...base.slice(0, start)].slice(0, 3);
}
