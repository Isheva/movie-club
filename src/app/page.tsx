import { BookHeart, CalendarHeart, Popcorn, Sparkles } from "lucide-react";
import Link from "next/link";
import { Sprig } from "@/components/Decor";
import { MovieRail } from "@/components/MovieCard";
import { SectionHead } from "@/components/Section";
import { AdventTeaser, Featured, HeroSearch, MovieOfTheDay, WatchlistRail, WatchedThisYear } from "@/components/home/HomeClient";
import { MOODS, classics, hiddenGems, newDiscoveries, popular, topTen } from "@/lib/movies";

const FEATURES = [
  { href: "/movie-night/", icon: Popcorn, title: "Christmas Movie Night", text: "A themed programme of 2–5 films, with total runtime and a cozy invitation." },
  { href: "/challenge/", icon: CalendarHeart, title: "24 Days of Christmas Movies", text: "One film a day until Christmas Eve. Track it, finish it, celebrate it." },
  { href: "/diary/", icon: BookHeart, title: "My Christmas Movie Diary", text: "A scrapbook of every film you watched, with ratings, moods and memories." },
  { href: "/surprise/", icon: Sparkles, title: "Surprise Me!", text: "Can't decide? Let the club pick — by mood, rating or tonight's vibe." },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="container-x grid grid-cols-1 items-center gap-10 pb-10 pt-8 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-16 [&>*]:min-w-0">
          <div>
            <div className="eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-400/60" /> Christmas Movie Club
            </div>
            <h1 className="h-display text-[44px] leading-[0.98] sm:text-[68px] lg:text-[78px]">
              Your Christmas <em className="gold-text not-italic">Movie</em> Destination
            </h1>
            <p className="mt-5 max-w-md text-lg text-cream-200/80">Find your next Christmas movie.</p>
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
        <Sprig className="pointer-events-none absolute -right-6 top-6 hidden w-56 rotate-[200deg] opacity-60 lg:block" />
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
              className="panel group relative overflow-hidden p-6 transition hover:-translate-y-1 hover:border-gold-400/40 hover:shadow-glow"
            >
              <f.icon className="mb-6 text-gold-400 transition group-hover:scale-110" size={28} />
              <div className="font-display text-xl text-cream-50">{f.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-cream-300/80">{f.text}</p>
              <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-berry-600/20 blur-2xl transition group-hover:bg-gold-400/20" />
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
