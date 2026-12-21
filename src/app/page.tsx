import { BookHeart, CalendarHeart, Popcorn, Sparkles } from "lucide-react";
import Link from "next/link";
import { HangingBaubles, SnowHills, Sprig } from "@/components/Decor";
import Poster from "@/components/Poster";
import { MovieRail } from "@/components/MovieCard";
import { SectionHead } from "@/components/Section";
import { AdventTeaser, Featured, HeroSearch, MovieOfTheDay, WatchlistRail, WatchedThisYear } from "@/components/home/HomeClient";
import { MOODS, MOVIES, classics, hiddenGems, newDiscoveries, popular, topTen, weightedRating } from "@/lib/movies";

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

const WALL = [...MOVIES].sort((a, b) => weightedRating(b) - weightedRating(a)).slice(0, 24);

function PosterWall() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -left-[10%] -top-[20%] grid w-[130%] rotate-[-8deg] grid-cols-4 gap-3 opacity-[0.4] sm:grid-cols-6 lg:grid-cols-8">
        {WALL.map((m, i) => (
          <div key={m.id} className={i % 2 ? "translate-y-10" : ""}>
            <Poster movie={m} compact className="rounded-xl" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_40%,rgba(124,22,39,.72),rgba(124,22,39,.9))]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#a8213a] to-transparent" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <PosterWall />
        <HangingBaubles className="absolute right-[4%] top-0 z-10 hidden lg:flex" />
        <div className="container-x relative z-10 grid grid-cols-1 items-center gap-10 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-28 lg:pt-24 [&>*]:min-w-0">
          <div>
            <div className="script text-[30px] leading-none sm:text-[38px]">Merry movie season</div>
            <div className="eyebrow mb-4 mt-2 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-400/60" /> Christmas Movie Club
            </div>
            <h1 className="h-display text-[46px] leading-[0.96] drop-shadow-[0_6px_30px_rgba(0,0,0,.6)] sm:text-[72px] lg:text-[84px]">
              Your Christmas <em className="gold-text not-italic">Movie</em> Destination
            </h1>
            <p className="mt-5 max-w-md text-lg text-cream-100/90">
              Find your next Christmas movie. <span className="text-cream-300/70">Grab the cocoa — we&apos;ll do the picking.</span>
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
        <SnowHills className="absolute inset-x-0 bottom-0 z-[5] h-16 sm:h-24" />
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
            <Link
              key={f.href}
              href={f.href}
              className={`group relative overflow-hidden rounded-3xl border border-gold-400/25 bg-gradient-to-br ${f.tone} p-6 shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-gold-300/60 hover:shadow-[0_24px_50px_-20px_rgba(226,192,122,.45)]`}
            >
              {/* gift ribbon */}
              <div className="pointer-events-none absolute inset-y-0 right-10 w-3 bg-gradient-to-b from-gold-200/70 via-gold-400/50 to-gold-600/40" />
              <div className="pointer-events-none absolute inset-x-0 top-14 h-3 bg-gradient-to-r from-gold-200/60 via-gold-400/45 to-gold-600/30" />
              <div className="pointer-events-none absolute -right-2 top-8 text-[64px] leading-none opacity-90 drop-shadow-lg transition duration-500 group-hover:rotate-12 group-hover:scale-110">
                {f.emoji}
              </div>
              <f.icon className="relative mb-12 text-gold-200" size={26} />
              <div className="relative font-display text-[22px] leading-tight text-cream-50">{f.title}</div>
              <p className="relative mt-2 text-sm leading-relaxed text-cream-100/80">{f.text}</p>
              <div className="relative mt-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-gold-300 transition group-hover:tracking-[0.28em]">
                Open →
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
