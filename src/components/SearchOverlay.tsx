"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { create } from "zustand";
import { MOVIES, searchMovies, sortMovies } from "@/lib/movies";
import Poster from "./Poster";
import { ImdbBadge } from "./Ratings";

export const useSearch = create<{ open: boolean; setOpen: (o: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

function matchReason(q: string, m: (typeof MOVIES)[number]) {
  const s = q.toLowerCase();
  if (m.title.toLowerCase().includes(s) || m.originalTitle.toLowerCase().includes(s)) return null;
  const d = m.directors.find((x) => x.toLowerCase().includes(s));
  if (d) return `Directed by ${d}`;
  const c = m.cast.find((x) => x.toLowerCase().includes(s));
  return c ? `Starring ${c}` : null;
}

export default function SearchOverlay() {
  const { open, setOpen } = useSearch();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement).tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
    else setQ("");
  }, [open]);

  const results = useMemo(() => (q.trim() ? sortMovies(searchMovies(q), "popularity").slice(0, 12) : []), [q]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-md" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="relative mx-auto mt-[calc(var(--safe-top)+12px)] w-full max-w-2xl px-3 sm:mt-24"
          >
            <div className="panel overflow-hidden">
              <div className="flex items-center gap-3 border-b border-cream-100/10 px-4">
                <Search size={20} className="text-gold-400" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by title, actor or director…"
                  className="h-14 flex-1 bg-transparent text-[16px] text-cream-50 placeholder:text-cream-300/50 focus:outline-none"
                  aria-label="Search movies"
                />
                <button onClick={() => setOpen(false)} className="btn-icon !h-9 !w-9" aria-label="Close search">
                  <X size={16} />
                </button>
              </div>
              <div className="max-h-[65dvh] overflow-y-auto p-2">
                {!q.trim() && (
                  <div className="p-6 text-center text-sm text-cream-300/70">
                    Try <button className="text-gold-300 underline-offset-2 hover:underline" onClick={() => setQ("Tom Hanks")}>Tom Hanks</button>,{" "}
                    <button className="text-gold-300 underline-offset-2 hover:underline" onClick={() => setQ("Chris Columbus")}>Chris Columbus</button> or{" "}
                    <button className="text-gold-300 underline-offset-2 hover:underline" onClick={() => setQ("Klaus")}>Klaus</button>
                  </div>
                )}
                {q.trim() && results.length === 0 && (
                  <div className="p-6 text-center text-sm text-cream-300/70">No Christmas movies match “{q}”.</div>
                )}
                {results.map((m) => (
                  <Link
                    key={m.id}
                    href={`/movie/${m.id}/`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-cream-50/5 focus:bg-cream-50/5 focus:outline-none"
                  >
                    <Poster movie={m} compact className="w-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-[17px] text-cream-50">{m.title}</div>
                      <div className="truncate text-xs text-cream-300/70">
                        {m.year} · {matchReason(q, m) ?? m.directors[0] ?? m.genres.join(", ")}
                      </div>
                    </div>
                    <ImdbBadge movie={m} />
                  </Link>
                ))}
                {results.length > 0 && (
                  <Link
                    href={`/movies/?q=${encodeURIComponent(q)}`}
                    onClick={() => setOpen(false)}
                    className="mt-1 block rounded-2xl p-3 text-center text-sm text-gold-300 hover:bg-cream-50/5"
                  >
                    See all results in the catalog →
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
