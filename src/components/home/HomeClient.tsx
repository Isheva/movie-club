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
import { Santa, Snowman } from "@/components/Illustrations";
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
        className="flex h-14 w-full shrink-0 items-center gap-3 rounded-full border-[1.5px] border-cream-50 bg-paper-50 px-5 text-left text-cream-300 shadow-stamp transition hover:-translate-y-px sm:flex-1"
      >
        <Search size={19} className="text-berry-600" />
        <span className="flex-1">Title, actor or director…</span>
        <kbd className="hidden rounded-md border border-cream-50/30 px-1.5 text-[11px] sm:inline">/</kbd>
      </button>
      <Link href="/movies/" className="btn-ghost h-14 !px-6">
        Browse &amp; filter
      </Link>
    </div>
  );
}

const featuredPool = () => [...MOVIES].filter((m) => m.overview).sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 30);

/** A little tear-off calendar page: sleeps until Christmas. */
export function ChristmasCountdown({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now) return null;
  const xmas = new Date(now.getFullYear(), 11, 25);
  const days = Math.ceil((xmas.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000);
  const isDay = days === 0;
  const past = days < 0;
  return (
    <div className={`on-light w-[86px] select-none sm:w-[104px] ${className}`} aria-label={past ? "Christmas is over for this year" : isDay ? "It's Christmas Day" : `${days} days until Christmas`}>
      <div className="relative rounded-t-[6px] bg-berry-600 px-2 pb-1.5 pt-3 text-center text-[9px] font-bold uppercase tracking-[0.22em] text-paper-50 sm:text-[10px]">
        <span className="absolute -top-1.5 left-4 h-3 w-1.5 rounded-full bg-cream-50/70" />
        <span className="absolute -top-1.5 right-4 h-3 w-1.5 rounded-full bg-cream-50/70" />
        {past ? "Merry" : "December"}
      </div>
      <div
        className="rounded-b-[6px] bg-paper-50 px-2 pb-2 pt-1 text-center shadow-[0_10px_18px_-10px_rgba(90,45,20,.7)] ring-1 ring-cream-50/15"
        style={{ backgroundImage: "linear-gradient(transparent 92%, rgba(35,23,16,.06) 92%)", backgroundSize: "100% 12px" }}
      >
        <div className="font-display text-[40px] font-bold leading-none text-cream-50 sm:text-[50px]">{past || isDay ? "🎄" : days}</div>
        <div className="mt-0.5 text-[9px] font-bold uppercase leading-tight tracking-[0.12em] text-berry-600 sm:text-[10px]">
          {past ? "Christmas!" : isDay ? "It's today!" : days === 1 ? "sleep till Christmas" : "sleeps till Christmas"}
        </div>
      </div>
    </div>
  );
}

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
      <ChristmasCountdown className="absolute -left-3 -top-3 z-30 -rotate-[8deg] sm:-left-8 sm:-top-4" />
      <Bow className="pointer-events-none absolute -top-1 left-1/2 z-20 w-28 -translate-x-1/2 drop-shadow-[0_3px_3px_rgba(90,45,20,.35)] sm:w-32" />
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="panel-berry relative grid grid-cols-[120px_1fr] gap-5 overflow-hidden p-4 pt-9 sm:grid-cols-[170px_1fr] sm:p-6 sm:pt-10"
        >
          <Link href={`/movie/${movie.id}/`} className="block">
            <Poster movie={movie} priority className="relative rotate-[-2.5deg] rounded-[2px] border-[6px] border-white shadow-[0_14px_22px_-12px_rgba(90,45,20,.6)] transition hover:rotate-0" />
          </Link>
          <div className="flex min-w-0 flex-col">
            <div className="relative eyebrow flex items-center gap-2">
              <Sparkles size={12} /> Featured Christmas Movie
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-cream-50 sm:text-[30px]">{movie.title}</h2>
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
                    ? "bg-gradient-to-br from-berry-500 to-berry-800 text-cream-50 ring-[3px] ring-berry-600 ring-offset-2 ring-offset-paper-50"
                    : open
                      ? "border-[3px] border-white shadow"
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
                <span className="relative grid h-[52%] w-[52%] place-items-center rounded-full bg-paper-50 font-semibold text-cream-50 shadow ring-1 ring-cream-50/20">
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
    <section className="relative grid overflow-hidden rounded-[18px] bg-paper-50 shadow-card ring-1 ring-cream-50/15 sm:grid-cols-[1fr_150px]">
      {/* ticket notches */}
      <span className="absolute -left-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-paper-100 ring-1 ring-cream-50/15" aria-hidden />
      <span className="absolute -right-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full bg-paper-100 ring-1 ring-cream-50/15 sm:block" aria-hidden />
      <div className="relative grid gap-6 p-6 sm:grid-cols-[170px_1fr] sm:p-9">
        <Poster movie={movie} className="hidden -rotate-2 rounded-[2px] border-[6px] border-white shadow-card sm:block" />
        <div className="flex flex-col justify-center">
          <div className="script -rotate-1 text-[32px] leading-none">Tonight&apos;s pick</div>
          <div className="eyebrow mb-2 mt-2 flex items-center gap-2">
            <Star className="h-3 w-3" /> Christmas Movie of the Day
          </div>
          <h2 className="h-display text-[32px] leading-tight sm:text-[44px]">{movie.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-cream-300">
            <span>{movie.year}</span>
            <span>{formatRuntime(movie.runtime)}</span>
            <ImdbBadge movie={movie} />
            <RtBadge movie={movie} />
          </div>
          <p className="mt-4 line-clamp-3 max-w-2xl text-[15px] leading-relaxed text-cream-200">{movie.overview}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/movie/${movie.id}/`} className="btn-gold">
              Discover Movie
            </Link>
            <WatchlistButton movie={movie} variant="full" />
          </div>
        </div>
      </div>
      {/* tear-off stub */}
      <div className="relative flex items-center justify-between gap-3 border-t-2 border-dashed border-cream-50/25 bg-berry-600 px-6 py-4 text-paper-50 sm:flex-col sm:justify-center sm:border-l-2 sm:border-t-0 sm:px-3 sm:py-8">
        <div className="text-center font-display text-[11px] font-bold uppercase tracking-[0.3em] sm:[writing-mode:vertical-rl]">Admit one · Tonight</div>
        <div className="text-center font-display text-4xl font-bold italic leading-none">{new Date().getDate()}</div>
        <div className="text-center text-[10px] font-semibold uppercase tracking-[0.25em] opacity-80">December</div>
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
      <SectionHead eyebrow="Saved for later" title="Your Watchlist" art="stocking" href={movies.length ? "/watchlist/" : undefined} />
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
      <Santa className="pointer-events-none absolute -bottom-2 left-4 hidden h-48 w-44 -rotate-3 md:block lg:left-12" />
      <Snowman className="pointer-events-none absolute -bottom-2 right-4 hidden h-44 w-40 rotate-3 md:block lg:right-12" />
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
