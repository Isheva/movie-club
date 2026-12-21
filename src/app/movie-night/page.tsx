import { Suspense } from "react";
import MovieNight from "./MovieNight";

export const metadata = { title: "Christmas Movie Night" };

export default function MovieNightPage() {
  return (
    <Suspense fallback={<div className="container-x py-16"><div className="skeleton h-96 rounded-3xl" /></div>}>
      <MovieNight />
    </Suspense>
  );
}
