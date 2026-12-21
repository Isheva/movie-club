"use client";

import Link from "next/link";
import { computeStats } from "@/lib/stats";
import { useStore } from "@/lib/store";

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="panel !rounded-2xl p-4 sm:p-5">
      <div className="text-[11px] uppercase tracking-[0.2em] text-cream-300/60">{label}</div>
      <div className="mt-2 font-display text-[26px] leading-tight text-cream-50 sm:text-[30px]">{value}</div>
      {sub && <div className="mt-1 text-xs text-cream-300/70">{sub}</div>}
    </div>
  );
}

export default function StatsGrid({ year }: { year?: number }) {
  const library = useStore((s) => s.library);
  const diary = useStore((s) => s.diary);
  const s = computeStats(library, diary, year);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="Movies watched" value={<span className="gold-text">{s.watchedCount}</span>} sub={year ? `in ${year}` : "all time"} />
      <Stat label="Hours watching" value={s.hours.toFixed(1)} sub={`${s.minutes} minutes of Christmas`} />
      <Stat label="Average rating" value={s.avgRating ? `${s.avgRating.toFixed(1)}/10` : "—"} sub={`from ${s.diaryCount} diary entries`} />
      <Stat label="Favourite genre" value={s.favoriteGenre ?? "—"} />
      <Stat
        label="Highest rated"
        value={
          s.topRated?.movie ? (
            <Link href={`/movie/${s.topRated.movie.id}/`} className="line-clamp-2 text-[22px] hover:text-gold-300">
              {s.topRated.movie.title}
            </Link>
          ) : (
            "—"
          )
        }
        sub={s.topRated ? `${s.topRated.entry.rating}/10` : undefined}
      />
      <Stat label="Most common mood" value={s.topMood ? `${s.topMood.emoji}` : "—"} sub={s.topMood?.label} />
      <Stat label="Most active day" value={s.busiestWeekday ?? "—"} sub={s.busiestDate ? `${s.busiestDate.count} films on ${s.busiestDate.value}` : undefined} />
      <Stat label="Diary entries" value={s.diaryCount} />
    </div>
  );
}
