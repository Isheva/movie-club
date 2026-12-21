"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookHeart, Popcorn, Share2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { WatchedButton, shareLink } from "@/components/MovieActions";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { Empty, PageHero } from "@/components/Section";
import { toast } from "@/components/Toast";
import { StarRating } from "@/app/movie/[id]/DetailClient";
import { formatRuntime, moviesByIds } from "@/lib/movies";
import { useStore } from "@/lib/store";

type View = "all" | "todo" | "watched";

function SharedImport({ ids }: { ids: string[] }) {
  const importWatchlist = useStore((s) => s.importWatchlist);
  const router = useRouter();
  const movies = moviesByIds(ids);
  if (!movies.length) return null;
  return (
    <div className="panel mb-8 p-5 !border-gold-400/40">
      <div className="eyebrow mb-1">Shared with you</div>
      <div className="font-display text-2xl text-cream-50">Someone shared a Christmas Watchlist 🎁</div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
        {movies.map((m) => (
          <Link key={m.id} href={`/movie/${m.id}/`} className="w-20 shrink-0">
            <Poster movie={m} compact className="rounded-lg" />
          </Link>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          className="btn-gold"
          onClick={() => {
            const n = importWatchlist(movies.map((m) => m.id));
            toast(n ? `Added ${n} movies to your Watchlist` : "You already have all of them", "🎁");
            router.replace("/watchlist/");
          }}
        >
          Add all {movies.length} to my Watchlist
        </button>
        <button className="btn-ghost" onClick={() => router.replace("/watchlist/")}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

export default function Watchlist() {
  const sp = useSearchParams();
  const hydrated = useStore((s) => s.hydrated);
  const library = useStore((s) => s.library);
  const remove = useStore((s) => s.removeFromWatchlist);
  const rate = useStore((s) => s.rateMovie);
  const setNote = useStore((s) => s.setNote);
  const askDiary = useStore((s) => s.askDiary);
  const [view, setView] = useState<View>("all");
  const shared = sp.get("shared")?.split(",").filter(Boolean) ?? [];

  if (!hydrated) {
    return (
      <div className="container-x py-16">
        <div className="skeleton h-96 rounded-3xl" />
      </div>
    );
  }

  const ids = Object.entries(library)
    .filter(([, i]) => i.inWatchlist)
    .sort((a, b) => (b[1].addedAt ?? "").localeCompare(a[1].addedAt ?? ""))
    .map(([id]) => id);
  const all = moviesByIds(ids);
  const watched = all.filter((m) => library[m.id].watchedAt);
  const shown = view === "all" ? all : view === "watched" ? watched : all.filter((m) => !library[m.id].watchedAt);
  const pct = all.length ? Math.round((watched.length / all.length) * 100) : 0;
  const left = all.filter((m) => !library[m.id].watchedAt).reduce((s, m) => s + (m.runtime ?? 0), 0);

  return (
    <>
      <PageHero eyebrow="Saved for December" art="stocking" title={<>My <span className="gold-text">Watchlist</span></>}>
        Everything you want to watch this season — rate it, leave yourself notes and tick it off as you go.
      </PageHero>
      <div className="container-x">
        {shared.length > 0 && <SharedImport ids={shared} />}

        {all.length === 0 ? (
          <Empty icon="🎁" title="Your Watchlist is empty" art="stocking">
            Tap the bookmark on any movie to save it here.{" "}
            <Link href="/movies/" className="text-gold-300 underline">
              Browse the catalog
            </Link>
          </Empty>
        ) : (
          <>
            <div className="panel mb-6 grid gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
              <div className="relative mx-auto h-24 w-24">
                <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="3" />
                  <motion.circle
                    cx="18"
                    cy="18"
                    r="15.9"
                    fill="none"
                    stroke="#e2c07a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="100"
                    initial={false}
                    animate={{ strokeDashoffset: 100 - pct }}
                  />
                </svg>
                <div className="absolute inset-0 grid place-items-center font-display text-2xl text-cream-50">{pct}%</div>
              </div>
              <div>
                <div className="font-display text-2xl text-cream-50">
                  {watched.length} of {all.length} watched
                </div>
                <div className="text-sm text-cream-300/80">{left ? `${formatRuntime(left)} of Christmas movies still to go` : "You watched everything — time to add more!"}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/movie-night/" className="btn-ghost">
                  <Popcorn size={17} /> Movie Night
                </Link>
                <button
                  className="btn-ghost"
                  onClick={() => shareLink("My Christmas Watchlist", `🎄 My Christmas Watchlist (${all.length} films)`, `/watchlist/?shared=${all.map((m) => m.id).join(",")}`)}
                >
                  <Share2 size={17} /> Share list
                </button>
              </div>
            </div>

            <div className="mb-5 flex gap-2" role="tablist">
              {(
                [
                  ["all", `All (${all.length})`],
                  ["todo", `To watch (${all.length - watched.length})`],
                  ["watched", `Watched (${watched.length})`],
                ] as [View, string][]
              ).map(([v, l]) => (
                <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`chip ${view === v ? "chip-on" : ""}`}>
                  {l}
                </button>
              ))}
            </div>

            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {shown.map((m) => {
                  const it = library[m.id];
                  return (
                    <motion.li
                      key={m.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -40, height: 0, marginTop: 0 }}
                      className="panel grid grid-cols-[84px_1fr] gap-4 p-3 sm:grid-cols-[110px_1fr_auto] sm:p-4"
                    >
                      <Link href={`/movie/${m.id}/`}>
                        <Poster movie={m} compact className={`rounded-xl ${it.watchedAt ? "opacity-70" : ""}`} />
                      </Link>
                      <div className="min-w-0">
                        <Link href={`/movie/${m.id}/`} className="font-display text-xl leading-tight text-cream-50 hover:text-gold-300">
                          {m.title}
                        </Link>
                        <div className="text-[13px] text-cream-300/70">
                          {m.year} · {formatRuntime(m.runtime)} · {m.genres.slice(0, 2).join(", ")}
                        </div>
                        <div className="mt-1.5 flex gap-4">
                          <ImdbBadge movie={m} />
                          <RtBadge movie={m} />
                        </div>
                        <div className="mt-2.5">
                          <StarRating value={it.userRating} onChange={(v) => rate(m.id, v)} size={16} />
                        </div>
                        <input
                          defaultValue={it.note}
                          onBlur={(e) => setNote(m.id, e.target.value)}
                          placeholder="Add a note…"
                          className="mt-2 w-full border-b border-transparent bg-transparent py-1 text-[16px] text-cream-200 placeholder:text-cream-300/40 focus:border-gold-400/40 focus:outline-none sm:text-sm"
                          aria-label={`Note for ${m.title}`}
                        />
                      </div>
                      <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:flex-col sm:items-stretch">
                        <WatchedButton movie={m} label="Mark watched" />
                        <button onClick={() => askDiary(m.id)} className="btn-ghost">
                          <BookHeart size={16} /> Diary
                        </button>
                        <button
                          onClick={() => {
                            remove(m.id);
                            toast("Removed from Watchlist", "↩︎");
                          }}
                          className="btn-ghost"
                          aria-label={`Remove ${m.title}`}
                        >
                          <Trash2 size={16} /> Remove
                        </button>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </>
        )}
      </div>
    </>
  );
}
