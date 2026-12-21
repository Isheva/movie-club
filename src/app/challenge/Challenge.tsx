"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Pencil, Plus, RotateCcw, Search, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import Poster from "@/components/Poster";
import { ImdbBadge } from "@/components/Ratings";
import { PageHero } from "@/components/Section";
import { toast } from "@/components/Toast";
import { MOVIES, formatRuntime, getMovie, searchMovies, shuffle, sortMovies } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { ChallengePreset, Movie } from "@/lib/types";

const PRESETS: { id: ChallengePreset; label: string; emoji: string; filter: (m: Movie) => boolean }[] = [
  { id: "mixed", label: "Varied selection", emoji: "🎄", filter: () => true },
  { id: "romantic", label: "Only romance", emoji: "❤️", filter: (m) => m.moods.includes("romantic") || m.genres.includes("Romance") },
  { id: "comedy", label: "Only comedies", emoji: "😂", filter: (m) => m.genres.includes("Comedy") || m.moods.includes("funny") },
  { id: "classics", label: "Only classics", emoji: "🎞️", filter: (m) => m.moods.includes("classic") },
  { id: "imdb7", label: "IMDb 7+", emoji: "⭐", filter: (m) => (m.imdbRating ?? 0) >= 7 },
  { id: "short", label: "Under 100 min", emoji: "⏱️", filter: (m) => m.runtime != null && m.runtime < 100 },
];

function buildChallenge(preset: ChallengePreset, watched: Set<string>) {
  const p = PRESETS.find((x) => x.id === preset)!;
  let pool = MOVIES.filter(p.filter);
  // Prefer films not yet watched; if the preset is too narrow, top up with well-rated films.
  const fresh = shuffle(pool.filter((m) => !watched.has(m.id)));
  const seen = shuffle(pool.filter((m) => watched.has(m.id)));
  pool = [...fresh, ...seen];
  if (preset === "mixed") {
    // Rotate through moods so the 24 days feel varied.
    const byMood = new Map<string, Movie[]>();
    for (const m of pool) {
      const k = m.moods[0];
      byMood.set(k, [...(byMood.get(k) ?? []), m]);
    }
    const lanes = [...byMood.values()];
    const mixed: Movie[] = [];
    while (mixed.length < 24 && lanes.some((l) => l.length)) for (const l of lanes) if (l.length && mixed.length < 24) mixed.push(l.shift()!);
    pool = mixed;
  }
  const top = shuffle(MOVIES.filter((m) => (m.imdbRating ?? 0) >= 7 && !pool.includes(m)));
  const picks = [...pool, ...top].slice(0, 24);
  // Build up to Christmas Eve: the strongest film lands on day 24.
  const best = picks.reduce((a, b) => ((b.imdbRating ?? 0) > (a.imdbRating ?? 0) ? b : a));
  return [...picks.filter((m) => m !== best), best].map((m) => m.id);
}

