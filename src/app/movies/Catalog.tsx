"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import { MovieGrid } from "@/components/MovieCard";
import { Empty, PageHero } from "@/components/Section";
import {
  COUNTRIES,
  DECADES,
  GENRES,
  MOODS,
  MOVIES,
  RUNTIMES,
  SORTS,
  type SortKey,
  isAnimated,
  isFamily,
  isRomCom,
  searchMovies,
  sortMovies,
} from "@/lib/movies";
import type { Mood } from "@/lib/types";

const RATINGS = [9, 8, 7, 6];
const MULTI = ["genre", "mood", "decade"] as const;

type Filters = {
  q: string;
  genre: string[];
  mood: string[];
  decade: string[];
  imdb: string;
  country: string;
  runtime: string;
  kind: string; // animated | live
  family: boolean;
  romcom: boolean;
  sort: SortKey;
};

function parse(sp: URLSearchParams): Filters {
  return {
    q: sp.get("q") ?? "",
    genre: sp.getAll("genre"),
    mood: sp.getAll("mood"),
    decade: sp.getAll("decade"),
    imdb: sp.get("imdb") ?? "",
    country: sp.get("country") ?? "",
    runtime: sp.get("runtime") ?? "",
    kind: sp.get("kind") ?? "",
    family: sp.get("family") === "1",
    romcom: sp.get("romcom") === "1",
    sort: (sp.get("sort") as SortKey) || "popularity",
  };
}

function serialize(f: Filters) {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  for (const k of MULTI) f[k].forEach((v) => sp.append(k, v));
  if (f.imdb) sp.set("imdb", f.imdb);
  if (f.country) sp.set("country", f.country);
  if (f.runtime) sp.set("runtime", f.runtime);
  if (f.kind) sp.set("kind", f.kind);
  if (f.family) sp.set("family", "1");
  if (f.romcom) sp.set("romcom", "1");
  if (f.sort !== "popularity") sp.set("sort", f.sort);
  return sp.toString();
}

