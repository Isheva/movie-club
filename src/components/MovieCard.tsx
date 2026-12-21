"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { formatRuntime, hash, moviesByIds } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";

const TAPE = ["rgba(207,58,75,.55)", "rgba(58,131,97,.5)", "rgba(238,217,168,.85)", "rgba(159,179,189,.6)"];
import Poster from "./Poster";
import { ImdbBadge, RtBadge } from "./Ratings";
import { WatchedButton, WatchlistButton } from "./MovieActions";

export default function MovieCard({ movie, rail, rank }: { movie: Movie; rail?: boolean; rank?: number }) {
  const watched = useStore((s) => s.hydrated && !!s.library[movie.id]?.watchedAt);
  const tilt = ((hash(movie.id) % 7) - 3) * 0.55;
  return (
    <article className={`group relative ${rail ? "w-[46vw] max-w-[210px] shrink-0 snap-start sm:w-[200px]" : ""}`}>
      <Link
        href={`/movie/${movie.id}/`}
        className="block rounded-2xl outline-none ring-gold-400/60 focus-visible:ring-2"
        aria-label={`${movie.title} (${movie.year}) — more info`}
      >
        <div
          className="relative rounded-[3px] bg-white p-2 pb-2.5 shadow-[0_1px_2px_rgba(35,23,16,.18),0_16px_24px_-16px_rgba(90,45,20,.6)] transition duration-300 group-hover:-translate-y-1.5 group-hover:!rotate-0 group-hover:shadow-[0_2px_4px_rgba(35,23,16,.15),0_26px_34px_-18px_rgba(90,45,20,.6)]"
          style={{ rotate: `${tilt}deg` }}
        >
          <span
            className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 border-x border-dashed border-white/70 opacity-90 shadow-sm"
            style={{ background: TAPE[hash(movie.id) % TAPE.length], rotate: `${-tilt * 2}deg` }}
            aria-hidden
          />
        <div className="relative overflow-hidden rounded-[2px]">
          <Poster movie={movie} compact className="transition duration-700 group-hover:scale-[1.04]" />
          {rank != null && (
            <span className="absolute -left-0.5 bottom-0 font-display text-[88px] font-bold italic leading-[0.8] text-berry-600 [text-shadow:3px_3px_0_#fff,-1px_-1px_0_#fff]">
              {rank}
            </span>
          )}
          {watched && (
            <span className="absolute -left-8 top-4 w-32 -rotate-45 bg-gradient-to-r from-pine-600 to-pine-500 py-0.5 text-center text-[9px] font-bold uppercase tracking-[0.2em] text-paper-50 shadow-lg ring-1 ring-gold-400/40">
              Watched
            </span>
          )}
          {/* hover / focus reveal */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-end on-light bg-paper-50/[0.97] p-3 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
            <p className="line-clamp-5 text-[12px] leading-relaxed text-cream-100/90">{movie.overview ?? "No description available."}</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-berry-600">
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
        <h3 className="line-clamp-1 font-display text-[17px] leading-tight text-cream-50 transition group-hover:text-berry-600">{movie.title}</h3>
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
          <div className="line-clamp-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-pine-600">{movie.genres.slice(0, 3).join(" · ")}</div>
        )}
      </div>
    </article>
  );
}

// Server pages pass ids: the client bundle already holds every movie, so the page stays small.
const pick = (movies?: Movie[], ids?: string[]) => movies ?? moviesByIds(ids ?? []);

export function MovieGrid({ movies: list, ids }: { movies?: Movie[]; ids?: string[] }) {
  const movies = pick(list, ids);
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} />
      ))}
    </div>
  );
}

export function MovieRail({ movies: list, ids, ranked }: { movies?: Movie[]; ids?: string[]; ranked?: boolean }) {
  const movies = pick(list, ids);
  return (
    <div className="rail">
      {movies.map((m, i) => (
        <MovieCard key={m.id} movie={m} rail rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}
