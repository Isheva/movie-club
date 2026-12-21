"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, ListChecks, RefreshCw, Save, Share2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { StringLights } from "@/components/Decor";
import { WatchedButton, WatchlistButton, shareLink } from "@/components/MovieActions";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { PageHero, SectionHead } from "@/components/Section";
import { toast } from "@/components/Toast";
import { formatRuntime, getMovie, moviesByIds } from "@/lib/movies";
import { THEMES, generateNight, themeById, totalRuntime } from "@/lib/nights";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";

export default function MovieNight() {
  const sp = useSearchParams();
  const hydrated = useStore((s) => s.hydrated);
  const library = useStore((s) => s.library);
  const nights = useStore((s) => s.nights);
  const saveNight = useStore((s) => s.saveNight);
  const deleteNight = useStore((s) => s.deleteNight);

  const [themeId, setThemeId] = useState(sp.get("theme") ?? "cozy");
  const theme = themeById(themeId);
  const [count, setCount] = useState(theme.defaultCount);
  const [fromWatchlist, setFromWatchlist] = useState(false);
  const [include, setInclude] = useState<string[]>(() => (sp.get("with") ? [sp.get("with")!] : []));
  const [movies, setMovies] = useState<Movie[]>([]);
  const [seed, setSeed] = useState(0);

  const sharedIds = sp.get("ids");
  const watchlistMovies = useMemo(() => moviesByIds(Object.keys(library).filter((id) => library[id].inWatchlist)), [library]);

  useEffect(() => {
    if (sharedIds) {
      setMovies(moviesByIds(sharedIds.split(",")));
      return;
    }
    if (!hydrated) return;
    setMovies(generateNight(theme, count, { pool: fromWatchlist && watchlistMovies.length ? watchlistMovies : undefined, include }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeId, count, fromWatchlist, seed, hydrated, sharedIds]);

  const total = totalRuntime(movies);
  const end = useMemo(() => {
    const d = new Date();
    d.setHours(19, 30, 0, 0);
    return new Date(d.getTime() + (total + Math.max(0, movies.length - 1) * 15) * 60_000);
  }, [total, movies.length]);

  const pickTheme = (id: string) => {
    setThemeId(id);
    setCount(themeById(id).defaultCount);
  };
  const save = () => {
    saveNight({ themeId, title: theme.title, movieIds: movies.map((m) => m.id) });
    toast("Movie Night saved to your profile", "🍿");
  };
  const share = () =>
    shareLink(theme.title, `🍿 ${theme.title}: ${movies.map((m) => m.title).join(" → ")}`, `/movie-night/?theme=${themeId}&ids=${movies.map((m) => m.id).join(",")}`);

  return (
    <>
      <PageHero
        eyebrow="Popcorn · blanket · hot chocolate"
        title={
          <>
            Christmas <span className="gold-text">Movie Night</span>
          </>
        }
      >
        Choose a theme and we&apos;ll put together the perfect evening programme — with total runtime, a running order and why every film
        made the cut.
      </PageHero>

      <div className="container-x">
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTheme(t.id)}
              className={`panel min-w-[150px] !rounded-2xl p-4 text-left transition sm:min-w-0 ${t.id === themeId ? "!border-gold-400/70 shadow-glow" : "hover:border-cream-100/25"}`}
              aria-pressed={t.id === themeId}
            >
              <div className="text-2xl">{t.emoji}</div>
              <div className="mt-2 text-sm font-semibold leading-snug text-cream-50">{t.title}</div>
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-cream-100/15 bg-ink/30 p-1">
            <span className="px-3 text-xs uppercase tracking-wider text-cream-300/70">Films</span>
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className={`h-9 w-9 rounded-full text-sm font-semibold transition ${count === n ? "bg-gold-400 text-ink" : "text-cream-200 hover:bg-cream-50/10"}`}
                aria-pressed={count === n}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            onClick={() => (watchlistMovies.length ? setFromWatchlist(!fromWatchlist) : toast("Add movies to your Watchlist first", "🎁"))}
            className={`chip !min-h-[44px] ${fromWatchlist ? "chip-on" : ""}`}
            aria-pressed={fromWatchlist}
          >
            <ListChecks size={16} /> Only from my Watchlist ({watchlistMovies.length})
          </button>
          {include.length > 0 && (
            <span className="chip chip-on !min-h-[44px]">
              Including “{getMovie(include[0])?.title}”
              <button onClick={() => setInclude([])} aria-label="Remove included movie" className="ml-1">
                ×
              </button>
            </span>
          )}
        </div>

        {/* The invitation */}
        <section className="relative mt-8 overflow-hidden rounded-[32px] border border-gold-400/25 bg-gradient-to-br from-berry-800 via-berry-900 to-pine-950 p-5 shadow-card sm:p-10">
          <StringLights className="absolute inset-x-0 top-0 h-8 opacity-90" count={22} />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="relative mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="eyebrow mb-2">You&apos;re invited to</div>
              <h2 className="font-display text-[34px] leading-tight text-cream-50 sm:text-[48px]">
                {theme.emoji} {theme.title}
              </h2>
              <p className="mt-2 max-w-lg font-display text-lg italic text-cream-200/80">{theme.invite}</p>
            </div>
            <div className="shrink-0 rounded-3xl border border-gold-400/30 bg-ink/40 px-6 py-4 text-center backdrop-blur">
              <div className="text-xs uppercase tracking-[0.2em] text-gold-300">Your movie night</div>
              <div className="font-display text-4xl text-cream-50">{formatRuntime(total)}</div>
              <div className="text-xs text-cream-300/70">
                Start 19:30 → ends ~{end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} with breaks
              </div>
            </div>
          </div>

          <ol className="relative mt-8 space-y-3">
            <AnimatePresence mode="popLayout">
              {movies.map((m, i) => (
                <motion.li
                  key={`${m.id}-${seed}`}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0, transition: { delay: i * 0.08 } }}
                  exit={{ opacity: 0, x: 20 }}
                  className="grid grid-cols-[72px_1fr] gap-4 rounded-3xl border border-cream-100/10 bg-ink/35 p-3 backdrop-blur sm:grid-cols-[40px_96px_1fr_auto] sm:items-center sm:p-4"
                >
                  <div className="hidden text-center font-display text-3xl text-gold-400 sm:block">{i + 1}</div>
                  <Link href={`/movie/${m.id}/`}>
                    <Poster movie={m} compact className="rounded-xl" />
                  </Link>
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-gold-300/80 sm:hidden">Film {i + 1}</div>
                    <Link href={`/movie/${m.id}/`} className="font-display text-xl leading-tight text-cream-50 hover:text-gold-300">
                      {m.title} <span className="text-cream-300/60">({m.year})</span>
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <ImdbBadge movie={m} />
                      <RtBadge movie={m} />
                      <span className="inline-flex items-center gap-1 text-[13px] text-cream-300/80">
                        <Clock size={13} /> {formatRuntime(m.runtime)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-cream-200/75">{m.overview}</p>
                    <p className="mt-2 text-[13px] text-gold-300/90">
                      <span className="font-semibold">Why it fits:</span> {theme.why(m)}
                    </p>
                  </div>
                  <div className="col-span-2 flex gap-2 sm:col-span-1 sm:flex-col">
                    <WatchlistButton movie={m} />
                    <WatchedButton movie={m} compact />
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>

          <div className="relative mt-6 flex flex-wrap gap-2">
            <button onClick={() => { setSeed((s) => s + 1); if (sharedIds) window.history.replaceState(null, "", "/movie-night/"); }} className="btn-gold">
              <RefreshCw size={17} /> Generate Another Night
            </button>
            <button onClick={save} className="btn-ghost" disabled={!movies.length}>
              <Save size={17} /> Save Movie Night
            </button>
            <button onClick={share} className="btn-ghost" disabled={!movies.length}>
              <Share2 size={17} /> Share
            </button>
          </div>
        </section>

        {hydrated && nights.length > 0 && (
          <section className="mt-14">
            <SectionHead eyebrow="Saved in your profile" title="My Movie Nights" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nights.map((n) => {
                const ms = moviesByIds(n.movieIds);
                return (
                  <div key={n.id} className="panel p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-display text-lg text-cream-50">
                          {themeById(n.themeId).emoji} {n.title}
                        </div>
                        <div className="text-xs text-cream-300/70">
                          {new Date(n.createdAt).toLocaleDateString()} · {formatRuntime(totalRuntime(ms))}
                        </div>
                      </div>
                      <button onClick={() => deleteNight(n.id)} className="btn-icon !h-9 !w-9" aria-label="Delete saved night">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="mt-3 flex gap-2">
                      {ms.map((m) => (
                        <Link key={m.id} href={`/movie/${m.id}/`} className="w-1/5">
                          <Poster movie={m} compact className="rounded-lg" />
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
