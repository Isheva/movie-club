"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Gift, Lock, RefreshCw, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MovieRail } from "@/components/MovieCard";
import { WatchlistButton } from "@/components/MovieActions";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { useSearch } from "@/components/SearchOverlay";
import { SectionHead } from "@/components/Section";
import { Bow, Garland, Star } from "@/components/Decor";
import { MOVIES, adventMovies, formatRuntime, moviesByIds, movieOfTheDay, pick, weightedRating } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";
import { adventState } from "@/lib/advent";

export function HeroSearch() {
  const setOpen = useSearch((s) => s.setOpen);
  return (
    <div className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
      <button
        onClick={() => setOpen(true)}
        className="flex h-14 w-full shrink-0 items-center gap-3 rounded-full border sm:flex-1 border-cream-100/15 bg-ink/40 px-5 text-left text-cream-300/70 backdrop-blur transition hover:border-gold-400/50"
      >
        <Search size={19} className="text-gold-400" />
        <span className="flex-1">Title, actor or director…</span>
        <kbd className="hidden rounded-md border border-cream-100/15 px-1.5 text-[11px] sm:inline">/</kbd>
      </button>
      <Link href="/movies/" className="btn-ghost h-14 !px-6">
        Browse &amp; filter
      </Link>
    </div>
  );
}

const featuredPool = () => [...MOVIES].filter((m) => m.overview).sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 30);

