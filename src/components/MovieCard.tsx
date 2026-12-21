"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { formatRuntime } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";
import Poster from "./Poster";
import { ImdbBadge, RtBadge } from "./Ratings";
import { WatchedButton, WatchlistButton } from "./MovieActions";

export default function MovieCard({ movie, rail, rank }: { movie: Movie; rail?: boolean; rank?: number }) {
  const watched = useStore((s) => s.hydrated && !!s.library[movie.id]?.watchedAt);
  return (
    <article className={`group relative ${rail ? "w-[46vw] max-w-[210px] shrink-0 snap-start sm:w-[200px]" : ""}`}>
      <Link
        href={`/movie/${movie.id}/`}
        className="block rounded-2xl outline-none ring-gold-400/60 focus-visible:ring-2"
        aria-label={`${movie.title} (${movie.year}) — more info`}
      >
        <div className="rounded-[18px] bg-gradient-to-b from-gold-200/80 via-gold-500/35 to-berry-700/70 p-[2px] shadow-card transition duration-500 group-hover:-translate-y-1.5 group-hover:from-gold-100 group-hover:via-gold-400/70 group-hover:shadow-[0_20px_50px_-18px_rgba(226,192,122,.55)]">
        <div className="poster-frame relative overflow-hidden rounded-2xl">
          <Poster movie={movie} compact className="transition duration-700 group-hover:scale-[1.05]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
          {rank != null && (
            <span className="gold-text absolute -left-1 bottom-0 font-display text-[92px] font-semibold leading-[0.8] drop-shadow-[0_4px_12px_rgba(0,0,0,.8)]">
              {rank}
            </span>
          )}
          {watched && (
            <span className="absolute -left-8 top-4 w-32 -rotate-45 bg-gradient-to-r from-pine-600 to-pine-500 py-0.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] text-cream-50 shadow-lg ring-1 ring-gold-400/40">
              Watched
            </span>
          )}
          {/* hover / focus reveal */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink via-ink/70 to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
            <p className="line-clamp-5 text-[12px] leading-relaxed text-cream-100/90">{movie.overview ?? "No description available."}</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gold-300">
              <Info size={12} /> More info
            </span>
          </div>
        </div>
        </div>
      </Link>
      <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <WatchlistButton movie={movie} />
        <WatchedButton movie={movie} compact />
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="line-clamp-1 font-display text-[17px] leading-tight text-cream-50 transition group-hover:text-gold-200">{movie.title}</h3>
        <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-cream-300/70">
          <span>{movie.year}</span>
          <span aria-hidden>·</span>
          <span>{formatRuntime(movie.runtime)}</span>
          {movie.countries[0] && (
            <>
              <span aria-hidden>·</span>
              <span className="line-clamp-1">{movie.countries[0]}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 pt-0.5">
          <ImdbBadge movie={movie} />
          <RtBadge movie={movie} />
        </div>
        {!rail && movie.genres.length > 0 && (
          <div className="line-clamp-1 pt-0.5 text-[11px] uppercase tracking-wider text-gold-400/70">{movie.genres.slice(0, 3).join(" · ")}</div>
        )}
      </div>
    </article>
  );
}

export function MovieGrid({ movies }: { movies: Movie[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} />
      ))}
    </div>
  );
}

export function MovieRail({ movies, ranked }: { movies: Movie[]; ranked?: boolean }) {
  return (
    <div className="rail">
      {movies.map((m, i) => (
        <MovieCard key={m.id} movie={m} rail rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}
