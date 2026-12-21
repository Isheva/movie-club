export type Mood = "cozy" | "romantic" | "family" | "classic" | "funny" | "magical" | "emotional" | "dark";

export interface Provider {
  name: string;
  logo: string;
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  runtime: number | null;
  countries: string[];
  genres: string[];
  directors: string[];
  cast: string[];
  overview: string | null;
  overviewSource: "TMDB" | "Wikipedia" | null;
  tagline: string | null;
  imdbId: string | null;
  imdbRating: number | null;
  imdbVotes: number | null;
  rtTomatometer: string | null;
  rtAudience: string | null;
  rtSource: string | null;
  tmdbId: number | null;
  wikidataId: string | null;
  wikipediaUrl: string | null;
  poster: string | null;
  backdrop: string | null;
  trailerKey: string | null;
  providers: { region: string; link: string; stream: Provider[]; rent: Provider[]; buy: Provider[] } | null;
  moods: Mood[];
  /** Where this film was listed or described: Club picks, Wikidata, TMDB, IMDb. */
  sources?: string[];
  tags: string[];
}

export interface MovieData {
  syncedAt: string;
  imdbDatasetDate: string;
  sources: { tmdb: boolean; omdb: boolean; watchRegion: string };
  movies: Movie[];
}

export interface LibraryItem {
  inWatchlist: boolean;
  addedAt: string | null;
  watchedAt: string | null;
  userRating: number | null;
  note: string;
}

export type DiaryMood = "loved" | "magic" | "cozy" | "laugh" | "emotional" | "favorite" | "meh";

export interface DiaryEntry {
  id: string;
  movieId: string;
  date: string; // yyyy-mm-dd
  rating: number; // 1-10
  review: string;
  character: string;
  moment: string;
  mood: DiaryMood;
  createdAt: string;
}

export interface SavedNight {
  id: string;
  themeId: string;
  title: string;
  movieIds: string[];
  createdAt: string;
}

export type ChallengePreset = "mixed" | "romantic" | "comedy" | "classics" | "imdb7" | "short";

export interface Challenge {
  preset: ChallengePreset;
  days: (string | null)[]; // 24 movie ids
  completed: (string | null)[]; // 24 completion dates
  startedAt: string;
  celebratedAt: string | null;
}
