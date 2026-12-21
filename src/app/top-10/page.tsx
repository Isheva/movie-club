import Link from "next/link";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { PageHero } from "@/components/Section";
import { WatchlistButton } from "@/components/MovieActions";
import { formatRuntime, topTen } from "@/lib/movies";

export const metadata = { title: "Top 10 Christmas Movies" };

export default function TopTen() {
  const list = topTen();
  return (
    <>
      <PageHero eyebrow="The club's ranking" art="star" title={<>Top 10 <span className="gold-text">Christmas Movies</span></>}>
        Ranked by an IMDb-style weighted rating: the IMDb score, balanced by how many people voted, so a handful of fans can&apos;t push a film to the
        top.
      </PageHero>
      <ol className="container-x space-y-4">
        {list.map((m, i) => (
          <li key={m.id} className="panel group grid grid-cols-[auto_80px_1fr] items-center gap-4 p-3 sm:grid-cols-[90px_110px_1fr_auto] sm:gap-6 sm:p-4">
            <div className="w-10 text-center font-display text-[44px] leading-none text-gold-400 sm:w-auto sm:text-[72px]">{i + 1}</div>
            <Link href={`/movie/${m.id}/`}>
              <Poster movie={m} compact className="rounded-xl transition group-hover:shadow-glow" />
            </Link>
            <div className="min-w-0">
              <Link href={`/movie/${m.id}/`} className="font-display text-xl text-cream-50 hover:text-gold-300 sm:text-2xl">
                {m.title}
              </Link>
              <div className="text-sm text-cream-300/70">
                {m.year} · {formatRuntime(m.runtime)} · {m.directors[0] ?? ""}
              </div>
              <div className="mt-2 flex gap-4">
                <ImdbBadge movie={m} showVotes />
                <RtBadge movie={m} />
              </div>
              <p className="mt-2 line-clamp-2 hidden text-sm text-cream-200/75 sm:block">{m.overview}</p>
            </div>
            <div className="col-span-3 sm:col-span-1">
              <WatchlistButton movie={m} variant="full" />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
