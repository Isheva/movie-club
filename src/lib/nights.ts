import { MOVIES, formatRuntime, moodLabel, shuffle } from "./movies";
import type { Mood, Movie } from "./types";

export interface NightTheme {
  id: string;
  title: string;
  emoji: string;
  invite: string;
  defaultCount: number;
  filter: (m: Movie) => boolean;
  why: (m: Movie) => string;
}

const facts = (m: Movie) => {
  const bits = [];
  if (m.imdbRating) bits.push(`IMDb ${m.imdbRating.toFixed(1)}`);
  if (m.runtime) bits.push(formatRuntime(m.runtime));
  return bits.join(" · ");
};
const moodsOf = (m: Movie, ...pref: Mood[]) => m.moods.filter((x) => pref.includes(x)).map(moodLabel);

export const THEMES: NightTheme[] = [
  {
    id: "romantic",
    title: "Romantic Christmas Night",
    emoji: "❤️",
    invite: "Candles lit, mulled wine poured, one blanket for two.",
    defaultCount: 2,
    filter: (m) => m.moods.includes("romantic") || m.genres.includes("Romance"),
    why: (m) => `${m.genres.includes("Romance") ? "A romance" : "A love story"} the club files under ${moodsOf(m, "romantic", "cozy", "emotional").join(" & ") || "Romantic Christmas"}. ${facts(m)}`,
  },
  {
    id: "cozy",
    title: "Cozy Night In",
    emoji: "☕",
    invite: "Fuzzy socks, hot chocolate, fairy lights on low.",
    defaultCount: 3,
    filter: (m) => m.moods.includes("cozy"),
    why: (m) => `Tagged Cozy & Feel-Good by the club${m.genres.length ? ` — ${m.genres.slice(0, 2).join(" & ").toLowerCase()}` : ""}. ${facts(m)}`,
  },
  {
    id: "family",
    title: "Family Christmas Night",
    emoji: "🧸",
    invite: "Popcorn bowls for everyone, pyjamas mandatory.",
    defaultCount: 3,
    filter: (m) => (m.genres.includes("Family") || m.moods.includes("family")) && !m.moods.includes("dark"),
    why: (m) => `${m.genres.includes("Animation") ? "Animated and" : "A"} family-friendly pick for all ages. ${facts(m)}`,
  },
  {
    id: "comedy",
    title: "Christmas Comedy Night",
    emoji: "😂",
    invite: "Ugly sweaters on. Whoever laughs first refills the snacks.",
    defaultCount: 3,
    filter: (m) => m.genres.includes("Comedy") || m.moods.includes("funny"),
    why: (m) => `${m.genres.includes("Comedy") ? "A comedy" : "Light and funny"}${m.directors[0] ? ` from ${m.directors[0]}` : ""}. ${facts(m)}`,
  },
  {
    id: "magical",
    title: "Magical Christmas Night",
    emoji: "✨",
    invite: "Dim the lights and let the sleigh bells take over.",
    defaultCount: 3,
    filter: (m) => m.moods.includes("magical") || m.genres.includes("Fantasy"),
    why: (m) => `${m.genres.includes("Fantasy") ? "Fantasy" : "Christmas magic"}${m.genres.includes("Animation") ? " in animated form" : ""} — tagged Magical & Fantasy. ${facts(m)}`,
  },
  {
    id: "nostalgia",
    title: "Christmas Nostalgia",
    emoji: "🎞️",
    invite: "Black-and-white glow, a crackling fire and grandma's cookies.",
    defaultCount: 2,
    filter: (m) => m.moods.includes("classic") && m.year < 1995,
    why: (m) => `A classic from ${m.year}, ${new Date().getFullYear() - m.year} years of Christmas tradition. ${facts(m)}`,
  },
  {
    id: "marathon",
    title: "Christmas Marathon",
    emoji: "🍿",
    invite: "Clear the whole evening. Snacks in shifts, no skipping the credits.",
    defaultCount: 4,
    filter: (m) => (m.imdbRating ?? 0) >= 6.8,
    why: (m) => `A crowd favourite to keep the marathon going: ${m.genres.slice(0, 2).join(" & ").toLowerCase() || "Christmas"}. ${facts(m)}`,
  },
];

export const themeById = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[1];

/** Builds a programme: varied, well-rated, ordered to end on the strongest film. */
export function generateNight(theme: NightTheme, count: number, opts: { pool?: Movie[]; include?: string[] } = {}) {
  const base = (opts.pool ?? MOVIES).filter(theme.filter);
  const fallback = (opts.pool ?? MOVIES).filter((m) => !base.includes(m));
  const included = (opts.include ?? []).map((id) => MOVIES.find((m) => m.id === id)).filter(Boolean) as Movie[];
  const weighted = shuffle(base).sort((a, b) => (b.imdbRating ?? 5) + Math.random() * 1.6 - ((a.imdbRating ?? 5) + Math.random() * 1.6));
  const picks: Movie[] = [...included];
  for (const m of [...weighted, ...shuffle(fallback)]) {
    if (picks.length >= count) break;
    if (!picks.includes(m)) picks.push(m);
  }
  // Lighter / shorter films first, the highest-rated as the finale.
  const [first, ...rest] = picks;
  const ordered = included.length ? [first, ...rest.sort((a, b) => (a.imdbRating ?? 0) - (b.imdbRating ?? 0))] : picks.sort((a, b) => (a.imdbRating ?? 0) - (b.imdbRating ?? 0));
  return ordered.slice(0, count);
}

export const totalRuntime = (movies: Movie[]) => movies.reduce((s, m) => s + (m.runtime ?? 0), 0);
