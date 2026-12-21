import { BookHeart, CalendarHeart, Popcorn, Sparkles } from "lucide-react";
import Link from "next/link";
import { HangingBaubles, SnowHills, Sprig } from "@/components/Decor";
import { MovieRail } from "@/components/MovieCard";
import { SectionHead } from "@/components/Section";
import { AdventTeaser, Featured, HeroSearch, MovieOfTheDay, WatchlistRail, WatchedThisYear } from "@/components/home/HomeClient";
import { MOODS, classics, hiddenGems, newDiscoveries, popular, topTen } from "@/lib/movies";

const FEATURES = [
  {
    href: "/movie-night/",
    icon: Popcorn,
    emoji: "🍿",
    tone: "from-berry-600/90 via-berry-800/90 to-berry-900",
    title: "Christmas Movie Night",
    text: "A themed programme of 2–5 films, with total runtime and a cozy invitation.",
  },
  {
    href: "/challenge/",
    icon: CalendarHeart,
    emoji: "🗓️",
    tone: "from-pine-500/90 via-pine-700/90 to-pine-900",
    title: "24 Days of Christmas Movies",
    text: "One film a day until Christmas Eve. Track it, finish it, celebrate it.",
  },
  {
    href: "/diary/",
    icon: BookHeart,
    emoji: "📖",
    tone: "from-[#7a5a2a] via-[#4d3817] to-[#2a1e0c]",
    title: "My Christmas Movie Diary",
    text: "A scrapbook of every film you watched, with ratings, moods and memories.",
  },
  {
    href: "/surprise/",
    icon: Sparkles,
    emoji: "🎁",
    tone: "from-[#2b4a6b] via-[#1a2c44] to-[#0b1624]",
    title: "Surprise Me!",
    text: "Can't decide? Let the club pick — by mood, rating or tonight's vibe.",
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <HangingBaubles className="absolute right-[4%] top-0 z-10 hidden lg:flex" />
        <div className="container-x relative z-10 grid grid-cols-1 items-center gap-10 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-28 lg:pt-24 [&>*]:min-w-0">
          <div>
            <div className="script -rotate-2 text-[34px] leading-none sm:text-[44px]">Merry movie season</div>
            <div className="eyebrow mb-4 mt-2 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-400/60" /> Christmas Movie Club
            </div>
            <h1 className="h-display text-[46px] leading-[0.96] sm:text-[72px] lg:text-[84px]">
              Your Christmas <em className="gold-text not-italic">Movie</em> Destination
            </h1>
            <p className="mt-5 max-w-md text-lg text-cream-100">
              Find your next Christmas movie. <span className="text-cream-300">Grab the cocoa — we&apos;ll do the picking.</span>
            </p>
            <HeroSearch />
            <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {MOODS.map((m) => (
                <Link key={m.id} href={`/movies/?mood=${m.id}`} className="chip">
                  <span>{m.emoji}</span>
                  {m.label}
                </Link>
              ))}
            </div>
          </div>
          <Featured />
        </div>
        <Sprig className="pointer-events-none absolute -left-6 bottom-10 z-10 hidden w-56 rotate-[20deg] opacity-70 lg:block" />
        <SnowHills className="absolute inset-x-0 bottom-0 z-[5] h-14 sm:h-20" />
      </section>

      <div className="container-x space-y-16">
        <AdventTeaser />

        <section>
          <SectionHead eyebrow="Most watched on IMDb" title="Popular Christmas Movies" href="/movies/?sort=popularity" />
          <MovieRail movies={popular()} />
        </section>

        <MovieOfTheDay />

        <section>
          <SectionHead eyebrow="2019 – today" title="New Christmas Discoveries" href="/movies/?sort=newest" />
          <MovieRail movies={newDiscoveries()} />
        </section>

        <section>
          <SectionHead eyebrow="Timeless" title="Christmas Classics" href="/movies/?mood=classic" />
          <MovieRail movies={classics()} />
        </section>

        <WatchlistRail />

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className="panel group relative overflow-hidden transition duration-200 hover:-translate-y-1 hover:-rotate-[0.6deg]">
              <div className={`relative m-2 mb-0 grid h-28 place-items-center overflow-hidden rounded-[16px] bg-gradient-to-br ${f.tone}`}>
                <div className="pointer-events-none absolute inset-y-0 left-[18%] w-2.5 bg-gold-100/80" />
                <div className="pointer-events-none absolute inset-x-0 top-[58%] h-2.5 bg-gold-100/80" />
                <span className="relative text-[54px] leading-none drop-shadow-md transition duration-300 group-hover:rotate-6 group-hover:scale-110">{f.emoji}</span>
              </div>
              <div className="p-5 pt-4">
                <div className="flex items-center gap-2 text-berry-600">
                  <f.icon size={16} />
                  <span className="eyebrow">Open</span>
                </div>
                <div className="mt-1.5 font-display text-[21px] font-semibold leading-tight text-cream-50">{f.title}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-cream-300">{f.text}</p>
              </div>
            </Link>
          ))}
        </section>

        <section>
          <SectionHead eyebrow="Ranked by IMDb weighted rating" title="Top 10 Christmas Movies" href="/top-10/" />
          <MovieRail movies={topTen()} ranked />
        </section>

        <section>
          <SectionHead eyebrow="Underrated & international" title="Hidden Gems" href="/hidden-gems/" />
          <MovieRail movies={hiddenGems().slice(0, 14)} />
        </section>

        <WatchedThisYear />
      </div>
    </>
  );
}
