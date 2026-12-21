import { Suspense } from "react";
import Watchlist from "./Watchlist";

export const metadata = { title: "My Watchlist" };

export default function WatchlistPage() {
  return (
    <Suspense fallback={<div className="container-x py-16"><div className="skeleton h-96 rounded-3xl" /></div>}>
      <Watchlist />
    </Suspense>
  );
}
