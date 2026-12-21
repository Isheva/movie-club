import Link from "next/link";
import { DATA } from "@/lib/movies";
import { Garland, SnowHills } from "./Decor";

export default function Footer() {
  const synced = new Date(DATA.syncedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <footer className="relative mb-24 mt-20 bg-gradient-to-b from-transparent via-ink/40 to-ink/70 xl:mb-0">
      <SnowHills className="absolute inset-x-0 -top-16 h-16" />
      <Garland count={26} className="h-8" />
      <div className="container-x grid gap-8 py-10 text-sm text-cream-300/70 md:grid-cols-3">
        <div>
          <div className="font-display text-xl text-cream-50">Christmas Movie Club</div>
          <div className="script text-2xl">Merry Christmas & happy watching</div>
          <p className="mt-2 max-w-xs">Your digital home for Christmas movie season — discover, plan, watch and remember.</p>
        </div>
        <div className="space-y-1.5">
          <div className="eyebrow mb-3">Data sources</div>
          <p>
            IMDb ratings from the official{" "}
            <a className="text-cream-100 underline-offset-2 hover:underline" href="https://developer.imdb.com/non-commercial-datasets/" target="_blank" rel="noreferrer">
              IMDb non-commercial dataset
            </a>{" "}
            ({DATA.imdbDatasetDate}).
          </p>
          <p>
            Credits, countries &amp; Rotten Tomatoes scores from{" "}
            <a className="text-cream-100 underline-offset-2 hover:underline" href="https://www.wikidata.org" target="_blank" rel="noreferrer">
              Wikidata
            </a>
            {DATA.sources.omdb && " and OMDb"}. Descriptions from Wikipedia (CC BY-SA)
            {DATA.sources.tmdb && " and TMDB"}.
          </p>
          {DATA.sources.tmdb && <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>}
          <p>Catalog synced {synced}.</p>
        </div>
        <div className="space-y-1.5">
          <div className="eyebrow mb-3">Club</div>
          <Link className="block hover:text-cream-50" href="/top-10/">Top 10 Christmas Movies</Link>
          <Link className="block hover:text-cream-50" href="/hidden-gems/">Hidden Gems</Link>
          <Link className="block hover:text-cream-50" href="/experience/">My Christmas Experience</Link>
          <Link className="block hover:text-cream-50" href="/install/">Install the app</Link>
        </div>
      </div>
    </footer>
  );
}
