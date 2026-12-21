# 🎄 Christmas Movie Club

An installable website (PWA) for discovering, planning and remembering Christmas movies: a filterable catalog of 112 films from 1940 to today, an Advent Calendar, Surprise Me!, Christmas Movie Night, the 24 Days of Christmas Movies challenge, a Watchlist, a personal Movie Diary with stats, and a "My Christmas Experience" page that ties it all together.

**Stack:** Next.js 15 (static export) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide Icons · Zustand (LocalStorage) · hand-written service worker.

## 100% free

The project uses no paid service, trial, subscription or premium component. There is no server and no database: the site is static files, and personal data stays in the browser.

| Part | What it uses | Cost and free-plan limits |
|---|---|---|
| Code | Next.js, React, Tailwind, Framer Motion, Lucide, Zustand, sharp, serve | Open source (MIT / ISC / Apache-2.0) |
| Fonts | Fraunces, Manrope (Google Fonts, bundled at build time) | Free, SIL Open Font License |
| Hosting | Vercel Hobby or Netlify Free | Free. Vercel Hobby is for personal, non-commercial use, with about 100 GB of traffic a month; no credit card is needed, so going over a limit can pause the site but can never bill you. Netlify Free has similar monthly limits. A static site this size uses a tiny fraction of them. |
| Domain | `*.vercel.app` or `*.netlify.app` subdomain | Free. A custom `.com` would cost money, so it isn't used. |
| Personal data | LocalStorage in the browser | Free, about 5 MB per site; the whole diary of a season takes a few KB. Data lives on one device and is lost if the browser's site data is cleared. |
| Offline | Service worker + Cache Storage | Free, built into the browser |
| IMDb ratings | IMDb non-commercial dataset | Free for personal, non-commercial use |
| Facts, Rotten Tomatoes | Wikidata (CC0), Wikipedia (CC BY-SA) | Free, no key |
| Posters, trailers, Where to Watch (optional) | TMDB API | Free key for non-commercial use. Terms: show the TMDB attribution (already in the footer) and don't sell the data. One `npm run sync` makes about 120 requests. |
| Fresher Rotten Tomatoes (optional) | OMDb API | Free key, 1,000 requests a day. A sync uses about 112. Never needed: Wikidata scores are used without it. |
| Trailers | YouTube embed (youtube-nocookie.com) | Free |

The API keys are only used by `npm run sync` on your own computer; the website never calls a paid or keyed API, so visitors can never generate costs.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev          # http://localhost:3000 (no service worker in dev)
```

Production build, the way it runs online (with the service worker and offline cache):

```bash
npm run build        # writes the static site to out/ and generates out/sw.js
npm start            # serves out/ on http://localhost:3000
```

## Where the data comes from

The catalog is real data, synced by `npm run sync` (a Node script, so API keys never reach the browser) into `src/data/movies.json`, which is committed:

| Data | Source | Key needed |
|---|---|---|
| IMDb rating + number of votes | Official [IMDb non-commercial dataset](https://developer.imdb.com/non-commercial-datasets/) | no |
| Director, cast, country, runtime, genres, original title, IMDb/TMDB ids | [Wikidata](https://www.wikidata.org) | no |
| Rotten Tomatoes Tomatometer / Audience Score | Wikidata (with date), or OMDb when a key is set | optional |
| Description | Wikipedia summary (CC BY-SA, credited on the page), or TMDB | no |
| Posters, backdrops, ordered cast, YouTube trailer, Where to Watch | TMDB (JustWatch data) | **TMDB key** |

When a value isn't available from any source the app shows **N/A**; nothing is invented. Without a TMDB key, movies show a designed placeholder poster and a "Search the trailer on YouTube" / JustWatch link.

The list of titles, and the club's own moods and "hidden gem" tags, live in `data/catalog.mjs`. Add a title there and run `npm run sync`.

### Turning on posters, trailers and streaming info

1. Create a free TMDB account → Settings → API → copy the **API Read Access Token**.
2. Optional: get a free OMDb key at <https://www.omdbapi.com/apikey.aspx> for fresher Rotten Tomatoes scores.
3. `cp .env.example .env.local` and fill in `TMDB_READ_TOKEN` (and `OMDB_API_KEY`, `WATCH_REGION`).
4. `npm run sync`, then commit the updated `src/data/movies.json`.

`.env*` files are git-ignored. The keys are only read by the sync script on your machine; the website itself contains no keys.

## Publish online (Vercel, free)

1. Push this folder to a new GitHub repository:
   ```bash
   git add -A && git commit -m "Christmas Movie Club"
   gh repo create christmas-movie-club --private --source=. --push
   ```
2. Go to <https://vercel.com/new>, sign in with GitHub and import the repository. Vercel detects Next.js; keep the defaults and press **Deploy**.
3. After about a minute you get a URL like `https://christmas-movie-club.vercel.app`. Every `git push` redeploys.

Or straight from the terminal, without GitHub: `npx vercel` (log in when asked), then `npx vercel --prod`.

Netlify works too (`netlify.toml` is included: build `npm run build`, publish `out`). Any static host works, because `out/` is a plain static site; it must be served over HTTPS for installation and the service worker.

## Install on a phone

- **iPhone (Safari):** open the URL → Share button → **Add to Home Screen** → Add.
- **Android (Chrome):** open the URL → tap **Install app** on the banner, or ⋮ menu → **Install app / Add to Home screen**.

The app opens full-screen from its icon, with its own splash screen. The `/install` page in the app shows the same steps and an Install button where the browser supports it.

## Project structure

```
data/catalog.mjs            editorial list: titles, years, moods, tags
scripts/sync-movies.mjs     real-data sync → src/data/movies.json
scripts/generate-icons.mjs  app icons + iOS splash screens → public/
scripts/build-sw.mjs        post-build: writes out/sw.js with the precache list
src/app/                    pages (home, movies, movie/[id], advent, surprise, movie-night,
                            challenge, watchlist, diary, experience, top-10, hidden-gems, install)
src/components/             UI building blocks
src/lib/                    data helpers, store (LocalStorage), stats, advent and movie-night logic
```
