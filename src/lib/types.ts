export type TeamId = "MI" | "CSK";

export type MatchEvent = {
  id: string;
  over: string;
  label: string;
  detail: string;
  battingTeam: TeamId;
  /** Higher = more exciting; used for sorting / highlights */
  heat: number;
  at: number;
};

export type FanProfile = {
  id: string;
  handle: string;
  team: TeamId;
  /** Short tagline for connection cards */
  vibe: string;
};

export type Comment = {
  id: string;
  author: string;
  team: TeamId;
  text: string;
  at: number;
};
