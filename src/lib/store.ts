"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Challenge, ChallengePreset, DiaryEntry, LibraryItem, SavedNight } from "./types";
import { todayKey } from "./movies";

const EMPTY: LibraryItem = { inWatchlist: false, addedAt: null, watchedAt: null, userRating: null, note: "" };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

interface State {
  hydrated: boolean;
  library: Record<string, LibraryItem>;
  advent: Record<string, number[]>; // year -> opened doors
  adventDemo: boolean;
  challenge: Challenge | null;
  nights: SavedNight[];
  diary: DiaryEntry[];
  diaryPrompt: string | null; // movie id waiting for a diary entry

  item: (id: string) => LibraryItem;
  toggleWatchlist: (id: string) => boolean;
  removeFromWatchlist: (id: string) => void;
  setWatched: (id: string, watched: boolean, date?: string) => void;
  rateMovie: (id: string, rating: number | null) => void;
  setNote: (id: string, note: string) => void;
  importWatchlist: (ids: string[]) => number;

  openDoor: (year: number, day: number) => void;
  setAdventDemo: (on: boolean) => void;

  startChallenge: (preset: ChallengePreset, days: (string | null)[]) => void;
  setChallengeDay: (index: number, movieId: string | null) => void;
  toggleChallengeDay: (index: number) => void;
  markCelebrated: () => void;
  resetChallenge: () => void;

  saveNight: (n: Omit<SavedNight, "id" | "createdAt">) => void;
  deleteNight: (id: string) => void;

  addDiary: (e: Omit<DiaryEntry, "id" | "createdAt">) => void;
  updateDiary: (id: string, e: Partial<DiaryEntry>) => void;
  deleteDiary: (id: string) => void;
  askDiary: (movieId: string | null) => void;

  resetAll: () => void;
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const patch = (id: string, p: Partial<LibraryItem>) =>
        set((s) => ({ library: { ...s.library, [id]: { ...EMPTY, ...s.library[id], ...p } } }));

      return {
        hydrated: false,
        library: {},
        advent: {},
        adventDemo: false,
        challenge: null,
        nights: [],
        diary: [],
        diaryPrompt: null,

        item: (id) => get().library[id] ?? EMPTY,
        toggleWatchlist: (id) => {
          const on = !get().item(id).inWatchlist;
          patch(id, { inWatchlist: on, addedAt: on ? new Date().toISOString() : null });
          return on;
        },
        removeFromWatchlist: (id) => patch(id, { inWatchlist: false, addedAt: null }),
        setWatched: (id, watched, date) => {
          patch(id, { watchedAt: watched ? (get().item(id).watchedAt ?? date ?? todayKey()) : null });
          if (!watched) {
            // Un-watching also clears the matching challenge completion.
            const c = get().challenge;
            if (c) {
              const completed = c.completed.map((d, i) => (c.days[i] === id ? null : d));
              set({ challenge: { ...c, completed } });
            }
          }
        },
        rateMovie: (id, rating) => patch(id, { userRating: rating }),
        setNote: (id, note) => patch(id, { note }),
        importWatchlist: (ids) => {
          let n = 0;
          for (const id of ids) {
            if (!get().item(id).inWatchlist) {
              patch(id, { inWatchlist: true, addedAt: new Date().toISOString() });
              n++;
            }
          }
          return n;
        },

        openDoor: (year, day) =>
          set((s) => {
            const opened = new Set(s.advent[year] ?? []);
            opened.add(day);
            return { advent: { ...s.advent, [year]: [...opened].sort((a, b) => a - b) } };
          }),
        setAdventDemo: (on) => set({ adventDemo: on }),

        startChallenge: (preset, days) =>
          set({
            challenge: {
              preset,
              days,
              completed: Array(24).fill(null),
              startedAt: new Date().toISOString(),
              celebratedAt: null,
            },
          }),
        setChallengeDay: (index, movieId) =>
          set((s) => {
            const c = s.challenge ?? {
              preset: "mixed" as const,
              days: Array(24).fill(null),
              completed: Array(24).fill(null),
              startedAt: new Date().toISOString(),
              celebratedAt: null,
            };
            const days = [...c.days];
            const completed = [...c.completed];
            days[index] = movieId;
            completed[index] = null;
            return { challenge: { ...c, days, completed } };
          }),
        toggleChallengeDay: (index) => {
          const c = get().challenge;
          if (!c || !c.days[index]) return;
          const completed = [...c.completed];
          const done = !completed[index];
          completed[index] = done ? todayKey() : null;
          set({ challenge: { ...c, completed } });
          if (done) {
            get().setWatched(c.days[index]!, true);
          }
        },
        markCelebrated: () => set((s) => (s.challenge ? { challenge: { ...s.challenge, celebratedAt: new Date().toISOString() } } : {})),
        resetChallenge: () => set({ challenge: null }),

        saveNight: (n) => set((s) => ({ nights: [{ ...n, id: uid(), createdAt: new Date().toISOString() }, ...s.nights] })),
        deleteNight: (id) => set((s) => ({ nights: s.nights.filter((n) => n.id !== id) })),

        addDiary: (e) => {
          set((s) => ({ diary: [{ ...e, id: uid(), createdAt: new Date().toISOString() }, ...s.diary], diaryPrompt: null }));
          get().setWatched(e.movieId, true, e.date);
          if (get().item(e.movieId).userRating == null) get().rateMovie(e.movieId, e.rating);
        },
        updateDiary: (id, e) => set((s) => ({ diary: s.diary.map((d) => (d.id === id ? { ...d, ...e } : d)) })),
        deleteDiary: (id) => set((s) => ({ diary: s.diary.filter((d) => d.id !== id) })),
        askDiary: (movieId) => set({ diaryPrompt: movieId }),

        resetAll: () => set({ library: {}, advent: {}, challenge: null, nights: [], diary: [], diaryPrompt: null }),
      };
    },
    {
      name: "christmas-movie-club",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ library, advent, adventDemo, challenge, nights, diary }) => ({
        library,
        advent,
        adventDemo,
        challenge,
        nights,
        diary,
      }),
    },
  ),
);

export const useHydrated = () => useStore((s) => s.hydrated);
