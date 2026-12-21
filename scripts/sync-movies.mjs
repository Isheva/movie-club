#!/usr/bin/env node
// Builds src/data/movies.json from real, citable sources. Runs in Node only, so API keys
// never reach the browser bundle.
//
//   Always (no key needed):
//     • Wikidata  – IMDb/TMDB ids, original title, director, cast, country, runtime,
//                   genres, Rotten Tomatoes scores recorded on Wikidata
//     • Wikipedia – short description (CC BY-SA, credited in the UI)
//     • IMDb      – official non-commercial dataset title.ratings.tsv.gz (rating + votes)
//   Optional (set in .env.local or the shell):
//     • TMDB_READ_TOKEN or TMDB_API_KEY – posters, backdrops, overview, ordered cast,
//                                         YouTube trailer, Where to Watch (JustWatch data)
//     • OMDB_API_KEY                    – fresher Rotten Tomatoes Tomatometer
//     • WATCH_REGION                    – Where to Watch region, default BG
//
// Which films: the club's curated list (data/catalog.mjs) plus Christmas films discovered on
// Wikidata (genre "Christmas film" or main subject Christmas) and TMDB (Christmas keywords),
// kept when IMDb votes show a real audience. Recent seasons get a lower bar.
//
// Usage: npm run sync

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import readline from "node:readline";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../data/catalog.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/data/movies.json");
const CACHE_DIR = path.join(ROOT, ".cache");

loadEnvFile(path.join(ROOT, ".env.local"));
loadEnvFile(path.join(ROOT, ".env"));

const TMDB_TOKEN = process.env.TMDB_READ_TOKEN;
const TMDB_KEY = process.env.TMDB_API_KEY;
const OMDB_KEY = process.env.OMDB_API_KEY;
const REGION = process.env.WATCH_REGION || "BG";
const UA = "ChristmasMovieClub/1.0 (personal catalog sync script)";

const RT = "Q105584"; // Rotten Tomatoes on Wikidata
const BAD_TYPES = new Set(["Q5398426", "Q21191270", "Q7725634", "Q47461344", "Q1667921", "Q3464665"]); // series, episode, literary work, written work, novel series, season

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let lastCall = 0;
async function getJSON(url, headers = {}, tries = 8) {
  for (let i = 0; i < tries; i++) {
    const wait = 700 - (Date.now() - lastCall);
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json", ...headers } });
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    if (res.status === 429 || res.status >= 500) {
      const retry = Number(res.headers.get("retry-after")) || 2 * (i + 1);
      await sleep(retry * 1000);
      continue;
    }
    throw new Error(`${res.status} ${url.replace(/(api_key|apikey)=[^&]+/, "$1=***")}`);
  }
  throw new Error(`Gave up on ${url.replace(/(api_key|apikey)=[^&]+/, "$1=***")}`);
}

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// ── Wikidata ──────────────────────────────────────────────────────────────
const WD = "https://www.wikidata.org/w/api.php";

async function wdEntities(ids, props = "claims|labels|sitelinks") {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const data = await getJSON(`${WD}?action=wbgetentities&format=json&languages=en&props=${props}&ids=${chunk.join("|")}`);
    Object.assign(out, data.entities);
  }
  return out;
}

const claimIds = (e, p) =>
  (e.claims?.[p] || []).filter((c) => c.mainsnak.datavalue).map((c) => c.mainsnak.datavalue.value.id);
const claimStr = (e, p) => e.claims?.[p]?.find((c) => c.mainsnak.datavalue)?.mainsnak.datavalue.value;
const years = (e) =>
  (e.claims?.P577 || [])
    .filter((c) => c.mainsnak.datavalue)
    .map((c) => Number(c.mainsnak.datavalue.value.time.slice(1, 5)));

function isFilmLike(e) {
  const types = claimIds(e, "P31");
  if (!types.length || types.some((t) => BAD_TYPES.has(t))) return false;
  return Boolean(e.claims?.P57 || e.claims?.P161 || e.claims?.P345);
}

