import { getMovie } from "./movies";
import type { DiaryEntry, DiaryMood, LibraryItem } from "./types";

export const DIARY_MOODS: { id: DiaryMood; emoji: string; label: string }[] = [
  { id: "loved", emoji: "❤️", label: "Loved it" },
  { id: "magic", emoji: "🎄", label: "Pure Christmas Magic" },
  { id: "cozy", emoji: "☕", label: "Cozy & Comforting" },
  { id: "laugh", emoji: "😂", label: "Made Me Laugh" },
  { id: "emotional", emoji: "🥹", label: "Made Me Emotional" },
  { id: "favorite", emoji: "⭐", label: "A New Favorite" },
  { id: "meh", emoji: "😐", label: "Not My Favorite" },
];
export const diaryMood = (id: DiaryMood) => DIARY_MOODS.find((m) => m.id === id)!;

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function topOf<T extends string>(values: T[]) {
  const counts = new Map<T, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  let best: T | null = null;
  let n = 0;
  counts.forEach((c, v) => {
    if (c > n) (best = v), (n = c);
  });
  return best ? { value: best as T, count: n } : null;
}

export function computeStats(library: Record<string, LibraryItem>, diary: DiaryEntry[], year?: number) {
  const watched = Object.entries(library)
    .filter(([, it]) => it.watchedAt && (!year || Number(it.watchedAt.slice(0, 4)) === year))
    .map(([id, it]) => ({ id, date: it.watchedAt!, movie: getMovie(id) }))
    .filter((w) => w.movie);

  const minutes = watched.reduce((s, w) => s + (w.movie!.runtime ?? 0), 0);
  const entries = year ? diary.filter((d) => Number(d.date.slice(0, 4)) === year) : diary;
  const avg = entries.length ? entries.reduce((s, d) => s + d.rating, 0) / entries.length : null;
  const genre = topOf(watched.flatMap((w) => w.movie!.genres));
  const mood = topOf(entries.map((e) => e.mood));
  const top = [...entries].sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date))[0];
  const weekday = topOf(watched.map((w) => WEEKDAYS[new Date(`${w.date.slice(0, 10)}T12:00:00`).getDay()]));
  const busiestDate = topOf(watched.map((w) => w.date.slice(0, 10)));

  return {
    watchedCount: watched.length,
    hours: minutes / 60,
    minutes,
    avgRating: avg,
    favoriteGenre: genre?.value ?? null,
    topMood: mood ? diaryMood(mood.value) : null,
    topRated: top ? { entry: top, movie: getMovie(top.movieId) } : null,
    busiestWeekday: weekday?.value ?? null,
    busiestDate: busiestDate && busiestDate.count > 1 ? busiestDate : null,
    diaryCount: entries.length,
  };
}
