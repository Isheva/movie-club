"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookHeart, Clock, LayoutGrid, Pencil, Plus, Search, StickyNote, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DiaryForm, emptyDraft } from "@/components/DiaryDialog";
import Modal from "@/components/Modal";
import Poster from "@/components/Poster";
import { Empty, PageHero, SectionHead } from "@/components/Section";
import StatsGrid from "@/components/StatsGrid";
import { toast } from "@/components/Toast";
import { getMovie, searchMovies, seasonOf, sortMovies } from "@/lib/movies";
import { DIARY_MOODS, diaryMood } from "@/lib/stats";
import { useStore } from "@/lib/store";
import type { DiaryEntry, DiaryMood } from "@/lib/types";

type View = "scrapbook" | "archive" | "timeline";
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-0"];
const TAPES = ["bg-gold-300/70", "bg-berry-500/60", "bg-pine-500/60", "bg-cream-200/60"];

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function EntryActions({ entry, onEdit }: { entry: DiaryEntry; onEdit: () => void }) {
  const del = useStore((s) => s.deleteDiary);
  return (
    <div className="flex gap-1.5">
      <button onClick={onEdit} className="btn-icon !h-8 !w-8" aria-label="Edit entry">
        <Pencil size={14} />
      </button>
      <button
        onClick={() => {
          if (window.confirm("Delete this diary entry?")) {
            del(entry.id);
            toast("Entry deleted", "🗑️");
          }
        }}
        className="btn-icon !h-8 !w-8"
        aria-label="Delete entry"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function Scrapbook({ entries, onEdit }: { entries: DiaryEntry[]; onEdit: (e: DiaryEntry) => void }) {
  return (
    <div className="grid gap-8 rounded-[32px] bg-[radial-gradient(circle_at_1px_1px,rgba(236,223,196,.08)_1px,transparent_0)] bg-[length:22px_22px] p-2 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
      {entries.map((e, i) => {
        const m = getMovie(e.movieId)!;
        const mood = diaryMood(e.mood);
        return (
          <motion.div
            key={e.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group relative bg-cream-100 p-3 pb-4 text-ink shadow-card transition hover:rotate-0 hover:scale-[1.02] ${TILTS[i % TILTS.length]}`}
          >
            <span className={`absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] ${TAPES[i % TAPES.length]}`} aria-hidden />
            <div className="grid grid-cols-[96px_1fr] gap-3">
              <Link href={`/movie/${m.id}/`}>
                <Poster movie={m} compact className="shadow-md" />
              </Link>
              <div className="min-w-0">
                <div className="font-display text-xl leading-tight">{m.title}</div>
                <div className="text-xs text-ink/60">
                  {m.year} · watched {fmt(e.date)}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded-full bg-berry-600 px-2 py-0.5 text-xs font-bold text-paper-50">{e.rating}/10</span>
                  <span className="text-lg" title={mood.label}>
                    {mood.emoji}
                  </span>
                </div>
                {e.review && <p className="mt-2 line-clamp-4 font-display text-[15px] italic leading-snug text-ink/80">“{e.review}”</p>}
              </div>
            </div>
            {(e.character || e.moment) && (
              <div className="mt-3 space-y-1 border-t border-dashed border-ink/20 pt-2 text-[13px] text-ink/75">
                {e.character && (
                  <div>
                    <span className="font-semibold">Favourite character:</span> {e.character}
                  </div>
                )}
                {e.moment && (
                  <div>
                    <span className="font-semibold">Best moment:</span> {e.moment}
                  </div>
                )}
              </div>
            )}
            <div className="absolute right-2 top-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 [&_.btn-icon]:bg-ink/80">
              <EntryActions entry={e} onEdit={() => onEdit(e)} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function Archive({ entries, onEdit }: { entries: DiaryEntry[]; onEdit: (e: DiaryEntry) => void }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {entries.map((e) => {
        const m = getMovie(e.movieId)!;
        return (
          <div key={e.id} className="group relative">
            <Link href={`/movie/${m.id}/`}>
              <Poster movie={m} compact className="rounded-2xl ring-1 ring-cream-100/10" />
            </Link>
            <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-xs font-semibold text-gold-300">
              {e.rating}/10 {diaryMood(e.mood).emoji}
            </span>
            <div className="mt-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate font-display text-[17px] text-cream-50">{m.title}</div>
                <div className="text-xs text-cream-300/70">{fmt(e.date)}</div>
              </div>
              <EntryActions entry={e} onEdit={() => onEdit(e)} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Timeline({ entries, onEdit }: { entries: DiaryEntry[]; onEdit: (e: DiaryEntry) => void }) {
  const groups = useMemo(() => {
    const g = new Map<string, DiaryEntry[]>();
    [...entries].sort((a, b) => b.date.localeCompare(a.date)).forEach((e) => g.set(e.date, [...(g.get(e.date) ?? []), e]));
    return [...g.entries()];
  }, [entries]);
  return (
    <ol className="relative ml-3 border-l border-gold-400/30 pl-6 sm:ml-6 sm:pl-10">
      {groups.map(([date, list]) => (
        <li key={date} className="relative mb-10">
          <span className="absolute -left-[33px] top-1 grid h-5 w-5 place-items-center rounded-full bg-gold-400 ring-4 ring-berry-700 sm:-left-[49px]" />
          <div className="eyebrow mb-3">{new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
          <div className="space-y-3">
            {list.map((e) => {
              const m = getMovie(e.movieId)!;
              return (
                <div key={e.id} className="panel grid grid-cols-[64px_1fr_auto] gap-4 p-3">
                  <Poster movie={m} compact className="rounded-lg" />
                  <div className="min-w-0">
                    <Link href={`/movie/${m.id}/`} className="font-display text-lg text-cream-50 hover:text-gold-300">
                      {m.title}
                    </Link>
                    <div className="text-sm text-cream-300/80">
                      {e.rating}/10 · {diaryMood(e.mood).emoji} {diaryMood(e.mood).label}
                    </div>
                    {e.review && <p className="mt-1 line-clamp-2 text-sm italic text-cream-200/80">“{e.review}”</p>}
                  </div>
                  <EntryActions entry={e} onEdit={() => onEdit(e)} />
                </div>
              );
            })}
          </div>
        </li>
      ))}
    </ol>
  );
}

function NewEntry({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [movieId, setMovieId] = useState<string | null>(null);
  const results = useMemo(() => sortMovies(searchMovies(q), "popularity").slice(0, 30), [q]);
  const close = () => {
    setMovieId(null);
    setQ("");
    onClose();
  };
  return (
    <Modal open={open} onClose={close} title={movieId ? "New diary entry" : "Which film did you watch?"}>
      {movieId ? (
        <DiaryForm initial={emptyDraft(movieId)} onDone={close} />
      ) : (
        <>
          <div className="relative mb-3">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-11" placeholder="Search…" autoFocus />
          </div>
          {results.map((m) => (
            <button key={m.id} onClick={() => setMovieId(m.id)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-cream-50/5">
              <Poster movie={m} compact className="w-10 shrink-0 rounded-md" />
              <span className="text-cream-50">{m.title}</span>
              <span className="text-xs text-cream-300/60">{m.year}</span>
            </button>
          ))}
        </>
      )}
    </Modal>
  );
}

export default function Diary() {
  const hydrated = useStore((s) => s.hydrated);
  const diary = useStore((s) => s.diary);
  const [view, setView] = useState<View>("scrapbook");
  const [season, setSeason] = useState<number | "all">("all");
  const [minRating, setMinRating] = useState(0);
  const [mood, setMood] = useState<DiaryMood | "">("");
  const [editing, setEditing] = useState<DiaryEntry | null>(null);
  const [adding, setAdding] = useState(false);

  const seasons = useMemo(() => [...new Set(diary.map((d) => seasonOf(d.date)))].sort((a, b) => b - a), [diary]);
  const entries = diary
    .filter((d) => getMovie(d.movieId))
    .filter((d) => season === "all" || seasonOf(d.date) === season)
    .filter((d) => d.rating >= minRating)
    .filter((d) => !mood || d.mood === mood)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <PageHero
        art="book"
        eyebrow="Memories, one film at a time"
        title={
          <>
            My Christmas <span className="gold-text">Movie Diary</span>
          </>
        }
      >
        Every Christmas film you watch, kept like a scrapbook — your rating, your favourite moment and how it made you feel.
      </PageHero>

      <div className="container-x">
        {!hydrated ? (
          <div className="skeleton h-96 rounded-3xl" />
        ) : (
          <>
            <section className="mb-12">
              <SectionHead eyebrow="Updated automatically" title="My Christmas Movie Stats" />
              <StatsGrid year={season === "all" ? undefined : season} />
            </section>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="eyebrow mr-1">Season</span>
              <button onClick={() => setSeason("all")} className={`chip ${season === "all" ? "chip-on" : ""}`}>
                All seasons
              </button>
              {seasons.map((y) => (
                <button key={y} onClick={() => setSeason(y)} className={`chip ${season === y ? "chip-on" : ""}`}>
                  🎄 Christmas {y}
                </button>
              ))}
              <button onClick={() => setAdding(true)} className="btn-gold ml-auto">
                <Plus size={17} /> New entry
              </button>
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-2">
              <div className="flex rounded-full border border-cream-100/15 p-1">
                {(
                  [
                    ["scrapbook", StickyNote, "Scrapbook"],
                    ["archive", LayoutGrid, "Archive"],
                    ["timeline", Clock, "Timeline"],
                  ] as const
                ).map(([v, Icon, l]) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-sm transition ${view === v ? "bg-gold-400 text-ink" : "text-cream-200 hover:bg-cream-50/10"}`}
                    aria-pressed={view === v}
                  >
                    <Icon size={15} /> {l}
                  </button>
                ))}
              </div>
              <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="input !w-auto !rounded-full !py-2" aria-label="Minimum rating">
                <option value={0}>Any rating</option>
                {[9, 8, 7, 5].map((r) => (
                  <option key={r} value={r}>
                    {r}+ / 10
                  </option>
                ))}
              </select>
              <select value={mood} onChange={(e) => setMood(e.target.value as DiaryMood | "")} className="input !w-auto !rounded-full !py-2" aria-label="Mood">
                <option value="">Any mood</option>
                {DIARY_MOODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
            </div>

            {diary.length === 0 ? (
              <Empty icon="📖" title="Your diary is waiting for its first page" art="book">
                Mark any film as watched and we&apos;ll ask if you want to remember it here — or add an entry yourself.
                <div className="mt-4">
                  <button onClick={() => setAdding(true)} className="btn-gold">
                    <BookHeart size={17} /> Write the first entry
                  </button>
                </div>
              </Empty>
            ) : entries.length === 0 ? (
              <Empty icon="🔎" title="No entries match these filters" />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {view === "scrapbook" && <Scrapbook entries={entries} onEdit={setEditing} />}
                  {view === "archive" && <Archive entries={entries} onEdit={setEditing} />}
                  {view === "timeline" && <Timeline entries={entries} onEdit={setEditing} />}
                </motion.div>
              </AnimatePresence>
            )}
          </>
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit diary entry">
        {editing && <DiaryForm key={editing.id} initial={editing} onDone={() => setEditing(null)} />}
      </Modal>
      <NewEntry open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
