"use client";

import { useEffect } from "react";
import { Snowman } from "@/components/Illustrations";
import { isChunkError, reloadOnce } from "@/lib/reload";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    if (isChunkError(error)) reloadOnce();
  }, [error]);

  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-12 text-center">
      <Snowman className="h-44 w-44" />
      <div className="script mt-4 text-[30px] leading-none">Oh, snow!</div>
      <h1 className="h-display mt-2 text-3xl sm:text-4xl">Something slipped on the ice</h1>
      <p className="mt-2 max-w-md text-cream-300">Your watchlist and diary are safe. Reloading usually fixes it.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-gold" onClick={() => window.location.reload()}>
          Reload the page
        </button>
        <button type="button" className="btn-ghost" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