async function findWikidata(entry) {
  if (entry.wd) return entry.wd;
  const queries = [entry.t, `${entry.t} ${entry.y} film`];
  const seen = new Set();
  const candidates = [];
  for (const q of queries) {
    const s = await getJSON(
      `${WD}?action=query&list=search&format=json&srlimit=20&srsearch=${encodeURIComponent(q)}`,
    );
    for (const r of s?.query?.search || []) if (!seen.has(r.title)) seen.add(r.title), candidates.push(r.title);
    const w = await getJSON(
      `${WD}?action=wbsearchentities&format=json&language=en&type=item&limit=30&search=${encodeURIComponent(entry.t)}`,
    );
    for (const r of w?.search || []) if (!seen.has(r.id)) seen.add(r.id), candidates.push(r.id);
  }
  if (!candidates.length) return null;
  const ents = await wdEntities(candidates.filter((c) => /^Q\d+$/.test(c)));
  const norm = (s) => slugify(s || "");
  const scored = Object.values(ents)
    .filter(isFilmLike)
    .map((e) => {
      const ys = years(e);
      const dy = ys.length ? Math.min(...ys.map((y) => Math.abs(y - entry.y))) : 99;
      const label = e.labels?.en?.value;
      const titleMatch = norm(label) === norm(entry.t) ? 0 : norm(label).includes(norm(entry.t)) ? 1 : 2;
      return { id: e.id, dy, titleMatch, links: Object.keys(e.sitelinks || {}).length };
    })
    .filter((c) => c.dy <= 1)
    .sort((a, b) => a.dy - b.dy || a.titleMatch - b.titleMatch || b.links - a.links);
  return scored[0]?.id || null;
}

// One SPARQL query resolves the whole catalog; the search API is only a fallback.
async function sparqlResolve(entries) {
  const labels = [...new Set(entries.map((e) => e.t))].map((t) => `${JSON.stringify(t)}@en`).join(" ");
  const query = `SELECT ?item ?label ?date ?imdb ?links WHERE {
    VALUES ?label { ${labels} }
    ?item rdfs:label|skos:altLabel ?label; wdt:P577 ?date; wdt:P345 ?imdb; wikibase:sitelinks ?links.
    FILTER(STRSTARTS(?imdb, "tt"))
    # films, TV films and TV specials only (not games, franchises, soundtracks…)
    VALUES ?cls { wd:Q11424 wd:Q506240 wd:Q1261214 }
    ?item wdt:P31/wdt:P279* ?cls.
  }`;
  const res = await fetch("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { "User-Agent": UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ query }),
  });
  if (!res.ok) throw new Error(`SPARQL ${res.status}`);
  const rows = (await res.json()).results.bindings.map((b) => ({
    qid: b.item.value.split("/").pop(),
    label: b.label.value,
    year: Number(b.date.value.slice(0, 4)),
    links: Number(b.links.value),
  }));
  const ents = await wdEntities([...new Set(rows.map((r) => r.qid))], "claims");
  const out = {};
  for (const e of entries) {
    const best = rows
      .filter((r) => r.label === e.t && Math.abs(r.year - e.y) <= 1 && ents[r.qid] && isFilmLike(ents[r.qid]))
      .map((r) => ({ ...r, dy: Math.min(...years(ents[r.qid]).map((y) => Math.abs(y - e.y))) }))
      .sort((a, b) => a.dy - b.dy || b.links - a.links)[0];
    if (best) out[`${e.t}|${e.y}`] = best.qid;
  }
  return out;
}

