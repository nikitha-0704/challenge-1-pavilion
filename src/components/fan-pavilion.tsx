"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CrowdPulse } from "@/components/crowd-pulse";
import { MomentCapsule } from "@/components/moment-capsule";
import { PressureSparkline } from "@/components/pressure-sparkline";
import {
  type AgentInsight,
  FALLBACK_INSIGHT,
  localPulseFromMoment,
} from "@/lib/insight";
import { EVENT_SCRIPT, fansForContext } from "@/lib/mock-data";
import type { Comment, MatchEvent, TeamId } from "@/lib/types";

const REACTIONS = ["🔥", "👏", "😬", "🙌"] as const;
const MATCH_TITLE = "MI vs CSK — Night finish (demo feed)";

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function sumReactions(map: Record<string, number> | undefined): number {
  if (!map) return 0;
  return Object.values(map).reduce((a, b) => a + b, 0);
}

function dnaAffinity(
  dna: string[],
  fanId: string,
): number {
  if (dna.length === 0) return 52;
  let h = 0;
  for (const c of fanId + dna.join("")) {
    h = (h * 31 + c.charCodeAt(0)) >>> 0;
  }
  return 55 + (h % 40);
}

export function FanPavilion() {
  const [myTeam, setMyTeam] = useState<TeamId>("MI");
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const scriptIndexRef = useRef(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, Record<string, number>>>(
    {},
  );
  const [myReaction, setMyReaction] = useState<Record<string, string | undefined>>(
    {},
  );
  const [reactionDna, setReactionDna] = useState<string[]>([]);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [draft, setDraft] = useState("");
  const [cheerDraft, setCheerDraft] = useState("");
  const [cheers, setCheers] = useState<Record<string, string[]>>({});
  const [vibeDraft, setVibeDraft] = useState("");
  const [vibeAtoms, setVibeAtoms] = useState<Record<string, Record<string, number>>>(
    {},
  );
  const [tab, setTab] = useState<"discuss" | "ai" | "connect">("discuss");
  const [insightByEvent, setInsightByEvent] = useState<
    Record<string, AgentInsight>
  >({});
  const [aiLoading, setAiLoading] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => {
      const i = scriptIndexRef.current;
      if (i >= EVENT_SCRIPT.length) {
        window.clearInterval(t);
        return;
      }
      const row = EVENT_SCRIPT[i];
      scriptIndexRef.current = i + 1;
      const ev: MatchEvent = {
        ...row,
        id: uid(),
        at: Date.now(),
      };
      const big =
        /\b(SIX|Wicket|Match-defining)\b/i.test(ev.label) || ev.heat >= 5;
      if (big) {
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 2600);
      }
      setEvents((prev) => [...prev, ev]);
      setSelectedId((cur) => cur ?? ev.id);
    }, 4500);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (
        t instanceof HTMLInputElement ||
        t instanceof HTMLTextAreaElement ||
        t instanceof HTMLSelectElement
      ) {
        return;
      }
      const idx = events.findIndex((x) => x.id === selectedId);
      if (e.key === "j" || e.key === "J") {
        if (idx >= 0 && idx < events.length - 1) {
          setSelectedId(events[idx + 1]!.id);
          setTab("discuss");
        }
      }
      if (e.key === "k" || e.key === "K") {
        if (idx > 0) {
          setSelectedId(events[idx - 1]!.id);
          setTab("discuss");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [events, selectedId]);

  const selected = useMemo(
    () => events.find((e) => e.id === selectedId) ?? null,
    [events, selectedId],
  );

  const insight = selected ? insightByEvent[selected.id] : undefined;

  const mergedPulse = useMemo(() => {
    if (!selected) return FALLBACK_INSIGHT.pulse;
    const local = localPulseFromMoment(
      selected.heat,
      sumReactions(reactions[selected.id]),
    );
    if (!insight) return local;
    return {
      roar: Math.round((insight.pulse.roar * 0.62 + local.roar * 0.38)),
      nerves: Math.round((insight.pulse.nerves * 0.62 + local.nerves * 0.38)),
      spark: Math.round((insight.pulse.spark * 0.62 + local.spark * 0.38)),
    };
  }, [insight, reactions, selected]);

  const bumpReaction = useCallback(
    (eventId: string, emoji: string) => {
      setMyReaction((r) => ({ ...r, [eventId]: emoji }));
      setReactionDna((d) => [...d, emoji].slice(-12));
      setReactions((prev) => {
        const cur = { ...(prev[eventId] ?? {}) };
        for (const k of REACTIONS) cur[k] = cur[k] ?? 0;
        const prevPick = myReaction[eventId];
        if (prevPick && prevPick !== emoji) {
          cur[prevPick] = Math.max(0, (cur[prevPick] ?? 1) - 1);
        }
        cur[emoji] = (cur[emoji] ?? 0) + (prevPick === emoji ? 0 : 1);
        return { ...prev, [eventId]: cur };
      });
    },
    [myReaction],
  );

  const postComment = useCallback(() => {
    if (!selected || !draft.trim()) return;
    const c: Comment = {
      id: uid(),
      author: `You`,
      team: myTeam,
      text: draft.trim().slice(0, 500),
      at: Date.now(),
    };
    setComments((prev) => ({
      ...prev,
      [selected.id]: [...(prev[selected.id] ?? []), c],
    }));
    setDraft("");
  }, [draft, myTeam, selected]);

  const postCheer = useCallback(() => {
    if (!selected || !cheerDraft.trim()) return;
    const line = cheerDraft.trim().slice(0, 120);
    setCheers((prev) => ({
      ...prev,
      [selected.id]: [...(prev[selected.id] ?? []), line],
    }));
    setCheerDraft("");
  }, [cheerDraft, selected]);

  const dropVibe = useCallback(() => {
    if (!selected) return;
    const raw = vibeDraft.trim().toLowerCase();
    if (!/^[a-z]{2,18}$/.test(raw)) return;
    setVibeAtoms((prev) => {
      const cur = { ...(prev[selected.id] ?? {}) };
      cur[raw] = (cur[raw] ?? 0) + 1;
      return { ...prev, [selected.id]: cur };
    });
    setVibeDraft("");
  }, [selected, vibeDraft]);

  const loadAi = useCallback(
    async (force: boolean) => {
      if (!selected) return;
      if (!force && insightByEvent[selected.id]) return;
      setAiLoading(true);
      try {
        const res = await fetch("/api/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchTitle: MATCH_TITLE,
            eventSummary: `${selected.over} ${selected.label}: ${selected.detail}`,
          }),
        });
        const data = (await res.json()) as {
          insight?: AgentInsight;
          error?: string;
        };
        const next = data.insight ?? FALLBACK_INSIGHT;
        setInsightByEvent((prev) => ({ ...prev, [selected.id]: next }));
      } catch {
        setInsightByEvent((prev) => ({
          ...prev,
          [selected.id]: FALLBACK_INSIGHT,
        }));
      } finally {
        setAiLoading(false);
      }
    },
    [insightByEvent, selected],
  );

  const connectionFans = selected
    ? fansForContext(myTeam, myReaction[selected.id] ?? null)
    : [];

  const vibeEntries = selected
    ? Object.entries(vibeAtoms[selected.id] ?? {}).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 md:flex-row md:px-8">
      {celebrate && (
        <div
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
          aria-hidden
        >
          {Array.from({ length: 48 }).map((_, i) => {
            const left = (i * 73) % 100;
            const delay = (i % 12) * 0.04;
            const hue = (i * 47) % 360;
            return (
              <span
                key={i}
                className="animate-confetti-bit absolute top-0 h-2 w-2 rounded-sm opacity-90"
                style={{
                  left: `${left}%`,
                  animationDelay: `${delay}s`,
                  background: `hsl(${hue} 85% 60%)`,
                }}
              />
            );
          })}
        </div>
      )}

      <section className="flex min-h-[420px] flex-1 flex-col rounded-2xl border border-white/10 bg-[#0b1220] p-4 shadow-xl shadow-emerald-950/20 md:max-w-md">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-300/90">
              Live moments
            </p>
            <h2 className="text-lg font-semibold text-white">{MATCH_TITLE}</h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span>I support</span>
            <select
              value={myTeam}
              onChange={(e) => setMyTeam(e.target.value as TeamId)}
              className="rounded-lg border border-white/15 bg-[#111827] px-2 py-1 text-sm text-white outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="MI">MI</option>
              <option value="CSK">CSK</option>
            </select>
          </div>
        </header>
        {events.length >= 2 && (
          <div className="mb-3 rounded-xl border border-white/10 bg-[#0f172a]/60 px-3 py-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Match energy trail
                </p>
                <PressureSparkline events={events} />
              </div>
              <p className="max-w-[10rem] text-[10px] leading-snug text-zinc-600">
                <kbd className="rounded border border-white/15 bg-black/50 px-1 font-mono text-zinc-400">
                  J
                </kbd>{" "}
                newer ·{" "}
                <kbd className="rounded border border-white/15 bg-black/50 px-1 font-mono text-zinc-400">
                  K
                </kbd>{" "}
                older ball
              </p>
            </div>
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {events.length === 0 && (
            <p className="text-sm text-zinc-500">
              Feed warms up in a few seconds — ball-by-ball moments appear here.
            </p>
          )}
          {events.map((e) => {
            const active = e.id === selectedId;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  setSelectedId(e.id);
                  setTab("discuss");
                }}
                className={`rounded-xl border px-3 py-3 text-left transition ${
                  active
                    ? "border-emerald-400/50 bg-emerald-950/40"
                    : "border-white/10 bg-[#0f172a]/80 hover:border-white/20"
                }`}
              >
                <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600/80 to-amber-400/90 transition-all duration-500"
                    style={{ width: `${Math.min(100, e.heat * 20)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-emerald-200/90">
                    Over {e.over}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      e.heat >= 4
                        ? "bg-amber-500/20 text-amber-200"
                        : "bg-white/5 text-zinc-400"
                    }`}
                  >
                    {e.label}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-snug text-zinc-100">
                  {e.detail}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex min-h-[520px] flex-[1.35] flex-col gap-4 rounded-2xl border border-white/10 bg-[#0b1220] p-5 shadow-xl">
        {!selected && (
          <p className="text-sm text-zinc-500">
            Select a moment from the feed — everything here stays tied to that
            ball.
          </p>
        )}
        {selected && (
          <>
            <MomentCapsule event={selected} matchTitle={MATCH_TITLE} />

            <CrowdPulse
              pulse={mergedPulse}
              subtitle={
                insight ? "Tri-agent + live row blend" : "Local row signal only"
              }
            />

            <div className="border-b border-white/10 pb-4">
              <p className="text-xs uppercase tracking-widest text-emerald-300/90">
                This ball
              </p>
              <h3 className="mt-1 text-xl font-semibold text-white">
                {selected.label}{" "}
                <span className="text-zinc-500">· Over {selected.over}</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {selected.detail}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {REACTIONS.map((emoji) => {
                  const count = reactions[selected.id]?.[emoji] ?? 0;
                  const on = myReaction[selected.id] === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => bumpReaction(selected.id, emoji)}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                        on
                          ? "border-emerald-400/60 bg-emerald-950/50"
                          : "border-white/10 bg-[#0f172a] hover:border-white/25"
                      }`}
                    >
                      <span className="text-lg">{emoji}</span>
                      <span className="text-xs text-zinc-400">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 border-b border-white/10 pb-3 text-sm">
              {(
                [
                  ["discuss", "Discuss + vibe atoms"],
                  ["ai", "Tri-agent mind"],
                  ["connect", "Reaction DNA"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTab(key);
                    if (key === "ai" && selected) void loadAi(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${
                    tab === key
                      ? "bg-white/10 text-white"
                      : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {tab === "discuss" && (
                <div className="flex flex-col gap-4">
                  <div className="rounded-xl border border-violet-500/20 bg-violet-950/20 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/90">
                      Vibe atoms
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      One word per fan — the cloud grows for{" "}
                      <span className="text-zinc-300">this ball only</span>.
                    </p>
                    <div className="mt-3 flex min-h-[4.5rem] flex-wrap content-start items-end gap-2">
                      {vibeEntries.length === 0 && (
                        <span className="text-sm text-zinc-600">
                          Drop the first atom…
                        </span>
                      )}
                      {vibeEntries.map(([word, n]) => (
                        <span
                          key={word}
                          className="animate-vibe-pop rounded-full border border-violet-400/30 bg-violet-950/50 px-3 py-1 font-medium text-violet-100"
                          style={{
                            fontSize: `${0.7 + Math.min(1.1, n * 0.12)}rem`,
                          }}
                        >
                          {word}
                          <span className="ml-1 text-violet-400/80">×{n}</span>
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        value={vibeDraft}
                        onChange={(e) =>
                          setVibeDraft(e.target.value.replace(/[^a-zA-Z]/g, ""))
                        }
                        maxLength={18}
                        placeholder="tension"
                        className="flex-1 rounded-xl border border-white/10 bg-[#0f172a] px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-violet-500/50"
                      />
                      <button
                        type="button"
                        onClick={dropVibe}
                        className="rounded-xl border border-violet-500/40 bg-violet-600/30 px-4 py-2 text-sm font-semibold text-violet-50 hover:bg-violet-600/50"
                      >
                        Drop
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Thread
                    </p>
                    <ul className="mt-2 space-y-3">
                      {(comments[selected.id] ?? []).map((c) => (
                        <li
                          key={c.id}
                          className="rounded-xl border border-white/10 bg-[#0f172a]/80 px-3 py-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                            <span className="font-medium text-zinc-300">
                              {c.author}{" "}
                              <span className="text-emerald-400/90">
                                ({c.team})
                              </span>
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-zinc-100">{c.text}</p>
                        </li>
                      ))}
                      {(comments[selected.id] ?? []).length === 0 && (
                        <li className="text-sm text-zinc-500">
                          Be the first to speak to this moment.
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={500}
                      placeholder="Share a take tied to this ball…"
                      className="flex-1 rounded-xl border border-white/10 bg-[#0f172a] px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500/50"
                    />
                    <button
                      type="button"
                      onClick={postComment}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                    >
                      Post
                    </button>
                  </div>
                  <div className="rounded-xl border border-dashed border-white/15 bg-[#0f172a]/40 p-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Collaborate — crowd cheer line
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Stack short lines; your stand becomes a sequencer for this
                      over.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(cheers[selected.id] ?? []).map((line, i) => (
                        <span
                          key={`${line}-${i}`}
                          className="rounded-full bg-emerald-950/60 px-3 py-1 text-xs text-emerald-100"
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={cheerDraft}
                        onChange={(e) => setCheerDraft(e.target.value)}
                        maxLength={120}
                        placeholder="e.g. Two claps, then “defend!”"
                        className="flex-1 rounded-lg border border-white/10 bg-[#0f172a] px-2 py-1.5 text-sm text-white outline-none focus:border-emerald-500/50"
                      />
                      <button
                        type="button"
                        onClick={postCheer}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-zinc-200 hover:bg-white/5"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {tab === "ai" && (
                <div className="space-y-4">
                  <p className="text-sm text-zinc-400">
                    Three complementary agents — one call to Gemini (JSON), tuned
                    for stadium-safe, moment-locked output. Set{" "}
                    <code className="rounded bg-white/10 px-1 text-xs text-emerald-200">
                      GOOGLE_API_KEY
                    </code>{" "}
                    server-side.
                  </p>
                  {aiLoading && (
                    <p className="text-sm text-zinc-500">
                      Orchestrating poet, tactician, hype…
                    </p>
                  )}
                  {!aiLoading && insight && (
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-950/40 to-[#0f172a] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400/90">
                          Poet
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-amber-50/95">
                          {insight.poet}
                        </p>
                      </div>
                      <div className="rounded-xl border border-sky-500/25 bg-gradient-to-br from-sky-950/40 to-[#0f172a] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-sky-400/90">
                          Tactician
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-sky-50/95">
                          {insight.tactician}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/50 to-[#0f172a] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/90">
                          Hype lead
                        </p>
                        <p className="mt-3 font-black tracking-wide text-emerald-100">
                          {insight.hype}
                        </p>
                      </div>
                    </div>
                  )}
                  {!aiLoading && insight && (
                    <div className="rounded-xl border border-white/10 bg-[#0f172a] p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                        Bridge prompt (thread this under the ball)
                      </p>
                      <p className="mt-2 text-sm text-zinc-100">
                        {insight.bridgeQuestion}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (selected) {
                        setInsightByEvent((prev) => {
                          const next = { ...prev };
                          delete next[selected.id];
                          return next;
                        });
                      }
                      void loadAi(true);
                    }}
                    className="text-sm text-emerald-400/90 hover:text-emerald-300"
                  >
                    Regenerate tri-agent readout
                  </button>
                </div>
              )}

              {tab === "connect" && (
                <div>
                  <p className="text-sm text-zinc-400">
                    <span className="font-medium text-zinc-300">
                      Reaction DNA
                    </span>{" "}
                    fingerprints your last taps — we match fans on overlapping
                    emotional rhythm (demo hash).
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0f172a] p-4">
                    {reactionDna.length === 0 ? (
                      <span className="text-sm text-zinc-600">
                        React on a few balls to grow your DNA strip.
                      </span>
                    ) : (
                      reactionDna.map((e, i) => (
                        <span
                          key={`${e}-${i}`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-black/30 text-xl"
                        >
                          {e}
                        </span>
                      ))
                    )}
                  </div>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                    {connectionFans.map((f) => (
                      <li
                        key={f.id}
                        className="rounded-xl border border-white/10 bg-[#0f172a] p-3"
                      >
                        <p className="font-medium text-white">{f.handle}</p>
                        <p className="mt-1 text-xs text-zinc-500">{f.vibe}</p>
                        <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-400/90">
                          {dnaAffinity(reactionDna, f.id)}%
                          <span className="ml-1 text-xs font-normal text-zinc-500">
                            vibe match
                          </span>
                        </p>
                        <button
                          type="button"
                          className="mt-3 w-full rounded-lg bg-white/5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-white/10"
                        >
                          Open duet thread
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
