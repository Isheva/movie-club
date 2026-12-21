import { BookHeart, CalendarHeart, Popcorn, Sparkles } from "lucide-react";
import Link from "next/link";
import { HangingBaubles, SnowHills } from "@/components/Decor";
import { CocoaMug, SleighMoon, Snowman } from "@/components/Illustrations";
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
              <span className="h-px w-8 bg-berry-600/50" /> Christmas Movie Club
            </div>
            <h1 className="h-display text-[46px] leading-[0.96] sm:text-[72px] lg:text-[84px]">
              Your Christmas{" "}
              <em className="gold-text relative not-italic">
                Movie
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-[0.22em] w-full text-berry-600" aria-hidden>
                  <path d="M4 16 C 60 4, 120 22, 180 10 S 270 6, 296 14" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </em>{" "}
              Destination
            </h1>
            <p className="mt-5 max-w-md text-lg text-cream-100">
              Find your next Christmas movie. <span className="text-cream-300">Grab the cocoa — we&apos;ll do the picking.</span>
            </p>
            <HeroSearch />
            <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {MOODS.map((m) => (
                <Link key={m.id} href={`/movies/?mood=${m.id}`} className="chip tag">
                  <span>{m.emoji}</span>
                  {m.label}
                </Link>
              ))}
            </div>
          </div>
          <Featured />
        </div>
        <CocoaMug className="pointer-events-none absolute bottom-6 left-[2%] z-10 hidden w-28 -rotate-6 xl:block" />
        <SleighMoon className="pointer-events-none absolute left-[36%] top-6 z-0 hidden w-72 opacity-90 xl:block" />
        <Snowman className="pointer-events-none absolute bottom-3 right-[3%] z-[6] hidden w-28 xl:block" />
        <SnowHills className="absolute inset-x-0 bottom-0 z-[5] h-14 sm:h-20" />
      </section>

      <div className="container-x space-y-16">
        <AdventTeaser />

        <section>
          <SectionHead eyebrow="Most watched on IMDb" title="Popular Christmas Movies" art="popcorn" href="/movies/?sort=popularity" />
          <MovieRail ids={popular().map((m) => m.id)} />
        </section>

        <MovieOfTheDay />

        <section>
          <SectionHead eyebrow="2019 – today" title="New Christmas Discoveries" art="gingerbread" href="/movies/?sort=newest" />
          <MovieRail ids={newDiscoveries().map((m) => m.id)} />
        </section>

        <section>
          <SectionHead eyebrow="Timeless" title="Christmas Classics" art="tv" href="/movies/?mood=classic" />
          <MovieRail ids={classics().map((m) => m.id)} />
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

      </div>

      <section className="on-dark tartan relative mt-20 py-16 sm:py-20">
        <div className="edge-top" />
        <div className="container-x">
          <div className="mx-auto mb-8 max-w-xl rounded-[14px] border-2 border-gold-200/70 bg-berry-900/90 p-2 shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]">
            <div className="bulbs h-4 rounded-t-[8px]" />
            <div className="px-4 py-3 text-center">
              <div className="script text-[26px] leading-none">Now showing</div>
              <h2 className="h-display mt-1 text-[30px] uppercase leading-none tracking-[0.08em] sm:text-[40px]">Top 10 Christmas Movies</h2>
              <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.3em] text-gold-200/80">Ranked by IMDb weighted rating</div>
            </div>
            <div className="bulbs h-4 rounded-b-[8px]" />
          </div>
          <MovieRail ids={topTen().map((m) => m.id)} ranked />
          <div className="mt-2 text-center">
            <Link href="/top-10/" className="btn-ghost">
              See the full Top 10
            </Link>
          </div>
        </div>
        <div className="edge-bottom" />
      </section>

      <div className="container-x mt-16 space-y-16">
        <WatchedThisYear />
      </div>

      <section className="on-dark wrapping relative mt-20 py-16 sm:py-20">
        <div className="edge-top" />
        <div className="container-x">
          <SectionHead eyebrow="Underrated & international" title="Hidden Gems" art="globe" href="/hidden-gems/" />
          <MovieRail ids={hiddenGems().slice(0, 14).map((m) => m.id)} />
        </div>
        <div className="edge-bottom" />
      </section>

    </>
  );
}
