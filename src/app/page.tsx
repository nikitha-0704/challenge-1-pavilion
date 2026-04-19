import { FanPavilion } from "@/components/fan-pavilion";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[radial-gradient(ellipse_at_top,_#0f2f28_0%,_#050816_55%,_#020617_100%)]">
      <header className="border-b border-white/10 bg-black/20 px-4 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400/90">
              Build with AI · Challenge 1 · Standalone app
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
              Pavilion — live match fan OS
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Ball-scoped threads, vibe atoms, tri-agent Gemini JSON, crowd pulse
              blend, native share, keyboard ball navigation — demo-ready for GCP +
              Cricket Data API swap-in.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right text-xs text-zinc-400">
            <p className="font-medium text-zinc-200">Tri-agent insights</p>
            <p className="mt-1 text-zinc-500">
              <code className="text-emerald-300/90">POST /api/insights</code> — key
              is read server-side from <code className="text-zinc-500">.env.local</code>
              (this card is static copy, not a connection test).
            </p>
          </div>
        </div>
      </header>
      <FanPavilion />
    </div>
  );
}
