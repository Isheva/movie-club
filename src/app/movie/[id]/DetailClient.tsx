"use client";

import { BookHeart, Popcorn, Star } from "lucide-react";
import Link from "next/link";
import { ShareButton, WatchedButton, WatchlistButton } from "@/components/MovieActions";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";

export function MovieDetailActions({ movie }: { movie: Movie }) {
  return (
    <div className="mt-7 flex flex-wrap gap-2">
      <WatchlistButton movie={movie} variant="full" />
      <WatchedButton movie={movie} />
      <Link href={`/movie-night/?with=${movie.id}`} className="btn-ghost">
        <Popcorn size={18} /> Plan a Movie Night
      </Link>
      <ShareButton movie={movie} />
    </div>
  );
}

export function StarRating({ value, onChange, size = 22 }: { value: number | null; onChange: (v: number | null) => void; size?: number }) {
  return (
    <div className="flex gap-0.5" role="radiogroup" aria-label="Your rating out of 10">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} of 10`}
          onClick={() => onChange(value === n ? null : n)}
          className="p-0.5 transition hover:scale-110"
        >
          <Star size={size} className={value != null && n <= value ? "fill-gold-400 text-gold-400" : "text-cream-300/30"} />
        </button>
      ))}
    </div>
  );
}

export function PersonalPanel({ movie }: { movie: Movie }) {
  const hydrated = useStore((s) => s.hydrated);
  const item = useStore((s) => s.library[movie.id]);
  const rate = useStore((s) => s.rateMovie);
  const setNote = useStore((s) => s.setNote);
  const askDiary = useStore((s) => s.askDiary);
  const entries = useStore((s) => s.diary.filter((d) => d.movieId === movie.id).length);
  if (!hydrated) return <div className="skeleton h-48 rounded-3xl" />;
  return (
    <section>
      <div className="eyebrow mb-1.5">Just for you</div>
      <h2 className="h-display mb-5 text-[26px]">My notes</h2>
      <div className="panel space-y-4 p-5">
        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-xs uppercase tracking-wider text-cream-300/60">
            My rating <span className="text-gold-300">{item?.userRating ? `${item.userRating}/10` : "—"}</span>
          </div>
          <StarRating value={item?.userRating ?? null} onChange={(v) => rate(movie.id, v)} size={20} />
        </div>
        <label className="block text-xs uppercase tracking-wider text-cream-300/60">
          Personal note
          <textarea
            defaultValue={item?.note ?? ""}
            onBlur={(e) => setNote(movie.id, e.target.value)}
            rows={3}
            placeholder="Watch with grandma on Christmas Eve…"
            className="input mt-1.5 resize-none normal-case tracking-normal"
          />
        </label>
        <button onClick={() => askDiary(movie.id)} className="btn-ghost w-full">
          <BookHeart size={17} /> {entries ? `Add another diary entry (${entries})` : "Add to my Movie Diary"}
        </button>
      </div>
    </section>
  );
}
