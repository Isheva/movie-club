"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Dices, Heart, Moon, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { WatchedButton, WatchlistButton } from "@/components/MovieActions";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { PageHero } from "@/components/Section";
import { toast } from "@/components/Toast";
import { MOODS, MOVIES, formatRuntime, moodLabel, pick, shuffle } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { Mood, Movie } from "@/lib/types";

type Mode = "random" | "mood" | "rating" | "tonight";
const MODES: { id: Mode; label: string; icon: typeof Dices; text: string }[] = [
  { id: "random", label: "Surprise Me", icon: Dices, text: "Any film from the whole catalog" },
  { id: "mood", label: "By Mood", icon: Heart, text: "Pick a feeling, we pick the film" },
  { id: "rating", label: "By Rating", icon: Star, text: "Only films above an IMDb score" },
  { id: "tonight", label: "For Tonight", icon: Moon, text: "Fits the clock and skips what you've seen" },
];

function tonightPool(watched: Set<string>) {
  const now = new Date();
  const h = now.getHours();
  const weekend = [5, 6].includes(now.getDay());
  // Late on a school night → keep it short; weekend evening → anything goes.
  const maxRuntime = h >= 22 ? 95 : weekend ? 999 : 120;
  const reason =
    h >= 22 ? "It's late, so we kept it under 95 minutes" : weekend ? "It's the weekend — even long films are fair game" : "A weeknight pick under 2 hours";
  const pool = MOVIES.filter((m) => !watched.has(m.id) && (m.imdbRating ?? 0) >= 6.5 && (m.runtime ?? 999) <= maxRuntime);
  return { pool, reason };
}

const sparkles = Array.from({ length: 16 }, (_, i) => i);

