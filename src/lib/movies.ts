import raw from "@/data/movies.json";
import type { Mood, Movie, MovieData } from "./types";

export const DATA = raw as MovieData;
export const MOVIES: Movie[] = DATA.movies;
const BY_ID = new Map(MOVIES.map((m) => [m.id, m]));

export const getMovie = (id: string) => BY_ID.get(id);
export const moviesByIds = (ids: string[]) => ids.map((id) => BY_ID.get(id)).filter(Boolean) as Movie[];

export const GENRES = ["Comedy", "Romance", "Family", "Animation", "Fantasy", "Drama", "Adventure", "Thriller", "Horror"] as const;

export const MOODS: { id: Mood; label: string; emoji: string; blurb: string }[] = [
  { id: "cozy", label: "Cozy & Feel-Good", emoji: "☕", blurb: "Warm blankets, warmer hearts" },
  { id: "romantic", label: "Romantic Christmas", emoji: "❤️", blurb: "Mistletoe-ready love stories" },
  { id: "family", label: "Family Night", emoji: "🧸", blurb: "Something for every age" },
  { id: "classic", label: "Christmas Classics", emoji: "🎞️", blurb: "The films that started the tradition" },
  { id: "funny", label: "Funny & Lighthearted", emoji: "😂", blurb: "Laughs between the gifts" },
  { id: "magical", label: "Magical & Fantasy", emoji: "✨", blurb: "Elves, sleighs and wonder" },
  { id: "emotional", label: "Emotional Christmas", emoji: "🥹", blurb: "Keep the tissues near" },
  { id: "dark", label: "Dark Christmas", emoji: "🕯️", blurb: "For the naughty list" },
];
export const moodLabel = (m: Mood) => MOODS.find((x) => x.id === m)?.label ?? m;

export const DECADES = [
  { id: "1940", label: "1940–1960", from: 1940, to: 1959 },
  { id: "1960", label: "1960–1980", from: 1960, to: 1979 },
  { id: "1980", label: "1980–2000", from: 1980, to: 1999 },
  { id: "2000", label: "2000–2010", from: 2000, to: 2009 },
  { id: "2010", label: "2010–2020", from: 2010, to: 2019 },
  { id: "2020", label: "2020–Present", from: 2020, to: 9999 },
];

export const RUNTIMES = [
  { id: "short", label: "Under 90 min", test: (r: number) => r < 90 },
  { id: "mid", label: "90–120 min", test: (r: number) => r >= 90 && r <= 120 },
  { id: "long", label: "Over 2 hours", test: (r: number) => r > 120 },
];

export const COUNTRIES = [...new Set(MOVIES.flatMap((m) => m.countries))].sort();

export const isAnimated = (m: Movie) => m.genres.includes("Animation");
export const isFamily = (m: Movie) => m.genres.includes("Family") || m.moods.includes("family");
export const isRomCom = (m: Movie) => m.genres.includes("Romance") && m.genres.includes("Comedy");

export function formatRuntime(min: number | null | undefined) {
  if (!min) return "N/A";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m.toString().padStart(2, "0")}min` : `${m} min`;
}

export const formatVotes = (v: number | null) =>
  v == null ? "" : v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v / 1000)}K` : String(v);

// IMDb-style weighted rating: protects the ranking from tiny vote counts.
const C = (() => {
  const rated = MOVIES.filter((m) => m.imdbRating);
  return rated.reduce((s, m) => s + (m.imdbRating ?? 0), 0) / Math.max(rated.length, 1);
})();
export function weightedRating(m: Movie) {
  if (!m.imdbRating || !m.imdbVotes) return 0;
  const v = m.imdbVotes;
  const minVotes = 25_000;
  return (v / (v + minVotes)) * m.imdbRating + (minVotes / (v + minVotes)) * C;
}

export type SortKey = "popularity" | "rating" | "newest" | "oldest" | "az";
export const SORTS: { id: SortKey; label: string }[] = [
  { id: "popularity", label: "Popularity" },
  { id: "rating", label: "IMDb rating" },
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "az", label: "A–Z" },
];
export function sortMovies(list: Movie[], sort: SortKey) {
  const l = [...list];
  switch (sort) {
    case "popularity":
      return l.sort((a, b) => (b.imdbVotes ?? 0) - (a.imdbVotes ?? 0));
    case "rating":
      return l.sort((a, b) => (b.imdbRating ?? 0) - (a.imdbRating ?? 0) || (b.imdbVotes ?? 0) - (a.imdbVotes ?? 0));
    case "newest":
      return l.sort((a, b) => b.year - a.year);
    case "oldest":
      return l.sort((a, b) => a.year - b.year);
    case "az":
      return l.sort((a, b) => a.title.localeCompare(b.title));
  }
}

export const popular = () => sortMovies(MOVIES, "popularity").slice(0, 16);
export const newDiscoveries = () => MOVIES.filter((m) => m.year >= 2019).sort((a, b) => b.year - a.year).slice(0, 16);
export const classics = () =>
  MOVIES.filter((m) => m.moods.includes("classic") && m.year < 1990).sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 16);
export const topTen = () => [...MOVIES].sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 10);
export const hiddenGems = () =>
  MOVIES.filter((m) => m.tags.includes("gem")).sort((a, b) => (b.imdbRating ?? 0) - (a.imdbRating ?? 0));

// Deterministic pseudo-random helpers (stable per seed, used for "of the day" picks).
export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function seeded(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(arr: T[], rnd: () => number = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const pick = <T,>(arr: T[], rnd: () => number = Math.random) => arr[Math.floor(rnd() * arr.length)];

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function movieOfTheDay(d = new Date()) {
  const pool = MOVIES.filter((m) => (m.imdbRating ?? 0) >= 6.5);
  return pool[hash(todayKey(d)) % pool.length];
}

// Advent: one movie per door, picked once per year so it stays the same all December.
export function adventMovies(year: number) {
  const rnd = seeded(hash(`advent-${year}`));
  // Cozy calendar: skip the purely dark picks (horror, crime) behind the doors.
  const strong = MOVIES.filter((m) => (m.imdbRating ?? 0) >= 6.4 && !(m.moods.includes("dark") && !m.moods.includes("family")));
  const picks = shuffle(strong, rnd).slice(0, 24);
  // Save the biggest classics for Christmas Eve week.
  const finale = [...picks].sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 4);
  const rest = picks.filter((m) => !finale.includes(m));
  return [...rest, ...finale.reverse()];
}

export function searchMovies(q: string, list = MOVIES) {
  const s = q.trim().toLowerCase();
  if (!s) return list;
  return list.filter(
    (m) =>
      m.title.toLowerCase().includes(s) ||
      m.originalTitle.toLowerCase().includes(s) ||
      m.directors.some((d) => d.toLowerCase().includes(s)) ||
      m.cast.some((c) => c.toLowerCase().includes(s)),
  );
}

export function seasonOf(date: string) {
  const [y, mo] = date.split("-").map(Number);
  return mo >= 7 ? y : y - 1;
}