export function applyFilters(f: Filters) {
  let list = searchMovies(f.q, MOVIES);
  if (f.genre.length) list = list.filter((m) => f.genre.every((g) => m.genres.includes(g)));
  if (f.mood.length) list = list.filter((m) => f.mood.some((x) => m.moods.includes(x as Mood)));
  if (f.decade.length) {
    const ds = DECADES.filter((d) => f.decade.includes(d.id));
    list = list.filter((m) => ds.some((d) => m.year >= d.from && m.year <= d.to));
  }
  if (f.imdb) list = list.filter((m) => (m.imdbRating ?? 0) >= Number(f.imdb));
  if (f.country) list = list.filter((m) => m.countries.includes(f.country));
  if (f.runtime) {
    const r = RUNTIMES.find((x) => x.id === f.runtime)!;
    list = list.filter((m) => m.runtime != null && r.test(m.runtime));
  }
  if (f.kind === "animated") list = list.filter(isAnimated);
  if (f.kind === "live") list = list.filter((m) => !isAnimated(m));
  if (f.family) list = list.filter(isFamily);
  if (f.romcom) list = list.filter(isRomCom);
  return sortMovies(list, f.sort);
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="eyebrow mb-2.5 !text-[10px] !tracking-[0.24em] text-cream-300/70">{title}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterPanel({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const toggle = (k: (typeof MULTI)[number], v: string) => set({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  return (
    <div className="space-y-6">
      <FilterGroup title="Mood">
        {MOODS.map((m) => (
          <button key={m.id} onClick={() => toggle("mood", m.id)} className={`chip ${f.mood.includes(m.id) ? "chip-on" : ""}`} aria-pressed={f.mood.includes(m.id)}>
            <span>{m.emoji}</span>
            {m.label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="Genre">
        {GENRES.map((g) => (
          <button key={g} onClick={() => toggle("genre", g)} className={`chip ${f.genre.includes(g) ? "chip-on" : ""}`} aria-pressed={f.genre.includes(g)}>
            {g}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="Year">
        {DECADES.map((d) => (
          <button key={d.id} onClick={() => toggle("decade", d.id)} className={`chip ${f.decade.includes(d.id) ? "chip-on" : ""}`} aria-pressed={f.decade.includes(d.id)}>
            {d.label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="IMDb rating">
        {RATINGS.map((r) => (
          <button
            key={r}
            onClick={() => set({ imdb: f.imdb === String(r) ? "" : String(r) })}
            className={`chip ${f.imdb === String(r) ? "chip-on" : ""}`}
            aria-pressed={f.imdb === String(r)}
          >
            IMDb {r}+
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="Runtime">
        {RUNTIMES.map((r) => (
          <button key={r.id} onClick={() => set({ runtime: f.runtime === r.id ? "" : r.id })} className={`chip ${f.runtime === r.id ? "chip-on" : ""}`}>
            {r.label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="Type">
        <button onClick={() => set({ kind: f.kind === "animated" ? "" : "animated" })} className={`chip ${f.kind === "animated" ? "chip-on" : ""}`}>
          Animated
        </button>
        <button onClick={() => set({ kind: f.kind === "live" ? "" : "live" })} className={`chip ${f.kind === "live" ? "chip-on" : ""}`}>
          Live action
        </button>
        <button onClick={() => set({ family: !f.family })} className={`chip ${f.family ? "chip-on" : ""}`}>
          Whole family
        </button>
        <button onClick={() => set({ romcom: !f.romcom })} className={`chip ${f.romcom ? "chip-on" : ""}`}>
          Romantic comedies
        </button>
      </FilterGroup>
      <div>
        <label className="eyebrow mb-2.5 block !text-[10px] !tracking-[0.24em] text-cream-300/70" htmlFor="country">
          Country
        </label>
        <select id="country" value={f.country} onChange={(e) => set({ country: e.target.value })} className="input !py-2.5">
          <option value="">All countries</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function Catalog() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [f, setF] = useState<Filters>(() => parse(new URLSearchParams(sp.toString())));
  const [sheet, setSheet] = useState(false);

  useEffect(() => setF(parse(new URLSearchParams(sp.toString()))), [sp]);

  const set = (p: Partial<Filters>) => {
    const next = { ...f, ...p };
    setF(next);
    const qs = serialize(next);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const results = useMemo(() => applyFilters(f), [f]);
  const activeCount =
    f.genre.length + f.mood.length + f.decade.length + [f.imdb, f.country, f.runtime, f.kind].filter(Boolean).length + Number(f.family) + Number(f.romcom);
  const clear = () => set({ genre: [], mood: [], decade: [], imdb: "", country: "", runtime: "", kind: "", family: false, romcom: false, q: "" });

  return (
    <>
      <PageHero eyebrow={`${MOVIES.length} films · 1940 – today`} title="The Christmas Catalog" art="popcorn">
        From golden-age Hollywood to Scandinavian fairy tales — filter by mood, decade, rating and more.
      </PageHero>

      <div className="container-x">
        <div className="sticky top-[calc(var(--safe-top)+64px)] z-30 -mx-4 mb-6 border-b border-cream-100/5 bg-paper-100/85 px-4 py-3  sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-400" />
              <input
                value={f.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Search title, actor or director"
                className="input !rounded-full !py-2.5 pl-11"
                aria-label="Search the catalog"
                type="search"
              />
            </div>
            <select
              value={f.sort}
              onChange={(e) => set({ sort: e.target.value as SortKey })}
              className="input hidden !w-auto !rounded-full !py-2.5 sm:block"
              aria-label="Sort by"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  Sort: {s.label}
                </option>
              ))}
            </select>
            <button onClick={() => setSheet(true)} className="btn-ghost relative lg:hidden" aria-label="Open filters">
              <SlidersHorizontal size={18} />
              {activeCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-berry-600 text-[10px] text-paper-50">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto sm:hidden">
            {SORTS.map((s) => (
              <button key={s.id} onClick={() => set({ sort: s.id })} className={`chip !min-h-[32px] ${f.sort === s.id ? "chip-on" : ""}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-[calc(var(--safe-top)+150px)] max-h-[calc(100dvh-170px)] overflow-y-auto pb-10 pr-2 no-scrollbar">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-xl text-cream-50">Filters</span>
                {activeCount > 0 && (
                  <button onClick={clear} className="text-sm text-gold-300 hover:underline">
                    Clear all
                  </button>
                )}
              </div>
              <FilterPanel f={f} set={set} />
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-cream-300/80">
              <span>
                <strong className="text-cream-50">{results.length}</strong> {results.length === 1 ? "movie" : "movies"}
              </span>
              {activeCount > 0 && (
                <>
                  {[...f.mood.map((m) => MOODS.find((x) => x.id === m)?.label ?? m), ...f.genre, ...f.decade.map((d) => DECADES.find((x) => x.id === d)?.label ?? d)].map(
                    (l) => (
                      <span key={l} className="chip !min-h-[28px] chip-on !text-xs">
                        {l}
                      </span>
                    ),
                  )}
                  <button onClick={clear} className="inline-flex items-center gap-1 text-gold-300 hover:underline">
                    <X size={14} /> Clear
                  </button>
                </>
              )}
            </div>
            {results.length ? (
              <MovieGrid movies={results} />
            ) : (
              <Empty icon="🎄" title="No movies under this tree" art="globe">
                Try removing a filter or two.{" "}
                <button onClick={clear} className="text-gold-300 underline">
                  Clear all filters
                </button>
              </Empty>
            )}
          </div>
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} title="Filters">
        <FilterPanel f={f} set={set} />
        <div className="sticky bottom-0 mt-6 flex gap-3 bg-paper-50/95 py-3">
          <button onClick={clear} className="btn-ghost flex-1">
            Clear
          </button>
          <button onClick={() => setSheet(false)} className="btn-gold flex-[2]">
            Show {results.length} movies
          </button>
        </div>
      </Modal>
    </>
  );
}
