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
    <div className="relative">
      <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-berry-600/30 via-transparent to-gold-400/20 blur-3xl" />
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="panel relative grid grid-cols-[120px_1fr] gap-5 p-4 sm:grid-cols-[170px_1fr] sm:p-5"
        >
          <Link href={`/movie/${movie.id}/`} className="block">
            <Poster movie={movie} priority className="rounded-2xl shadow-card ring-1 ring-gold-400/30" />
          </Link>
          <div className="flex min-w-0 flex-col">
            <div className="eyebrow flex items-center gap-2">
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
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-cream-200/80 sm:line-clamp-5">{movie.overview}</p>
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
    <section className="panel relative overflow-hidden p-5 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-berry-600/25 blur-3xl" />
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
                className={`relative grid aspect-square place-items-center overflow-hidden rounded-lg border text-sm font-display transition sm:rounded-xl sm:text-lg ${
                  today
                    ? "border-gold-400 bg-berry-600 text-cream-50 shadow-glow"
                    : open
                      ? "border-gold-400/30"
                      : locked
                        ? "border-cream-100/5 bg-ink/40 text-cream-300/30"
                        : "border-cream-100/10 bg-pine-800/70 text-cream-100 hover:border-gold-400/50"
                }`}
                aria-label={`Door ${d}${locked ? " (locked)" : open ? " (opened)" : ""}`}
              >
                {open && <Poster movie={picks[d - 1]} compact className="absolute inset-0 !aspect-auto opacity-70" />}
                <span className="relative drop-shadow">{locked ? <Lock size={12} /> : d}</span>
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
    <section className="relative overflow-hidden rounded-3xl border border-cream-100/10">
      <div className="absolute inset-0">
        {movie.backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={movie.backdrop} alt="" className="h-full w-full object-cover opacity-40" loading="lazy" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-berry-800 via-pine-900 to-pine-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
      </div>
      <div className="relative grid gap-6 p-6 sm:grid-cols-[180px_1fr] sm:p-10">
        <Poster movie={movie} className="hidden rounded-2xl shadow-card ring-1 ring-gold-400/30 sm:block" />
        <div className="flex flex-col justify-center">
          <div className="eyebrow mb-2">Christmas Movie of the Day</div>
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
    <section className="panel flex flex-col items-center gap-2 px-6 py-10 text-center">
      <div className="eyebrow">Your {year} season</div>
      <div className="font-display text-[64px] leading-none text-cream-50">
        <span className="gold-text">{count}</span>
      </div>
      <div className="text-cream-200/80">Christmas {count === 1 ? "movie" : "movies"} watched this year</div>
      <Link href="/experience/" className="btn-ghost mt-3">
        See my Christmas Experience
      </Link>
    </section>
  );
}
