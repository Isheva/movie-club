import { ArrowLeft, ExternalLink, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MovieRail } from "@/components/MovieCard";
import Poster from "@/components/Poster";
import { ImdbBadge, RtBadge } from "@/components/Ratings";
import { SectionHead } from "@/components/Section";
import { MOVIES, formatRuntime, getMovie, moodLabel, weightedRating } from "@/lib/movies";
import { MovieDetailActions, PersonalPanel } from "./DetailClient";

export const dynamicParams = false;
export const generateStaticParams = () => MOVIES.map((m) => ({ id: m.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = getMovie((await params).id);
  return m ? { title: `${m.title} (${m.year})`, description: m.overview?.slice(0, 160) ?? undefined } : {};
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.2em] text-cream-300/60">{label}</dt>
      <dd className="mt-1 text-[15px] text-cream-50">{children}</dd>
    </div>
  );
}

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
  const movie = getMovie((await params).id);
  if (!movie) notFound();

  const similar = MOVIES.filter((m) => m.id !== movie.id && m.moods.some((x) => movie.moods.includes(x)))
    .sort((a, b) => b.moods.filter((x) => movie.moods.includes(x)).length - a.moods.filter((x) => movie.moods.includes(x)).length || weightedRating(b) - weightedRating(a))
    .slice(0, 12);
  const p = movie.providers;
  const justWatch = `https://www.justwatch.com/bg/search?q=${encodeURIComponent(movie.title)}`;

  return (
    <article>
      <div className="relative">
        <div className="absolute inset-0 h-[70vh] overflow-hidden">
          {movie.backdrop ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={movie.backdrop} alt="" className="h-full w-full object-cover opacity-35" />
          ) : (
            <div className="h-full w-full scale-150 opacity-40 blur-3xl">
              <Poster movie={movie} className="!aspect-auto h-full" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-paper-100/50 via-paper-100/90 to-paper-100" />
        </div>

        <div className="container-x relative pt-6">
          <Link href="/movies/" className="inline-flex items-center gap-1.5 text-sm text-cream-300 hover:text-gold-300">
            <ArrowLeft size={16} /> Catalog
          </Link>
          <div className="mt-6 grid gap-8 md:grid-cols-[300px_1fr] lg:gap-14">
            <div className="mx-auto w-[62%] max-w-[300px] md:w-full">
              <Poster movie={movie} priority className="-rotate-1 rounded-[3px] border-[8px] border-white shadow-card" />
            </div>
            <div>
              <div className="eyebrow mb-3">{movie.moods.map(moodLabel).join(" · ")}</div>
              <h1 className="h-display text-[40px] leading-[1.02] sm:text-[60px]">{movie.title}</h1>
              {movie.originalTitle !== movie.title && <div className="mt-2 font-display text-xl italic text-cream-300/80">{movie.originalTitle}</div>}
              {movie.tagline && <p className="mt-3 text-cream-200/70">“{movie.tagline}”</p>}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-cream-200/90">
                <span>{movie.year}</span>
                <span>{formatRuntime(movie.runtime)}</span>
                <span>{movie.countries.join(", ") || "N/A"}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {movie.genres.map((g) => (
                  <Link key={g} href={`/movies/?genre=${g}`} className="chip !min-h-[30px] !text-xs">
                    {g}
                  </Link>
                ))}
              </div>

              <div className="mt-6 grid max-w-xl grid-cols-3 gap-3">
                <div className="panel !rounded-2xl p-4">
                  <ImdbBadge movie={movie} showVotes />
                  <div className="mt-1.5 text-[11px] text-cream-300/60">IMDb rating</div>
                </div>
                <div className="panel !rounded-2xl p-4">
                  <RtBadge movie={movie} />
                  <div className="mt-1.5 text-[11px] text-cream-300/60">Tomatometer</div>
                </div>
                <div className="panel !rounded-2xl p-4">
                  <RtBadge movie={movie} audience />
                  <div className="mt-1.5 text-[11px] text-cream-300/60">Audience Score</div>
                </div>
              </div>
              {movie.rtSource && <div className="mt-2 text-[11px] text-cream-300/50">Rotten Tomatoes scores via {movie.rtSource}</div>}

              <MovieDetailActions movie={movie} />

              {movie.overview && (
                <div className="mt-8 max-w-2xl">
                  <p className="text-[16px] leading-relaxed text-cream-100/90">{movie.overview}</p>
                  {movie.overviewSource === "Wikipedia" && movie.wikipediaUrl && (
                    <a href={movie.wikipediaUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-cream-300/60 hover:text-gold-300">
                      Source: Wikipedia (CC BY-SA) ↗
                    </a>
                  )}
                </div>
              )}

              <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-3">
                <Fact label="Director">{movie.directors.join(", ") || "N/A"}</Fact>
                <Fact label="Released">{movie.year}</Fact>
                <Fact label="Runtime">{formatRuntime(movie.runtime)}</Fact>
                <div className="col-span-2 sm:col-span-3">
                  <Fact label="Cast">{movie.cast.join(", ") || "N/A"}</Fact>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3 text-sm">
                {movie.imdbId && (
                  <a className="inline-flex items-center gap-1 text-cream-300 hover:text-gold-300" href={`https://www.imdb.com/title/${movie.imdbId}/`} target="_blank" rel="noreferrer">
                    IMDb <ExternalLink size={13} />
                  </a>
                )}
                {movie.wikipediaUrl && (
                  <a className="inline-flex items-center gap-1 text-cream-300 hover:text-gold-300" href={movie.wikipediaUrl} target="_blank" rel="noreferrer">
                    Wikipedia <ExternalLink size={13} />
                  </a>
                )}
                {movie.tmdbId && (
                  <a className="inline-flex items-center gap-1 text-cream-300 hover:text-gold-300" href={`https://www.themoviedb.org/movie/${movie.tmdbId}`} target="_blank" rel="noreferrer">
                    TMDB <ExternalLink size={13} />
                  </a>
                )}
              </div>
              {movie.sources?.length ? (
                <p className="mt-3 text-xs text-cream-300">
                  <span className="font-bold uppercase tracking-[0.18em] text-berry-600">Sources</span> · {movie.sources.join(" · ")}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x mt-14 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionHead eyebrow="Trailer" title="Watch the trailer" />
          {movie.trailerKey ? (
            <div className="aspect-video overflow-hidden rounded-3xl border border-cream-100/10 bg-ink">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${movie.trailerKey}`}
                title={`${movie.title} trailer`}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} ${movie.year} trailer`)}`}
              target="_blank"
              rel="noreferrer"
              className="panel group flex aspect-video items-center justify-center gap-3 text-cream-200 hover:border-gold-400/40"
            >
              <span className="grid h-16 w-16 place-items-center rounded-full bg-berry-600 transition group-hover:scale-110">
                <Play size={26} fill="currentColor" />
              </span>
              Search the trailer on YouTube
            </a>
          )}
        </section>
        <div className="space-y-8">
          <section>
            <SectionHead eyebrow={p ? `Region: ${p.region}` : "Streaming"} title="Where to Watch" />
            <div className="panel p-5">
              {p && (p.stream.length || p.rent.length || p.buy.length) ? (
                <div className="space-y-4">
                  {(["stream", "rent", "buy"] as const).map((k) =>
                    p[k].length ? (
                      <div key={k}>
                        <div className="mb-2 text-xs uppercase tracking-wider text-cream-300/60">{k}</div>
                        <div className="flex flex-wrap gap-2">
                          {p[k].map((pr) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={pr.name} src={pr.logo} alt={pr.name} title={pr.name} className="h-10 w-10 rounded-xl" loading="lazy" />
                          ))}
                        </div>
                      </div>
                    ) : null,
                  )}
                  <a href={p.link} target="_blank" rel="noreferrer" className="inline-block text-xs text-cream-300/60 hover:text-gold-300">
                    Streaming data by JustWatch via TMDB ↗
                  </a>
                </div>
              ) : (
                <div className="text-sm text-cream-300/80">
                  {p ? "No streaming offers found for this region right now." : "Streaming availability changes often."}{" "}
                  <a href={justWatch} target="_blank" rel="noreferrer" className="text-gold-300 hover:underline">
                    Check current offers on JustWatch ↗
                  </a>
                </div>
              )}
            </div>
          </section>
          <PersonalPanel movie={movie} />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="container-x mt-16">
          <SectionHead eyebrow="Same mood" title="If you like this one" />
          <MovieRail ids={similar.map((m) => m.id)} />
        </section>
      )}
    </article>
  );
}
