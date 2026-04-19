"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { MatchEvent } from "@/lib/types";
import { capsuleThemeForId } from "@/lib/moment-visual";

type Props = {
  event: MatchEvent;
  matchTitle: string;
};

function canShareSnapshot(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

export function MomentCapsule({ event, matchTitle }: Props) {
  const theme = capsuleThemeForId(event.id);
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    () => () => {},
    canShareSnapshot,
    () => false,
  );

  const headline = `${event.label} · ${event.over}`;

  const shareText = `${matchTitle}\n${headline}\n${event.detail}\n— Pavilion / Agentic PL (demo)`;

  const copyShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [shareText]);

  const systemShare = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      await navigator.share({
        title: `${headline} · Pavilion`,
        text: shareText,
      });
    } catch {
      /* user cancel or unsupported */
    }
  }, [headline, shareText]);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-white/20 p-[1px] shadow-lg shadow-black/40"
      style={{
        background: `linear-gradient(${theme.angle}deg, ${theme.a}, ${theme.b} 45%, ${theme.c})`,
      }}
    >
      <div className="relative rounded-[15px] bg-[#050816]/90 p-4 backdrop-blur-sm">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-3xl"
          style={{ background: theme.glow }}
        />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-500">
              Moment capsule
            </p>
            <h4 className="mt-1 font-mono text-lg font-bold tracking-tight text-white">
              {headline}
            </h4>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
              {event.detail}
            </p>
          </div>
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 font-mono text-[10px] text-zinc-500"
            title="QR placeholder — link to this ball thread in production"
          >
            QR
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-300">
            Collectible trace
          </span>
          <span className="text-[10px] text-zinc-600">
            Hash-styled visuals · no chain required for demo
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {canNativeShare && (
                <button
                  type="button"
                  onClick={systemShare}
                  className="rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-950/60"
                >
                  System share
                </button>
              )}
            <button
              type="button"
              onClick={copyShare}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
            >
              {copied ? "Copied" : "Copy snippet"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
