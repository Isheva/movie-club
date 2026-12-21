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
        <div className="relative overflow-hidden rounded-2xl shadow-card ring-1 ring-cream-100/10 transition duration-500 group-hover:-translate-y-1 group-hover:shadow-glow group-hover:ring-gold-400/40">
          <Poster movie={movie} compact className="transition duration-700 group-hover:scale-[1.04]" />
          {rank != null && (
            <span className="absolute -left-1 bottom-0 font-display text-[88px] leading-[0.8] text-cream-50/90 drop-shadow-[0_4px_12px_rgba(0,0,0,.7)]">
              {rank}
            </span>
          )}
          {watched && (
            <span className="absolute left-2 top-2 rounded-full bg-pine-600/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cream-50">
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
      </Link>
      <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <WatchlistButton movie={movie} />
        <WatchedButton movie={movie} compact />
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        <h3 className="line-clamp-1 font-display text-[17px] leading-tight text-cream-50">{movie.title}</h3>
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
