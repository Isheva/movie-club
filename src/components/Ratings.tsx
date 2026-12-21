import { formatVotes } from "@/lib/movies";
import type { Movie } from "@/lib/types";

export function ImdbBadge({ movie, showVotes }: { movie: Movie; showVotes?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-cream-100" title="IMDb user rating">
      <span className="rounded-[4px] bg-[#f5c518] px-1 py-px text-[10px] font-black tracking-tight text-black">IMDb</span>
      <span className="font-semibold tabular-nums">{movie.imdbRating != null ? movie.imdbRating.toFixed(1) : "N/A"}</span>
      {showVotes && movie.imdbVotes != null && <span className="text-cream-300/60">({formatVotes(movie.imdbVotes)})</span>}
    </span>
  );
}

function Tomato({ fresh }: { fresh: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
      <circle cx="8" cy="9" r="6" fill={fresh ? "#fa320a" : "#6b8e23"} />
      <path d="M5 3.5c1.5 1 4.5 1 6 0M8 3v2" stroke="#2f7356" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function RtBadge({ movie, audience }: { movie: Movie; audience?: boolean }) {
  const value = audience ? movie.rtAudience : movie.rtTomatometer;
  const n = value ? parseInt(value) : null;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[13px] text-cream-100"
      title={audience ? "Rotten Tomatoes Audience Score" : "Rotten Tomatoes Tomatometer"}
    >
      {audience ? <span aria-hidden>🍿</span> : <Tomato fresh={n == null || n >= 60} />}
      <span className="font-semibold tabular-nums">{value ?? "N/A"}</span>
    </span>
  );
}
