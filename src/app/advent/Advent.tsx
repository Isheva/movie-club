"use client";

import { motion, useAnimationControls } from "framer-motion";
import { BookHeart, Dices, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star, StringLights } from "@/components/Decor";
import Modal from "@/components/Modal";
import { WatchedButton, WatchlistButton } from "@/components/MovieActions";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { PageHero } from "@/components/Section";
import { toast } from "@/components/Toast";
import { adventState } from "@/lib/advent";
import { adventMovies, formatRuntime, pick } from "@/lib/movies";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";

const DOOR_COLORS = ["from-berry-600 to-berry-800", "from-pine-600 to-pine-800", "from-[#2a3a52] to-[#151d2b]", "from-gold-500 to-gold-600"];
const MOTIFS = ["❄", "🎄", "⭐", "🔔", "🕯️", "🦌", "🎁", "☃️", "🧦", "🍪", "🌟", "🎅"];

function Countdown({ to, label }: { to: Date; label: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, to.getTime() - now);
  const parts = [
    ["days", Math.floor(diff / 86_400_000)],
    ["hours", Math.floor(diff / 3_600_000) % 24],
    ["min", Math.floor(diff / 60_000) % 60],
    ["sec", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div>
      <div className="eyebrow mb-3">{label}</div>
      <div className="flex gap-2 sm:gap-3">
        {parts.map(([k, v]) => (
          <div key={k} className="panel w-[72px] !rounded-2xl py-3 text-center sm:w-24">
            <div className="font-display text-3xl tabular-nums text-cream-50 sm:text-4xl">{String(v).padStart(2, "0")}</div>
            <div className="text-[10px] uppercase tracking-widest text-cream-300/60">{k}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Door({
  day,
  movie,
  open,
  locked,
  today,
  onOpen,
}: {
  day: number;
  movie: Movie;
  open: boolean;
  locked: boolean;
  today: boolean;
  onOpen: () => void;
}) {
  const controls = useAnimationControls();
  const color = DOOR_COLORS[(day * 7) % DOOR_COLORS.length];
  const tall = [3, 8, 14, 19, 24].includes(day);
  const click = () => {
    if (locked) {
      controls.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.4 } });
      toast(`Door ${day} opens on ${day} December`, "🔒");
      return;
    }
    onOpen();
  };
  return (
    <motion.button
      id={`door-${day}`}
      animate={controls}
      onClick={click}
      className={`door-scene group relative scroll-mt-40 overflow-hidden rounded-2xl text-left ${tall ? "row-span-2" : ""} ${today ? "ring-2 ring-gold-400 ring-offset-2 ring-offset-berry-700" : ""}`}
      aria-label={`Door ${day}${locked ? ", locked" : open ? `, ${movie.title}` : ", ready to open"}`}
    >
      {/* What's behind the door */}
      <div className="absolute inset-0 bg-ink">
        <Poster movie={movie} compact className="!aspect-auto h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
        <div className="absolute inset-x-2 bottom-2 line-clamp-2 font-display text-[13px] leading-tight text-cream-50 sm:text-sm">{movie.title}</div>
      </div>
      {/* The door leaf */}
      <motion.div
        initial={false}
        animate={{ rotateY: open ? -112 : 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 14 }}
        className={`door-leaf absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br ${color} ${locked ? "saturate-[.35] brightness-75" : ""}`}
        style={{ boxShadow: "inset 0 0 0 1px rgba(240,215,156,.35), inset 0 0 0 6px rgba(0,0,0,.12), inset 0 0 0 7px rgba(240,215,156,.18)" }}
      >
        <span className="pointer-events-none absolute inset-0 opacity-[0.08] [background:repeating-linear-gradient(45deg,#fff_0_2px,transparent_2px_12px)]" />
        <span className="absolute left-3 top-2 text-xl opacity-70 sm:text-2xl" aria-hidden>
          {MOTIFS[(day - 1) % MOTIFS.length]}
        </span>
        <span className="pointer-events-none absolute inset-y-0 left-[44%] w-[12%] bg-gradient-to-b from-gold-200/90 via-gold-400/80 to-gold-600/80 shadow-[0_0_6px_rgba(0,0,0,.35)]" />
        <span className="pointer-events-none absolute inset-x-0 top-[45.5%] h-[9%] bg-gradient-to-r from-gold-200/90 via-gold-400/80 to-gold-600/80 shadow-[0_0_6px_rgba(0,0,0,.35)]" />
        <span className="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-b from-[#fff1c9] via-gold-400 to-gold-600 font-display text-3xl font-semibold text-berry-900 shadow-[0_6px_16px_rgba(0,0,0,.45),inset_0_2px_0_rgba(255,255,255,.6)] ring-2 ring-gold-200/70 sm:h-20 sm:w-20 sm:text-4xl">
          {day}
        </span>

        {locked && <Lock size={14} className="absolute bottom-3 text-cream-50/60" />}
        {today && !open && (
          <span className="absolute bottom-2.5 rounded-full bg-gold-400 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-ink">Today</span>
        )}
        {!locked && !open && <Star className="absolute right-3 top-3 h-3 w-3 animate-twinkle text-gold-300" />}
      </motion.div>
    </motion.button>
  );
}

export default function Advent() {
  const hydrated = useStore((s) => s.hydrated);
  const demo = useStore((s) => s.adventDemo);
  const setDemo = useStore((s) => s.setAdventDemo);
  const advent = useStore((s) => s.advent);
  const openDoor = useStore((s) => s.openDoor);
  const askDiary = useStore((s) => s.askDiary);
  const watched = useStore((s) => s.library);
  const [now, setNow] = useState<Date | null>(null);
  const [shown, setShown] = useState<{ day: number; movie: Movie; random?: boolean } | null>(null);
  useEffect(() => setNow(new Date()), []);

  if (!now || !hydrated) {
    return (
      <div className="container-x py-16">
        <div className="skeleton h-[70vh] rounded-3xl" />
      </div>
    );
  }

  const st = adventState(now, demo);
  const movies = adventMovies(st.year);
  const opened = advent[st.year] ?? [];
  const watchedCount = movies.filter((m) => watched[m.id]?.watchedAt).length;
  const unlocked = movies.slice(0, st.unlockedUntil);

  const open = (day: number) => {
    if (!opened.includes(day)) openDoor(st.year, day);
    setTimeout(() => setShown({ day, movie: movies[day - 1] }), opened.includes(day) ? 0 : 650);
  };
  const random = () => {
    const m = pick(unlocked);
    setShown({ day: movies.indexOf(m) + 1, movie: m, random: true });
  };

  return (
    <>
      <PageHero
        eyebrow={st.mode === "demo" ? "Demo mode · all doors unlocked" : `December ${st.year}`}
        title={
          <>
            The Christmas <span className="gold-text">Advent</span> Calendar
          </>
        }
      >
        Behind every door hides a Christmas film picked for that day. Open today&apos;s door, revisit the ones you missed — future doors stay
        locked until their date.
      </PageHero>

      <div className="container-x">
        <div className="panel mb-8 flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          {st.mode === "before" ? (
            <Countdown to={new Date(st.year, 11, 1)} label="Christmas Countdown · first door opens 1 December" />
          ) : st.mode === "demo" ? (
            <Countdown to={new Date(st.year, 11, 1)} label="Real calendar starts in" />
          ) : st.mode === "after" ? (
            <div className="font-display text-2xl text-cream-50">Merry Christmas! 🎄 All 24 doors are open.</div>
          ) : (
            <Countdown to={new Date(st.year, 11, 24, 18)} label="Countdown to Christmas Eve" />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <div className="mr-2 text-sm text-cream-300/80">
              <div>
                <strong className="text-cream-50">{opened.length}</strong>/24 doors opened
              </div>
              <div>
                <strong className="text-cream-50">{watchedCount}</strong> calendar films watched
              </div>
            </div>
            {unlocked.length > 0 && (
              <button onClick={random} className="btn-ghost">
                <Dices size={18} /> Random from calendar
              </button>
            )}
            {(st.mode === "before" || st.mode === "demo") && (
              <button onClick={() => setDemo(!demo)} className={demo ? "btn-ghost" : "btn-gold"}>
                {demo ? "Exit demo" : "Try demo mode"}
              </button>
            )}
          </div>
        </div>

        <StringLights className="mb-4 h-8" count={20} />
        <div className="grid auto-rows-[150px] grid-cols-3 gap-2.5 sm:auto-rows-[190px] sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
          {movies.map((m, i) => {
            const day = i + 1;
            return (
              <Door
                key={day}
                day={day}
                movie={m}
                open={opened.includes(day)}
                locked={day > st.unlockedUntil}
                today={st.mode === "live" && day === st.today}
                onOpen={() => open(day)}
              />
            );
          })}
        </div>
      </div>

      <Modal open={!!shown} onClose={() => setShown(null)} title={shown?.random ? "Your random calendar pick" : `Door ${shown?.day} · ${shown?.day} December`} wide>
        {shown && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="grid gap-6 sm:grid-cols-[220px_1fr]">
            <div className="relative mx-auto w-48 sm:w-full">
              <div className="absolute -inset-4 rounded-[28px] bg-gold-400/20 blur-2xl" />
              <Poster movie={shown.movie} className="relative rounded-2xl ring-1 ring-gold-400/40" />
            </div>
            <div>
              <div className="eyebrow mb-1">🎁 Today&apos;s surprise</div>
              <h3 className="font-display text-3xl leading-tight text-cream-50">{shown.movie.title}</h3>
              <div className="mt-1 text-sm text-cream-300/80">
                {shown.movie.year} · {formatRuntime(shown.movie.runtime)} · {shown.movie.genres.join(", ") || "N/A"}
              </div>
              <div className="mt-3 flex gap-4">
                <ImdbBadge movie={shown.movie} showVotes />
                <RtBadge movie={shown.movie} />
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-cream-200/85">{shown.movie.overview ?? "No description available."}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <WatchlistButton movie={shown.movie} variant="full" />
                <WatchedButton movie={shown.movie} />
                <button onClick={() => askDiary(shown.movie.id)} className="btn-ghost">
                  <BookHeart size={18} /> Diary
                </button>
                <Link href={`/movie/${shown.movie.id}/`} className="btn-ghost">
                  More info
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </Modal>
    </>
  );
}