function Celebration({ onClose }: { onClose: () => void }) {
  const pieces = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({ i, x: Math.random() * 100, d: 2.5 + Math.random() * 2.5, delay: Math.random() * 0.8, r: Math.random() * 360 })),
    [],
  );
  return (
    <motion.div className="fixed inset-0 z-[90] grid place-items-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-ink/85 backdrop-blur" onClick={onClose} />
      {pieces.map((p) => (
        <motion.span
          key={p.i}
          className="pointer-events-none absolute top-0 text-xl"
          style={{ left: `${p.x}%` }}
          initial={{ y: -40, rotate: 0, opacity: 1 }}
          animate={{ y: "105vh", rotate: p.r + 360, opacity: [1, 1, 0.6] }}
          transition={{ duration: p.d, delay: p.delay, ease: "easeIn" }}
        >
          {["❄", "✦", "🎁", "⭐", "🎄"][p.i % 5]}
        </motion.span>
      ))}
      <motion.div
        initial={{ scale: 0.6, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 12 }}
        className="panel relative max-w-md p-8 text-center !border-gold-400/50 shadow-glow"
      >
        <Trophy size={56} className="mx-auto text-gold-300" />
        <h2 className="mt-4 font-display text-4xl text-cream-50">24 / 24!</h2>
        <p className="mt-2 font-display text-xl italic text-gold-300">You completed the 24 Days of Christmas Movies</p>
        <p className="mt-3 text-sm text-cream-300/80">Merry Christmas, movie elf. That&apos;s a whole season of stories — your diary and stats have every one of them.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/experience/" className="btn-gold" onClick={onClose}>
            See my stats
          </Link>
          <button onClick={onClose} className="btn-ghost">
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Picker({ open, day, onPick, onClose }: { open: boolean; day: number; onPick: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => sortMovies(searchMovies(q), "popularity").slice(0, 40), [q]);
  return (
    <Modal open={open} onClose={onClose} title={`Choose a film for day ${day}`}>
      <div className="relative mb-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-11" placeholder="Search title, actor, director" autoFocus />
      </div>
      <div className="space-y-1">
        {results.map((m) => (
          <button key={m.id} onClick={() => onPick(m.id)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-cream-50/5">
            <Poster movie={m} compact className="w-10 shrink-0 rounded-md" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-cream-50">{m.title}</div>
              <div className="text-xs text-cream-300/70">
                {m.year} · {formatRuntime(m.runtime)}
              </div>
            </div>
            <ImdbBadge movie={m} />
          </button>
        ))}
      </div>
    </Modal>
  );
}

export default function Challenge() {
  const hydrated = useStore((s) => s.hydrated);
  const challenge = useStore((s) => s.challenge);
  const library = useStore((s) => s.library);
  const start = useStore((s) => s.startChallenge);
  const setDay = useStore((s) => s.setChallengeDay);
  const toggleDay = useStore((s) => s.toggleChallengeDay);
  const markCelebrated = useStore((s) => s.markCelebrated);
  const reset = useStore((s) => s.resetChallenge);
  const askDiary = useStore((s) => s.askDiary);
  const [preset, setPreset] = useState<ChallengePreset>("mixed");
  const [picking, setPicking] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [today, setToday] = useState<number | null>(null);

  useEffect(() => {
    const d = new Date();
    setToday(d.getMonth() === 11 && d.getDate() <= 24 ? d.getDate() : null);
  }, []);

  const done = challenge ? challenge.completed.filter((c, i) => c && challenge.days[i]).length : 0;
  useEffect(() => {
    if (challenge && done === 24 && !challenge.celebratedAt) {
      setCelebrate(true);
      markCelebrated();
    }
  }, [done, challenge, markCelebrated]);

  if (!hydrated) {
    return (
      <div className="container-x py-16">
        <div className="skeleton h-[70vh] rounded-3xl" />
      </div>
    );
  }

  const create = () => {
    if (challenge && challenge.completed.some(Boolean) && !window.confirm("Start over? Your current progress on this board will be replaced.")) return;
    const watched = new Set(Object.keys(library).filter((id) => library[id].watchedAt));
    start(preset, buildChallenge(preset, watched));
    toast("Your 24-day challenge is ready!", "🎄");
  };

  const toggle = (i: number) => {
    const id = challenge!.days[i]!;
    const wasDone = !!challenge!.completed[i];
    toggleDay(i);
    if (!wasDone) {
      toast(`Day ${i + 1} complete!`, "✓");
      if (!useStore.getState().diary.some((d) => d.movieId === id)) askDiary(id);
    }
  };

  const days = challenge?.days ?? Array(24).fill(null);

  return (
    <>
      <PageHero
        eyebrow="One film a day · 1–24"
        title={
          <>
            24 Days of <span className="gold-text">Christmas Movies</span>
          </>
        }
      >
        Set yourself the classic challenge: one Christmas film every day until Christmas Eve. Pick your own films or let us build the board —
        it works any time of year as your personal 24-day challenge.
      </PageHero>

      <div className="container-x">
        <div className="panel grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="font-display text-[40px] leading-none text-cream-50">
                  <span className="gold-text">{done}</span>/24
                </div>
                <div className="mt-1 text-sm text-cream-300/80">Movies Watched · {24 - done} to go</div>
              </div>
              {challenge && (
                <div className="text-right text-xs text-cream-300/60">
                  Started {new Date(challenge.startedAt).toLocaleDateString()} · {PRESETS.find((p) => p.id === challenge.preset)?.label}
                </div>
              )}
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-ink/60 ring-1 ring-cream-100/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-berry-500 via-gold-500 to-gold-300"
                initial={false}
                animate={{ width: `${(done / 24) * 100}%` }}
                transition={{ type: "spring", stiffness: 60, damping: 16 }}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {challenge && (
              <button onClick={() => window.confirm("Clear the whole board?") && reset()} className="btn-ghost">
                <RotateCcw size={16} /> Reset
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="eyebrow mb-3">Personalise your challenge</div>
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((p) => (
              <button key={p.id} onClick={() => setPreset(p.id)} className={`chip ${preset === p.id ? "chip-on" : ""}`} aria-pressed={preset === p.id}>
                {p.emoji} {p.label}
              </button>
            ))}
            <button onClick={create} className="btn-gold ml-auto">
              <Sparkles size={17} /> {challenge ? "Rebuild My Challenge" : "Create My Challenge"}
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {days.map((id: string | null, i: number) => {
            const m = id ? getMovie(id) : null;
            const isDone = !!challenge?.completed[i] && !!m;
            const isToday = today === i + 1;
            return (
              <motion.div
                key={i}
                layout
                className={`relative overflow-hidden rounded-3xl border p-3 transition ${
                  isDone
                    ? "border-gold-400/60 bg-gradient-to-b from-pine-700/70 to-pine-900"
                    : isToday
                      ? "border-gold-400 bg-berry-800/50 shadow-glow"
                      : "border-cream-100/10 bg-pine-900/60"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-2xl text-cream-50">{i + 1}</span>
                  <span className="text-[10px] uppercase tracking-widest text-cream-300/60">{isToday ? "Today" : "Dec"}</span>
                </div>
                {m ? (
                  <>
                    <Link href={`/movie/${m.id}/`} className="relative block">
                      <Poster movie={m} compact className={`rounded-xl transition ${isDone ? "opacity-60" : ""}`} />
                      <AnimatePresence>
                        {isDone && (
                          <motion.span
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            className="absolute inset-0 grid place-items-center"
                          >
                            <span className="grid h-14 w-14 place-items-center rounded-full bg-gold-400 text-ink shadow-glow">
                              <Check size={30} strokeWidth={3} />
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Link>
                    <div className="mt-2 line-clamp-1 text-sm text-cream-50">{m.title}</div>
                    <div className="mt-2 flex gap-1.5">
                      <button
                        onClick={() => toggle(i)}
                        className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${isDone ? "bg-gold-400 text-ink" : "bg-cream-50/10 text-cream-100 hover:bg-cream-50/20"}`}
                        aria-pressed={isDone}
                      >
                        {isDone ? "Completed" : "Mark done"}
                      </button>
                      <button onClick={() => setPicking(i)} className="grid h-8 w-8 place-items-center rounded-full bg-cream-50/10 hover:bg-cream-50/20" aria-label={`Change film for day ${i + 1}`}>
                        <Pencil size={13} />
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => setPicking(i)}
                    className="grid aspect-[2/3] w-full place-items-center rounded-xl border border-dashed border-cream-100/20 text-cream-300/60 transition hover:border-gold-400/60 hover:text-gold-300"
                  >
                    <span className="flex flex-col items-center gap-1 text-xs">
                      <Plus size={22} /> Choose film
                    </span>
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <Picker
        open={picking !== null}
        day={(picking ?? 0) + 1}
        onClose={() => setPicking(null)}
        onPick={(id) => {
          setDay(picking!, id);
          setPicking(null);
        }}
      />
      <AnimatePresence>{celebrate && <Celebration onClose={() => setCelebrate(false)} />}</AnimatePresence>
    </>
  );
}
