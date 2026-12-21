"use client";

import { BookHeart, CalendarHeart, Gift, ListChecks, Popcorn } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MovieRail } from "@/components/MovieCard";
import Poster from "@/components/Poster";
import { PageHero, SectionHead } from "@/components/Section";
import StatsGrid from "@/components/StatsGrid";
import { adventMovies, formatRuntime, moviesByIds } from "@/lib/movies";
import { themeById, totalRuntime } from "@/lib/nights";
import { diaryMood } from "@/lib/stats";
import { useStore } from "@/lib/store";

function Card({ href, icon: Icon, title, children, cta }: { href: string; icon: typeof Gift; title: string; children: React.ReactNode; cta: string }) {
  return (
    <div className="panel flex flex-col p-5">
      <div className="mb-4 flex items-center gap-2 text-gold-300">
        <Icon size={18} />
        <span className="text-xs font-semibold uppercase tracking-[0.2em]">{title}</span>
      </div>
      <div className="flex-1">{children}</div>
      <Link href={href} className="btn-ghost mt-5 w-full">
        {cta}
      </Link>
    </div>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/60">
      <div className="h-full rounded-full bg-gradient-to-r from-berry-500 to-gold-400" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

export default function Experience() {
  const hydrated = useStore((s) => s.hydrated);
  const library = useStore((s) => s.library);
  const advent = useStore((s) => s.advent);
  const challenge = useStore((s) => s.challenge);
  const nights = useStore((s) => s.nights);
  const diary = useStore((s) => s.diary);
  const resetAll = useStore((s) => s.resetAll);
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);

  if (!hydrated || !year) {
    return (
      <div className="container-x py-16">
        <div className="skeleton h-[70vh] rounded-3xl" />
      </div>
    );
  }

  const watchedIds = Object.entries(library)
    .filter(([, i]) => i.watchedAt)
    .sort((a, b) => b[1].watchedAt!.localeCompare(a[1].watchedAt!))
    .map(([id]) => id);
  const watchlist = Object.entries(library).filter(([, i]) => i.inWatchlist);
  const wlWatched = watchlist.filter(([, i]) => i.watchedAt).length;
  const opened = advent[year] ?? [];
  const adventWatched = adventMovies(year).filter((m) => library[m.id]?.watchedAt).length;
  const chDone = challenge ? challenge.completed.filter((c, i) => c && challenge.days[i]).length : 0;
  const recent = [...diary].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={`Christmas ${year}`}
        title={
          <>
            My Christmas <span className="gold-text">Experience</span>
          </>
        }
      >
        Your whole season in one place — what you watched, what&apos;s next, your calendar, challenge, movie nights and diary.
      </PageHero>

      <div className="container-x space-y-14">
        <section>
          <SectionHead eyebrow="This year" title="My stats" />
          <StatsGrid year={year} />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card href="/watchlist/" icon={ListChecks} title="Watchlist" cta="Open Watchlist">
            <div className="font-display text-3xl text-cream-50">
              {wlWatched}/{watchlist.length}
            </div>
            <div className="text-sm text-cream-300/80">watched from your list</div>
            <Bar value={wlWatched} max={watchlist.length} />
          </Card>
          <Card href="/advent/" icon={Gift} title="Advent Calendar" cta="Open the calendar">
            <div className="font-display text-3xl text-cream-50">{opened.length}/24</div>
            <div className="text-sm text-cream-300/80">doors opened · {adventWatched} calendar films watched</div>
            <Bar value={opened.length} max={24} />
          </Card>
          <Card href="/challenge/" icon={CalendarHeart} title="24 Days Challenge" cta={challenge ? "Continue challenge" : "Start the challenge"}>
            <div className="font-display text-3xl text-cream-50">{chDone}/24</div>
            <div className="text-sm text-cream-300/80">{challenge ? `${24 - chDone} films to go` : "Not started yet"}</div>
            <Bar value={chDone} max={24} />
          </Card>
          <Card href="/movie-night/" icon={Popcorn} title="Saved Movie Nights" cta="Plan a Movie Night">
            {nights.length ? (
              <ul className="space-y-2">
                {nights.slice(0, 3).map((n) => (
                  <li key={n.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-cream-50">
                      {themeById(n.themeId).emoji} {n.title}
                    </span>
                    <span className="shrink-0 text-cream-300/70">{formatRuntime(totalRuntime(moviesByIds(n.movieIds)))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-sm text-cream-300/80">No saved nights yet.</div>
            )}
          </Card>
          <Card href="/diary/" icon={BookHeart} title="Movie Diary" cta="Open my Diary">
            {recent.length ? (
              <ul className="space-y-2">
                {recent.map((d) => {
                  const m = moviesByIds([d.movieId])[0];
                  return m ? (
                    <li key={d.id} className="flex items-center gap-3 text-sm">
                      <Poster movie={m} compact className="w-8 shrink-0 rounded" />
                      <span className="flex-1 truncate text-cream-50">{m.title}</span>
                      <span>{diaryMood(d.mood).emoji}</span>
                      <span className="text-gold-300">{d.rating}/10</span>
                    </li>
                  ) : null;
                })}
              </ul>
            ) : (
              <div className="text-sm text-cream-300/80">No entries yet.</div>
            )}
          </Card>
          <div className="panel flex flex-col justify-between bg-gradient-to-br from-berry-800/70 to-pine-900 p-5">
            <div>
              <div className="font-display text-2xl text-cream-50">A little tradition of your own</div>
              <p className="mt-2 text-sm text-cream-200/80">Everything here is stored privately on this device — no account needed. Install the app to keep it one tap away.</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/install/" className="btn-gold">
                Install app
              </Link>
              <button
                className="btn-ghost"
                onClick={() => window.confirm("Erase your watchlist, diary, challenge, nights and calendar progress on this device?") && resetAll()}
              >
                Reset data
              </button>
            </div>
          </div>
        </section>

        <section>
          <SectionHead eyebrow="All time" title={`Movies I've watched (${watchedIds.length})`} />
          {watchedIds.length ? (
            <MovieRail movies={moviesByIds(watchedIds)} />
          ) : (
            <p className="text-cream-300/80">
              Nothing yet — <Link href="/surprise/" className="text-gold-300 underline">let us surprise you</Link>.
            </p>
          )}
        </section>

        <section>
          <SectionHead eyebrow="Up next" title="My Watchlist" href="/watchlist/" />
          {watchlist.length ? (
            <MovieRail movies={moviesByIds(watchlist.filter(([, i]) => !i.watchedAt).map(([id]) => id))} />
          ) : (
            <p className="text-cream-300/80">Your Watchlist is empty.</p>
          )}
        </section>
      </div>
    </>
  );
}