export default function Surprise() {
  const [mode, setMode] = useState<Mode>("random");
  const [mood, setMood] = useState<Mood>("cozy");
  const [minRating, setMinRating] = useState(7);
  const [spinning, setSpinning] = useState(false);
  const [reel, setReel] = useState<Movie[]>([]);
  const [result, setResult] = useState<{ movie: Movie; reason: string } | null>(null);
  const library = useStore((s) => s.library);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const spin = () => {
    const watched = new Set(Object.entries(library).filter(([, i]) => i.watchedAt).map(([id]) => id));
    let pool: Movie[] = MOVIES;
    let reason = "Pure Christmas luck";
    if (mode === "mood") {
      pool = MOVIES.filter((m) => m.moods.includes(mood));
      reason = `Because you're in a ${moodLabel(mood)} mood`;
    } else if (mode === "rating") {
      pool = MOVIES.filter((m) => (m.imdbRating ?? 0) >= minRating);
      reason = `Rated ${minRating}+ on IMDb`;
    } else if (mode === "tonight") {
      ({ pool, reason } = tonightPool(watched));
    }
    if (!pool.length) {
      setResult(null);
      toast("Nothing left that fits — you've watched them all! Try another style.", "🎄");
      return;
    }
    const winner = pick(pool);
    setResult(null);
    setSpinning(true);
    const frames = [...shuffle(MOVIES).slice(0, 14), winner];
    setReel(frames);
    let i = 0;
    const step = () => {
      i++;
      if (i < frames.length) {
        setReel(frames.slice(i));
        timer.current = setTimeout(step, 60 + i * i * 2.2);
      } else {
        setSpinning(false);
        setResult({ movie: winner, reason });
      }
    };
    timer.current = setTimeout(step, 80);
  };

  return (
    <>
      <PageHero
        art="gingerbread"
        eyebrow="Can't decide?"
        title={
          <>
            Surprise <span className="gold-text">Me!</span>
          </>
        }
      >
        Let the club choose tonight&apos;s Christmas film. Pick a style, shake the snow globe and see what falls out.
      </PageHero>

      <div className="container-x grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`panel !rounded-2xl p-4 text-left transition ${mode === m.id ? "!border-gold-400/70 shadow-glow" : "hover:border-cream-100/25"}`}
                aria-pressed={mode === m.id}
              >
                <m.icon size={20} className={mode === m.id ? "text-gold-300" : "text-cream-300"} />
                <div className="mt-3 font-semibold text-cream-50">{m.label}</div>
                <div className="mt-0.5 text-xs text-cream-300/70">{m.text}</div>
              </button>
            ))}
          </div>

          {mode === "mood" && (
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button key={m.id} onClick={() => setMood(m.id)} className={`chip ${mood === m.id ? "chip-on" : ""}`}>
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          )}
          {mode === "rating" && (
            <div className="flex flex-wrap gap-2">
              {[6, 7, 7.5, 8].map((r) => (
                <button key={r} onClick={() => setMinRating(r)} className={`chip ${minRating === r ? "chip-on" : ""}`}>
                  IMDb {r}+
                </button>
              ))}
            </div>
          )}

          <button onClick={spin} disabled={spinning} className="btn-gold h-14 w-full text-base">
            <Sparkles size={20} /> {spinning ? "Shaking the snow globe…" : result ? "Surprise me again" : "Surprise me!"}
          </button>
        </div>

        <div className="panel relative flex min-h-[460px] items-center justify-center overflow-hidden p-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(226,192,122,.16),transparent_60%)]" />
          <AnimatePresence mode="wait">
            {spinning && reel[0] && (
              <motion.div key="reel" className="relative w-44 sm:w-52" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div key={reel[0].id} initial={{ y: -30, opacity: 0.2, rotate: -3 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ duration: 0.08 }}>
                  <Poster movie={reel[0]} compact className="rounded-2xl blur-[1px]" />
                </motion.div>
              </motion.div>
            )}
            {!spinning && result && (
              <motion.div
                key={result.movie.id}
                initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 14 }}
                className="relative grid w-full max-w-3xl items-center gap-6 sm:grid-cols-[220px_1fr]"
              >
                {sparkles.map((i) => (
                  <motion.span
                    key={i}
                    className="pointer-events-none absolute left-[110px] top-1/2 text-gold-300"
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                    animate={{ x: Math.cos((i / 16) * Math.PI * 2) * 220, y: Math.sin((i / 16) * Math.PI * 2) * 160, opacity: 0, scale: 1.2 }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                  >
                    {i % 2 ? "✦" : "❄"}
                  </motion.span>
                ))}
                <Poster movie={result.movie} className="mx-auto w-44 rounded-2xl shadow-glow ring-1 ring-gold-400/50 sm:w-full" />
                <div>
                  <div className="eyebrow mb-1">{result.reason}</div>
                  <h2 className="font-display text-[34px] leading-tight text-cream-50">{result.movie.title}</h2>
                  <div className="mt-1 text-sm text-cream-300/80">
                    {result.movie.year} · {formatRuntime(result.movie.runtime)} · {result.movie.genres.slice(0, 3).join(", ")}
                  </div>
                  <div className="mt-3 flex gap-4">
                    <ImdbBadge movie={result.movie} showVotes />
                    <RtBadge movie={result.movie} />
                  </div>
                  <p className="mt-3 line-clamp-5 text-[15px] leading-relaxed text-cream-200/85">{result.movie.overview}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <WatchlistButton movie={result.movie} variant="full" />
                    <WatchedButton movie={result.movie} />
                    <Link href={`/movie/${result.movie.id}/`} className="btn-ghost">
                      More info
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
            {!spinning && !result && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                <motion.div
                  animate={{ rotate: [0, -6, 6, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 3, repeatDelay: 1.2 }}
                  className="mx-auto mb-6 grid h-40 w-40 place-items-center rounded-full border border-cream-100/20 bg-gradient-to-b from-cream-50/10 to-cream-50/[0.02] text-6xl shadow-glow"
                >
                  🎄
                </motion.div>
                <div className="font-display text-2xl text-cream-50">Your Christmas film is one shake away</div>
                <p className="mt-2 text-sm text-cream-300/70">Choose a style on the left and press Surprise me!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
