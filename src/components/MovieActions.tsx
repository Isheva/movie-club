"use client";

import { Bookmark, BookmarkCheck, Check, Eye, Share2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Movie } from "@/lib/types";
import { toast } from "./Toast";

export function WatchlistButton({ movie, variant = "icon" }: { movie: Movie; variant?: "icon" | "full" }) {
  const on = useStore((s) => s.hydrated && !!s.library[movie.id]?.inWatchlist);
  const toggle = useStore((s) => s.toggleWatchlist);
  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(movie.id);
    toast(added ? `Added “${movie.title}” to your Watchlist` : `Removed from Watchlist`, added ? "🎁" : "↩︎");
  };
  if (variant === "full")
    return (
      <button onClick={click} className={on ? "btn-ghost !border-gold-400/60 !text-gold-300" : "btn-gold"} aria-pressed={on}>
        {on ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        {on ? "In Watchlist" : "Add to Watchlist"}
      </button>
    );
  return (
    <button
      onClick={click}
      className={`btn-icon !h-10 !w-10 ${on ? "!border-gold-400/80 !bg-gold-400/20 !text-gold-300" : ""}`}
      aria-pressed={on}
      aria-label={on ? `Remove ${movie.title} from Watchlist` : `Add ${movie.title} to Watchlist`}
      title={on ? "In your Watchlist" : "Add to Watchlist"}
    >
      {on ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
    </button>
  );
}

export function WatchedButton({ movie, label = "I've Watched It", compact }: { movie: Movie; label?: string; compact?: boolean }) {
  const watched = useStore((s) => s.hydrated && !!s.library[movie.id]?.watchedAt);
  const setWatched = useStore((s) => s.setWatched);
  const askDiary = useStore((s) => s.askDiary);
  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (watched) {
      setWatched(movie.id, false);
      toast("Marked as not watched", "↩︎");
    } else {
      setWatched(movie.id, true);
      toast(`Watched “${movie.title}” 🎄`, "✓");
      askDiary(movie.id);
    }
  };
  if (compact)
    return (
      <button
        onClick={click}
        className={`btn-icon !h-10 !w-10 ${watched ? "!border-pine-500 !bg-pine-600 !text-paper-50" : ""}`}
        aria-pressed={watched}
        aria-label={watched ? "Mark as not watched" : "Mark as watched"}
        title={watched ? "Watched" : "Mark as watched"}
      >
        {watched ? <Check size={18} /> : <Eye size={18} />}
      </button>
    );
  return (
    <button onClick={click} className={watched ? "btn-ghost !border-pine-800 !bg-pine-600 !text-paper-50" : "btn-ghost"} aria-pressed={watched}>
      {watched ? <Check size={18} /> : <Eye size={18} />}
      {watched ? "Watched" : label}
    </button>
  );
}

export async function shareLink(title: string, text: string, path: string) {
  const url = new URL(path, window.location.origin).toString();
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast("Link copied to clipboard", "🔗");
  } catch {
    window.prompt("Copy this link:", url);
  }
}

export function ShareButton({ movie }: { movie: Movie }) {
  return (
    <button
      onClick={() => shareLink(movie.title, `🎄 ${movie.title} (${movie.year}) — on Christmas Movie Club`, `/movie/${movie.id}/`)}
      className="btn-ghost"
    >
      <Share2 size={18} /> Share
    </button>
  );
}