// Wikipedia lead sections, 20 titles per request (cached between runs).
async function wikipediaIntros(titles) {
  const file = path.join(CACHE_DIR, "wikipedia.json");
  const cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const todo = titles.filter((t) => !cache[t]);
  for (let i = 0; i < todo.length; i += 20) {
    const chunk = todo.slice(i, i + 20);
    const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=20&titles=${encodeURIComponent(chunk.join("|"))}`;
    const data = await getJSON(url);
    const alias = {};
    for (const r of [...(data.query.normalized || []), ...(data.query.redirects || [])]) alias[r.to] = r.from;
    for (const page of data.query.pages || []) {
      if (!page.extract) continue;
      let original = page.title;
      while (alias[original]) original = alias[original];
      cache[original] = { extract: shortIntro(page.extract), url: page.fullurl };
    }
    fs.writeFileSync(file, JSON.stringify(cache, null, 1));
  }
  return cache;
}

// Keep the first paragraph, at most ~4 sentences, for a short and friendly description.
function shortIntro(text) {
  const first =
    text.split("\n").find((p) => p.trim().length > 80 && !/for other uses|may refer to|not to be confused/i.test(p)) || text;
  const sentences = first.match(/[^.!?]+(?:[.!?]+["')\]]?|$)/g) || [first];
  let out = "";
  for (const s of sentences) {
    if (out.length > 380) break;
    out += s;
  }
  return out.trim();
}

// ── IMDb official dataset ─────────────────────────────────────────────────
async function loadImdbRatings(ids) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, "title.ratings.tsv.gz");
  const fresh = fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs < 24 * 3600 * 1000;
  if (!fresh) {
    console.log("↓ IMDb dataset title.ratings.tsv.gz");
    const res = await fetch("https://datasets.imdbws.com/title.ratings.tsv.gz", { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`IMDb dataset ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const want = new Set(ids);
  const map = {};
  const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()) });
  for await (const line of rl) {
    const tab = line.indexOf("\t");
    const id = line.slice(0, tab);
    if (want.has(id)) {
      const [, rating, votes] = line.split("\t");
      map[id] = { rating: Number(rating), votes: Number(votes) };
    }
  }
  return { map, date: new Date(fs.statSync(file).mtimeMs).toISOString().slice(0, 10) };
}

