import { MovieGrid } from "@/components/MovieCard";
import { PageHero } from "@/components/Section";
import { hiddenGems } from "@/lib/movies";

export const metadata = { title: "Hidden Gems" };

export default function HiddenGems() {
  return (
    <>
      <PageHero eyebrow="Off the beaten sleigh path" art="globe" title={<>Hidden <span className="gold-text">Gems</span></>}>
        Underrated and international Christmas films the club loves: Scandinavian fairy tales, European comedies, golden-age romances and a few
        delightfully dark surprises.
      </PageHero>
      <div className="container-x">
        <MovieGrid ids={hiddenGems().map((m) => m.id)} />
      </div>
    </>
  );
}