export function Featured() {
  const pool = useMemo(featuredPool, []);
  const [movie, setMovie] = useState<Movie>(pool[0]);
  useEffect(() => setMovie(pick(pool)), [pool]);
  const next = () => {
    let m = pick(pool);
    while (m.id === movie.id) m = pick(pool);
    setMovie(m);
  };
  return (
    <div className="relative pt-6">
      <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-berry-500/40 via-transparent to-gold-400/30 blur-3xl" />
      <Bow className="pointer-events-none absolute -top-1 left-1/2 z-20 w-28 -translate-x-1/2 drop-shadow-[0_6px_10px_rgba(0,0,0,.5)] sm:w-32" />
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="panel-berry relative grid grid-cols-[120px_1fr] gap-5 overflow-hidden p-4 pt-9 sm:grid-cols-[170px_1fr] sm:p-6 sm:pt-10"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/20 blur-3xl" />
          <Link href={`/movie/${movie.id}/`} className="block">
            <Poster movie={movie} priority className="relative rotate-[-2deg] rounded-2xl shadow-[0_20px_40px_-12px_rgba(0,0,0,.8)] ring-2 ring-gold-300/60 transition hover:rotate-0" />
          </Link>
          <div className="flex min-w-0 flex-col">
            <div className="relative eyebrow flex items-center gap-2 text-gold-200">
              <Sparkles size={12} /> Featured Christmas Movie
            </div>
            <h2 className="mt-2 font-display text-2xl leading-tight text-cream-50 sm:text-[30px]">{movie.title}</h2>
            <div className="mt-1 text-[13px] text-cream-300/70">
              {[movie.year, formatRuntime(movie.runtime), movie.genres.slice(0, 2).join(", ")].filter(Boolean).join(" · ")}
            </div>
            <div className="mt-3 flex gap-4">
              <ImdbBadge movie={movie} />
              <RtBadge movie={movie} />
            </div>
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-cream-100/85 sm:line-clamp-5">{movie.overview}</p>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
              <Link href={`/movie/${movie.id}/`} className="btn-gold">
                Discover Movie
              </Link>
              <WatchlistButton movie={movie} />
              <button onClick={next} className="btn-icon !h-10 !w-10" aria-label="Show another featured movie" title="Another pick">
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const GIFT = [
  "bg-gradient-to-br from-berry-500 to-berry-800",
  "bg-gradient-to-br from-pine-500 to-pine-800",
  "bg-gradient-to-br from-[#2b4a6b] to-[#0f1e30]",
  "bg-gradient-to-br from-[#c9a35c] to-[#7a5a2a]",
];

export function AdventTeaser() {
  const hydrated = useStore((s) => s.hydrated);
  const demo = useStore((s) => s.adventDemo);
  const opened = useStore((s) => s.advent);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now) return <div className="skeleton h-56 rounded-3xl" />;
  const st = adventState(now, demo);
  const picks = adventMovies(st.year);
  const openedDays = hydrated ? (opened[st.year] ?? []) : [];
  const days = Array.from({ length: 24 }, (_, i) => i + 1);

  return (
    <section className="panel relative overflow-hidden p-5 pt-10 sm:p-8 sm:pt-12">
      <Garland count={18} className="pointer-events-none absolute inset-x-0 top-0 h-7" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-berry-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center [&>*]:min-w-0">
        <div>
          <div className="eyebrow mb-2 flex items-center gap-2">
            <Gift size={13} /> Christmas Advent Calendar
          </div>
          <h2 className="h-display text-[30px] leading-tight sm:text-[40px]">
            {st.mode === "live" ? (
              <>
                Door <span className="gold-text">{st.today}</span> is waiting for you
              </>
            ) : st.mode === "after" ? (
              <>Merry Christmas! Every door is open</>
            ) : (
              <>
                <span className="gold-text">{st.daysUntil}</span> days until the first door
              </>
            )}
          </h2>
          <p className="mt-3 max-w-md text-sm text-cream-300/80">
            24 little doors, 24 Christmas films. Open today&apos;s door for a surprise pick — past doors stay open, future ones stay locked.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/advent/" className="btn-gold">
              <Gift size={17} /> {st.mode === "live" ? `Open door ${st.today}` : "Open the calendar"}
            </Link>
            <span className="self-center text-sm text-cream-300/70">{openedDays.length}/24 opened</span>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {days.map((d) => {
            const open = openedDays.includes(d);
            const locked = d > st.unlockedUntil;
            const today = st.mode === "live" && d === st.today;
            return (
              <Link
                key={d}
                href={`/advent/#door-${d}`}
                className={`relative grid aspect-square place-items-center overflow-hidden rounded-lg text-sm font-display shadow-md transition hover:-translate-y-0.5 sm:rounded-xl sm:text-xl ${
                  today
                    ? "bg-gradient-to-br from-berry-500 to-berry-800 text-cream-50 shadow-[0_0_24px_rgba(226,192,122,.6)] ring-2 ring-gold-300"
                    : open
                      ? "ring-1 ring-gold-400/40"
                      : locked
                        ? `${GIFT[d % GIFT.length]} text-cream-50/60 saturate-[.4] brightness-[.6]`
                        : `${GIFT[d % GIFT.length]} text-cream-50`
                }`}
                aria-label={`Door ${d}${locked ? " (locked)" : open ? " (opened)" : ""}`}
              >
                {open && <Poster movie={picks[d - 1]} compact className="!absolute inset-0 !aspect-auto h-full w-full opacity-90" />}
                {!open && (
                  <>
                    <span className="pointer-events-none absolute inset-y-0 left-1/2 w-[14%] -translate-x-1/2 bg-gradient-to-b from-gold-200/80 to-gold-500/70" />
                    <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[14%] -translate-y-1/2 bg-gradient-to-r from-gold-200/80 to-gold-500/70" />
                  </>
                )}
                <span className="relative grid h-[52%] w-[52%] place-items-center rounded-full bg-ink/45 drop-shadow">
                  {locked ? <Lock size={11} /> : d}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MovieOfTheDay() {
  const [movie, setMovie] = useState<Movie | null>(null);
  useEffect(() => setMovie(movieOfTheDay()), []);
  if (!movie) return <div className="skeleton h-72 rounded-3xl" />;
  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-gold-400/30 shadow-[0_30px_60px_-30px_rgba(0,0,0,.9)]">
      <div className="pointer-events-none absolute inset-2 z-10 rounded-[20px] border border-gold-400/20" />
      <div className="absolute inset-0">
        {movie.backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={movie.backdrop} alt="" className="h-full w-full object-cover opacity-40" loading="lazy" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-berry-700 via-berry-900 to-pine-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
      </div>
      <div className="relative grid gap-6 p-6 sm:grid-cols-[180px_1fr] sm:p-10">
        <Poster movie={movie} className="hidden rotate-[2deg] rounded-2xl shadow-card ring-2 ring-gold-300/50 sm:block" />
        <div className="flex flex-col justify-center">
          <div className="script text-[28px] leading-none">Tonight&apos;s pick</div>
          <div className="eyebrow mb-2 mt-1 flex items-center gap-2"><Star className="h-3 w-3" /> Christmas Movie of the Day</div>
          <h2 className="h-display text-[32px] leading-tight sm:text-[44px]">{movie.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-cream-300/80">
            <span>{movie.year}</span>
            <span>{formatRuntime(movie.runtime)}</span>
            <ImdbBadge movie={movie} />
            <RtBadge movie={movie} />
          </div>
          <p className="mt-4 line-clamp-3 max-w-2xl text-[15px] leading-relaxed text-cream-200/85">{movie.overview}</p>
          <div className="mt-5 flex gap-2">
            <Link href={`/movie/${movie.id}/`} className="btn-gold">
              Discover Movie
            </Link>
            <WatchlistButton movie={movie} variant="full" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function WatchlistRail() {
  const hydrated = useStore((s) => s.hydrated);
  const library = useStore((s) => s.library);
  const ids = Object.entries(library)
    .filter(([, i]) => i.inWatchlist)
    .sort((a, b) => (b[1].addedAt ?? "").localeCompare(a[1].addedAt ?? ""))
    .map(([id]) => id);
  const movies = moviesByIds(ids);
  return (
    <section>
      <SectionHead eyebrow="Saved for later" title="Your Watchlist" href={movies.length ? "/watchlist/" : undefined} />
      {!hydrated ? (
        <div className="skeleton h-40 rounded-3xl" />
      ) : movies.length ? (
        <MovieRail movies={movies} />
      ) : (
        <div className="panel flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-xl text-cream-50">Your Watchlist is still empty 🎁</div>
            <p className="text-sm text-cream-300/80">Tap the bookmark on any poster to save a movie for later.</p>
          </div>
          <Link href="/movies/" className="btn-ghost">
            Find movies
          </Link>
        </div>
      )}
    </section>
  );
}

export function WatchedThisYear() {
  const hydrated = useStore((s) => s.hydrated);
  const library = useStore((s) => s.library);
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  if (!hydrated || !year) return null;
  const count = Object.values(library).filter((i) => i.watchedAt?.startsWith(String(year))).length;
  return (
    <section className="panel relative flex flex-col items-center gap-2 overflow-hidden px-6 pb-10 pt-14 text-center">
      <Garland count={16} className="pointer-events-none absolute inset-x-0 top-0 h-7" />
      <div className="script text-[30px] leading-none">Your {year} season</div>
      <div className="font-display text-[84px] leading-none text-cream-50 drop-shadow-[0_0_30px_rgba(226,192,122,.35)]">
        <span className="gold-text">{count}</span>
      </div>
      <div className="text-cream-200/80">Christmas {count === 1 ? "movie" : "movies"} watched this year</div>
      <Link href="/experience/" className="btn-ghost mt-3">
        See my Christmas Experience
      </Link>
    </section>
  );
}
