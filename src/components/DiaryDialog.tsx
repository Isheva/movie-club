"use client";

import { useEffect, useState } from "react";
import { getMovie, todayKey } from "@/lib/movies";
import { DIARY_MOODS } from "@/lib/stats";
import { useStore } from "@/lib/store";
import type { DiaryEntry, DiaryMood } from "@/lib/types";
import Modal from "./Modal";
import Poster from "./Poster";
import { toast } from "./Toast";

type Draft = Omit<DiaryEntry, "id" | "createdAt">;

export function DiaryForm({ initial, onDone }: { initial: Draft & { id?: string }; onDone: () => void }) {
  const [d, setD] = useState(initial);
  const addDiary = useStore((s) => s.addDiary);
  const updateDiary = useStore((s) => s.updateDiary);
  const movie = getMovie(d.movieId);
  if (!movie) return null;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const { id, ...rest } = d;
    if (id) {
      updateDiary(id, rest);
      toast("Diary entry updated", "📖");
    } else {
      addDiary(rest);
      toast(`“${movie.title}” added to your Diary`, "📖");
    }
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex gap-4">
        <Poster movie={movie} compact className="w-20 shrink-0 rounded-xl" />
        <div>
          <div className="font-display text-xl text-cream-50">{movie.title}</div>
          <div className="text-sm text-cream-300/70">{movie.year}</div>
          <label className="mt-3 block text-xs uppercase tracking-wider text-cream-300/70">
            Watched on
            <input
              type="date"
              required
              value={d.date}
              max={todayKey()}
              onChange={(e) => set("date", e.target.value)}
              className="input mt-1 !py-2"
            />
          </label>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs uppercase tracking-wider text-cream-300/70">
          Your rating: <span className="font-semibold text-gold-300">{d.rating}/10</span>
        </legend>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => set("rating", n)}
              aria-label={`${n} out of 10`}
              className={`h-10 rounded-lg text-sm font-semibold transition ${n <= d.rating ? "bg-gold-400 text-ink" : "bg-cream-50/5 text-cream-300 hover:bg-cream-50/10"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs uppercase tracking-wider text-cream-300/70">How did it leave you?</legend>
        <div className="flex flex-wrap gap-2">
          {DIARY_MOODS.map((m) => (
            <button type="button" key={m.id} onClick={() => set("mood", m.id as DiaryMood)} className={`chip ${d.mood === m.id ? "chip-on" : ""}`}>
              <span>{m.emoji}</span> {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block text-xs uppercase tracking-wider text-cream-300/70">
        Your review
        <textarea
          value={d.review}
          onChange={(e) => set("review", e.target.value)}
          rows={3}
          maxLength={600}
          placeholder="A few words for future you…"
          className="input mt-1 resize-none normal-case tracking-normal"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs uppercase tracking-wider text-cream-300/70">
          Favourite character
          <input value={d.character} onChange={(e) => set("character", e.target.value)} maxLength={80} className="input mt-1 normal-case tracking-normal" />
        </label>
        <label className="block text-xs uppercase tracking-wider text-cream-300/70">
          Favourite moment
          <input value={d.moment} onChange={(e) => set("moment", e.target.value)} maxLength={140} className="input mt-1 normal-case tracking-normal" />
        </label>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onDone} className="btn-ghost">
          {initial.id ? "Cancel" : "Not now"}
        </button>
        <button type="submit" className="btn-gold">
          {initial.id ? "Save changes" : "Save to Diary"}
        </button>
      </div>
    </form>
  );
}

export const emptyDraft = (movieId: string): Draft => ({
  movieId,
  date: todayKey(),
  rating: 8,
  review: "",
  character: "",
  moment: "",
  mood: "magic",
});

/** Global prompt shown after something is marked as watched anywhere in the app. */
export default function DiaryPrompt() {
  const movieId = useStore((s) => s.diaryPrompt);
  const askDiary = useStore((s) => s.askDiary);
  const watchedAt = useStore((s) => (movieId ? s.library[movieId]?.watchedAt : null));
  const [key, setKey] = useState(0);
  useEffect(() => setKey((k) => k + 1), [movieId]);
  return (
    <Modal open={!!movieId} onClose={() => askDiary(null)} title="Add to your Christmas Diary?">
      {movieId && (
        <DiaryForm key={key} initial={{ ...emptyDraft(movieId), date: watchedAt?.slice(0, 10) ?? todayKey() }} onDone={() => askDiary(null)} />
      )}
    </Modal>
  );
}
