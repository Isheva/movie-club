import Link from "next/link";
import { DATA } from "@/lib/movies";
import { Garland, SnowHills } from "./Decor";

export default function Footer() {
  const synced = new Date(DATA.syncedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <footer className="relative mb-24 mt-20 border-t border-cream-50/10 bg-paper-200/60 xl:mb-0">
      <SnowHills className="absolute inset-x-0 -top-16 h-16" />
      <Garland count={26} className="h-8" />
      <div className="container-x grid gap-8 py-10 text-sm text-cream-300 md:grid-cols-3 md:items-start">
        <div className="relative -rotate-1 rounded-[4px] bg-paper-50 p-5 pr-24 shadow-card ring-1 ring-cream-50/10">
          {/* postage stamp */}
          <div className="absolute right-4 top-4 rotate-3 bg-paper-50 p-1 shadow-sm [background-image:radial-gradient(circle,#faf4e8_2px,transparent_2.5px)] [background-size:8px_8px] [background-position:-4px_-4px]">
            <div className="grid h-16 w-14 place-items-center bg-berry-600 text-center">
              <span className="text-2xl leading-none">🎄</span>
              <span className="-mt-2 text-[8px] font-bold uppercase tracking-wider text-paper-50">25¢</span>
            </div>
          </div>
          <div className="script text-[28px] leading-none">Merry Christmas</div>
          <div className="mt-1 text-[13px] text-cream-300">&amp; happy watching</div>
          <div className="mt-4 space-y-3 text-[13px]">
            <div className="flex items-end gap-2 border-b border-dashed border-cream-50/30 pb-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-berry-600">To</span>
              <span className="font-display italic text-cream-50">you, the movie lover</span>
            </div>
            <div className="flex items-end gap-2 border-b border-dashed border-cream-50/30 pb-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-berry-600">From</span>
              <span className="font-display italic text-cream-50">the Christmas Movie Club</span>
            </div>
          </div>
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
          <p>
            Films come from the club&apos;s own picks plus Christmas films listed on Wikidata and TMDB. Catalog synced {synced}.
          </p>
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