// ── TMDB (optional) ───────────────────────────────────────────────────────
async function tmdb(pathname, params = {}) {
  const u = new URL(`https://api.themoviedb.org/3${pathname}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const headers = {};
  if (TMDB_TOKEN) headers.Authorization = `Bearer ${TMDB_TOKEN}`;
  else u.searchParams.set("api_key", TMDB_KEY);
  return getJSON(u.toString(), headers);
}

async function tmdbMovie(tmdbId, imdbId, entry) {
  let id = tmdbId;
  if (!id && imdbId) {
    const f = await tmdb(`/find/${imdbId}`, { external_source: "imdb_id" });
    id = f?.movie_results?.[0]?.id || (entry.moods ? f?.tv_results?.[0]?.id : null);
  }
  if (!id && entry.moods) {
    const s = await tmdb("/search/movie", { query: entry.t, year: String(entry.y) });
    id = s?.results?.[0]?.id;
  }
  if (!id) return null;
  return tmdb(`/movie/${id}`, { append_to_response: "credits,videos,watch/providers", language: "en-US" });
}

// ── Discovery: Christmas films found automatically, beyond the curated list ──
// Two independent sources list Christmas films; IMDb votes decide what is notable enough.
const TODAY = new Date().toISOString().slice(0, 10);
const THIS_YEAR = Number(TODAY.slice(0, 4));
const RECENT_FROM = THIS_YEAR - 1; // last and this season: fewer votes so far, lower bar
const MIN_VOTES = 8000; // older films need a real audience on IMDb
const MIN_VOTES_RECENT = 400;
const MIN_TMDB_VOTES_RECENT = 40;
const MAX_DISCOVERED = 220;
const CHRISTMAS_WORDS = /christmas|xmas|x-mas|santa|noel|yule|holiday season|advent|nativity|mistletoe|reindeer|north pole|elves|elf\b/i;

// Wikidata: films whose genre is "Christmas film" or whose main subject is Christmas.
async function discoverWikidata() {
  const query = `SELECT ?item ?label ?imdb (MIN(?date) AS ?first) WHERE {
    { ?item wdt:P136 wd:Q28026639 } UNION { ?item wdt:P921 wd:Q19809 }
    ?item wdt:P345 ?imdb; wdt:P577 ?date.
    FILTER(STRSTARTS(?imdb, "tt"))
    OPTIONAL { ?item rdfs:label ?label FILTER(LANG(?label) = "en") }
  } GROUP BY ?item ?label ?imdb`;
  const res = await fetch("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { "User-Agent": UA, Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ query }),
  });
  if (!res.ok) throw new Error(`Wikidata discovery ${res.status}`);
  return (await res.json()).results.bindings.map((b) => ({
    qid: b.item.value.split("/").pop(),
    imdb: b.imdb.value,
    t: b.label?.value || null,
    date: b.first.value.slice(0, 10),
  }));
}

// TMDB: films tagged with Christmas keywords (christmas, santa claus, christmas eve, christmas party).
async function discoverTmdb() {
  const out = [];
  const run = async (params) => {
    for (let page = 1; page <= 30; page++) {
      const r = await tmdb("/discover/movie", {
        with_keywords: "207317|1991|260365|1441",
        include_adult: "false",
        "primary_release_date.lte": TODAY,
        sort_by: "vote_count.desc",
        page: String(page),
        ...params,
      });
      out.push(...(r?.results || []));
      if (!r || page >= r.total_pages) break;
    }
  };
  await run({ "vote_count.gte": "150" });
  await run({ "vote_count.gte": String(MIN_TMDB_VOTES_RECENT), "primary_release_date.gte": `${RECENT_FROM}-01-01` });
  const byId = new Map(out.map((m) => [m.id, m]));
  return [...byId.values()].map((m) => ({ tmdb: m.id, t: m.title, date: m.release_date, tmdbVotes: m.vote_count, overview: m.overview }));
}

async function discover(knownImdb) {
  const hasTmdb = Boolean(TMDB_TOKEN || TMDB_KEY);
  const [wd, tm] = await Promise.all([discoverWikidata(), hasTmdb ? discoverTmdb() : Promise.resolve([])]);
  console.log(`Discovery: ${wd.length} on Wikidata, ${tm.length} on TMDB`);

  // TMDB results carry no IMDb id: look them up (cached between runs).
  const idFile = path.join(CACHE_DIR, "tmdb-imdb-ids.json");
  const idCache = fs.existsSync(idFile) ? JSON.parse(fs.readFileSync(idFile, "utf8")) : {};
  for (const m of tm) {
    if (!(m.tmdb in idCache)) {
      const x = await tmdb(`/movie/${m.tmdb}/external_ids`);
      idCache[m.tmdb] = x?.imdb_id || null;
    }
    m.imdb = idCache[m.tmdb];
  }
  fs.writeFileSync(idFile, JSON.stringify(idCache));

  const byImdb = new Map();
  for (const w of wd) {
    const cur = byImdb.get(w.imdb) || { imdb: w.imdb, sources: new Set() };
    cur.qid ??= w.qid;
    cur.t ??= w.t;
    cur.date ??= w.date;
    cur.sources.add("Wikidata");
    byImdb.set(w.imdb, cur);
  }
  for (const m of tm.filter((m) => m.imdb)) {
    const cur = byImdb.get(m.imdb) || { imdb: m.imdb, sources: new Set() };
    cur.tmdb = m.tmdb;
    cur.t = m.t || cur.t; // TMDB has the English release title
    if (m.date) cur.date = m.date;
    cur.tmdbVotes = m.tmdbVotes;
    cur.text = `${m.t} ${m.overview || ""}`;
    cur.sources.add("TMDB");
    byImdb.set(m.imdb, cur);
  }

  const ratings = await loadImdbRatings([...byImdb.keys()]);
  const picked = [...byImdb.values()]
    .filter((c) => !knownImdb.has(c.imdb) && c.t && !/^Q\d+$/.test(c.t) && c.date && c.date <= TODAY)
    // Listed only by TMDB keywords: keep it when its own description is about Christmas.
    .filter((c) => c.sources.has("Wikidata") || CHRISTMAS_WORDS.test(c.text || ""))
    .map((c) => ({ ...c, year: Number(c.date.slice(0, 4)), votes: ratings.map[c.imdb]?.votes ?? 0 }))
    .filter((c) =>
      c.year >= RECENT_FROM
        ? c.votes >= MIN_VOTES_RECENT || (c.tmdbVotes ?? 0) >= MIN_TMDB_VOTES_RECENT
        : c.votes >= MIN_VOTES,
    )
    .sort((a, b) => b.votes - a.votes)
    .slice(0, MAX_DISCOVERED);
  console.log(`Discovery: ${picked.length} new films pass the bar (${picked.filter((p) => p.year >= RECENT_FROM).length} from ${RECENT_FROM}–${THIS_YEAR})`);
  return picked.map((c) => ({
    t: c.t,
    y: c.year,
    imdb: c.imdb,
    tmdb: c.tmdb ?? null,
    wd: c.qid ?? null,
    moods: null,
    tags: [],
    sources: [...c.sources],
  }));
}

// Moods for discovered films, from their genres (curated films keep the club's own).
function autoMoods(genres, year, rating) {
  const g = new Set(genres);
  const moods = new Set();
  if (g.has("Romance")) moods.add("romantic");
  if (g.has("Family") || g.has("Animation")) moods.add("family");
  if (g.has("Comedy")) moods.add("funny");
  if (g.has("Fantasy") || g.has("Animation")) moods.add("magical");
  if (g.has("Drama")) moods.add("emotional");
  if (g.has("Horror") || g.has("Thriller")) moods.add("dark");
  if (!moods.has("dark") && (g.has("Romance") || g.has("Family") || g.has("Comedy"))) moods.add("cozy");
  if (year < 1990 && (rating ?? 0) >= 7) moods.add("classic");
  if (!moods.size) moods.add("cozy");
  return [...moods].slice(0, 3);
}

// ── main ──────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Syncing ${CATALOG.length} catalog titles…`);
  console.log(`TMDB: ${TMDB_TOKEN || TMDB_KEY ? "on" : "off (no key)"} · OMDb: ${OMDB_KEY ? "on" : "off (no key)"}`);

  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const qidCacheFile = path.join(CACHE_DIR, "wikidata-ids.json");
  const qidCache = fs.existsSync(qidCacheFile) ? JSON.parse(fs.readFileSync(qidCacheFile, "utf8")) : {};
  for (const e of CATALOG.filter((e) => e.imdb && !qidCache[`${e.t}|${e.y}`])) {
    const r = await getJSON(`${WD}?action=query&list=search&format=json&srsearch=${encodeURIComponent(`haswbstatement:P345=${e.imdb}`)}`);
    const qid = r?.query?.search?.[0]?.title;
    const ent = qid && (await wdEntities([qid], "labels|claims"))[qid];
    if (ent && years(ent).some((y) => Math.abs(y - e.y) <= 1)) qidCache[`${e.t}|${e.y}`] = qid;
    else console.warn(`  ✗ ${e.imdb} does not match ${e.t} (${e.y})`);
  }
  const missing = CATALOG.filter((e) => !e.wd && !qidCache[`${e.t}|${e.y}`]);
  if (missing.length) Object.assign(qidCache, await sparqlResolve(missing));
  const resolved = [];
  for (const entry of CATALOG) {
    const key = `${entry.t}|${entry.y}`;
    const qid = entry.wd || qidCache[key] || (await findWikidata(entry));
    if (qid) qidCache[key] = qid;
    fs.writeFileSync(qidCacheFile, JSON.stringify(qidCache, null, 1));
    if (!qid) console.warn(`  ✗ no Wikidata match: ${entry.t} (${entry.y})`);
    resolved.push({ entry, qid });
  }

  for (const r of resolved) r.entry.sources = ["Club picks"];

  // Curated IMDb ids, so discovery skips what the club already lists.
  const curatedEnts = await wdEntities(resolved.filter((r) => r.qid).map((r) => r.qid), "claims");
  const knownImdb = new Set(Object.values(curatedEnts).map((e) => claimStr(e, "P345")).filter(Boolean));
  for (const r of resolved) if (r.entry.imdb) knownImdb.add(r.entry.imdb);
  const knownQids = new Set(resolved.map((r) => r.qid).filter(Boolean));
  for (const entry of await discover(knownImdb)) {
    if (entry.wd && knownQids.has(entry.wd)) continue;
    resolved.push({ entry, qid: entry.wd });
  }

  const ents = await wdEntities(resolved.filter((r) => r.qid).map((r) => r.qid));

  // Collect referenced items so we can label them in one pass.
  const refIds = new Set();
  for (const e of Object.values(ents)) {
    for (const p of ["P57", "P495", "P136", "P31"]) claimIds(e, p).forEach((id) => refIds.add(id));
    claimIds(e, "P161").slice(0, 8).forEach((id) => refIds.add(id));
    for (const c of e.claims?.P444 || []) for (const q of c.qualifiers?.P459 || []) refIds.add(q.datavalue?.value?.id);
  }
  refIds.delete(undefined);
  const labels = {};
  const labelEnts = await wdEntities([...refIds], "labels");
  for (const [id, e] of Object.entries(labelEnts)) labels[id] = e.labels?.en?.value;

  const imdbIds = [
    ...Object.values(ents).map((e) => claimStr(e, "P345")),
    ...resolved.map((r) => r.entry.imdb),
  ].filter(Boolean);
  const imdb = await loadImdbRatings(imdbIds);

  const wikiIntros = await wikipediaIntros(Object.values(ents).map((e) => e.sitelinks?.enwiki?.title).filter(Boolean));

  const movies = [];
  const usedSlugs = new Set();
  for (const { entry, qid } of resolved) {
    const e = qid ? ents[qid] : null;
    const imdbId = (e ? claimStr(e, "P345") : null) || entry.imdb || null;
    const tmdbId = entry.tmdb || (e ? claimStr(e, "P4947") : null);
    const enwiki = e?.sitelinks?.enwiki?.title;

    let slug = slugify(entry.t);
    if (usedSlugs.has(slug) || resolved.filter((r) => slugify(r.entry.t) === slug).length > 1) slug = `${slug}-${entry.y}`;
    usedSlugs.add(slug);

    // Wikidata facts
    const titleClaim = e?.claims?.P1476?.find((c) => c.mainsnak.datavalue)?.mainsnak.datavalue.value;
    const durations = (e?.claims?.P2047 || [])
      .map((c) => c.mainsnak.datavalue?.value)
      .filter((v) => v && v.unit.endsWith("Q7727"))
      .map((v) => Math.round(Number(v.amount)));
    const typeLabels = claimIds(e || {}, "P31").map((id) => labels[id] || "");
    const genreLabels = claimIds(e || {}, "P136").map((id) => labels[id] || "");

    // Rotten Tomatoes recorded on Wikidata (latest by point in time)
    const rtClaims = (e?.claims?.P444 || [])
      .filter((c) => c.qualifiers?.P447?.some((q) => q.datavalue?.value?.id === RT))
      .map((c) => ({
        value: String(c.mainsnak.datavalue?.value || ""),
        method: labels[c.qualifiers?.P459?.[0]?.datavalue?.value?.id] || "",
        date: c.qualifiers?.P585?.[0]?.datavalue?.value?.time?.slice(1, 11) || "",
      }))
      .filter((c) => /^\d+%$/.test(c.value))
      .sort((a, b) => b.date.localeCompare(a.date));
    const rtAudience = rtClaims.find((c) => /audience/i.test(c.method));
    const rtCritics = rtClaims.find((c) => !/audience/i.test(c.method));

    const wiki = enwiki ? wikiIntros[enwiki] : null;

    // TMDB enrichment
    let t = null;
    if (TMDB_TOKEN || TMDB_KEY) {
      try {
        t = await tmdbMovie(tmdbId, imdbId, entry);
      } catch (err) {
        console.warn(`  ! TMDB ${entry.t}: ${err.message}`);
      }
    }

    // A discovered title must be a film TMDB knows (not a TV episode or a series).
    if (!entry.moods && (!t || !t.id)) {
      console.warn(`  – skipped ${entry.t} (${entry.y}): not a film on TMDB`);
      continue;
    }

    // OMDb enrichment
    let o = null;
    if (OMDB_KEY && imdbId) {
      try {
        o = await getJSON(`https://www.omdbapi.com/?i=${imdbId}&apikey=${OMDB_KEY}`);
      } catch (err) {
        console.warn(`  ! OMDb ${entry.t}: ${err.message}`);
      }
    }
    const omdbRT = o?.Ratings?.find((r) => r.Source === "Rotten Tomatoes")?.Value;

    const genres = new Set();
    const addGenre = (label) => {
      const l = label.toLowerCase();
      if (/comed|comedy/.test(l)) genres.add("Comedy");
      if (/roman/.test(l)) genres.add("Romance");
      if (/family|children/.test(l)) genres.add("Family");
      if (/animat|cartoon|stop-motion/.test(l)) genres.add("Animation");
      if (/fantasy|supernatural/.test(l)) genres.add("Fantasy");
      if (/drama/.test(l)) genres.add("Drama");
      if (/adventure/.test(l)) genres.add("Adventure");
      if (/thriller|crime|heist|noir/.test(l)) genres.add("Thriller");
      if (/action/.test(l) && !/thriller/.test(l)) genres.add("Adventure");
      if (/horror|slasher/.test(l)) genres.add("Horror");
      if (/musical/.test(l)) genres.add("Musical");
    };
    if (t?.genres?.length) t.genres.forEach((g) => addGenre(g.name));
    genreLabels.forEach(addGenre);
    typeLabels.forEach((l) => /animat/i.test(l) && genres.add("Animation"));

    const trailer = t?.videos?.results
      ?.filter((v) => v.site === "YouTube" && v.type === "Trailer")
      .sort((a, b) => Number(b.official) - Number(a.official))[0];
    const prov = t?.["watch/providers"]?.results?.[REGION] || null;
    const mapProv = (list) => (list || []).map((p) => ({ name: p.provider_name, logo: `https://image.tmdb.org/t/p/w92${p.logo_path}` }));

    const r = imdbId ? imdb.map[imdbId] : null;
    const runtime = t?.runtime || durations[0] || (o?.Runtime && parseInt(o.Runtime)) || null;
    const directors = t?.credits?.crew?.filter((c) => c.job === "Director").map((c) => c.name) ||
      claimIds(e || {}, "P57").map((id) => labels[id]).filter(Boolean);
    const cast = t?.credits?.cast?.slice(0, 8).map((c) => c.name) ||
      claimIds(e || {}, "P161").slice(0, 8).map((id) => labels[id]).filter(Boolean);

    movies.push({
      id: slug,
      title: entry.t,
      originalTitle: t?.original_title || titleClaim?.text || entry.t,
      year: entry.y,
      runtime,
      countries: t?.production_countries?.length
        ? t.production_countries.map((c) => c.name.replace("United States of America", "United States"))
        : claimIds(e || {}, "P495").map((id) => labels[id]).filter(Boolean),
      genres: [...genres],
      directors: directors?.length ? directors : [],
      cast: cast?.length ? cast : [],
      overview: t?.overview || wiki?.extract || null,
      overviewSource: t?.overview ? "TMDB" : wiki?.extract ? "Wikipedia" : null,
      tagline: t?.tagline || null,
      imdbId,
      imdbRating: r?.rating ?? null,
      imdbVotes: r?.votes ?? null,
      rtTomatometer: omdbRT || rtCritics?.value || null,
      rtAudience: rtAudience?.value || null,
      rtSource: omdbRT ? "OMDb" : rtCritics || rtAudience ? `Wikidata${rtCritics?.date ? `, ${rtCritics.date}` : ""}` : null,
      tmdbId: t?.id || (tmdbId ? Number(tmdbId) : null),
      wikidataId: qid,
      wikipediaUrl: wiki?.url || null,
      poster: t?.poster_path ? `https://image.tmdb.org/t/p/w500${t.poster_path}` : null,
      backdrop: t?.backdrop_path ? `https://image.tmdb.org/t/p/w1280${t.backdrop_path}` : null,
      trailerKey: trailer?.key || null,
      providers: prov
        ? { region: REGION, link: prov.link, stream: mapProv(prov.flatrate), rent: mapProv(prov.rent), buy: mapProv(prov.buy) }
        : null,
      moods: entry.moods || autoMoods([...genres], entry.y, r?.rating),
      tags: entry.tags || [],
      sources: [...new Set([...(entry.sources || []), ...(e ? ["Wikidata"] : []), ...(t ? ["TMDB"] : []), ...(r ? ["IMDb"] : [])])],
    });
    process.stdout.write(`  ✓ ${entry.t} (${entry.y}) ${imdbId || "—"} IMDb ${r?.rating ?? "N/A"}\n`);
  }

  const payload = {
    syncedAt: new Date().toISOString(),
    imdbDatasetDate: imdb.date,
    sources: { tmdb: Boolean(TMDB_TOKEN || TMDB_KEY), omdb: Boolean(OMDB_KEY), watchRegion: REGION },
    movies,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 1)}\n`);
  const miss = movies.filter((m) => !m.imdbId).map((m) => `${m.title} (${m.year})`);
  console.log(`\nWrote ${movies.length} movies → ${path.relative(ROOT, OUT)}`);
  if (miss.length) console.log(`Unresolved (check catalog title/year): ${miss.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
