"use client";

import { useState } from "react";
import { hash } from "@/lib/movies";
import type { Movie } from "@/lib/types";

const PALETTES = [
  ["#133024", "#0a1a14", "#e2c07a"],
  ["#6e1a2b", "#3d0d16", "#f0d79c"],
  ["#1a4232", "#08140f", "#ecdfc4"],
  ["#561321", "#133024", "#e2c07a"],
  ["#22303f", "#0b1118", "#f0d79c"],
];

function Ornament({ kind, color }: { kind: number; color: string }) {
  const common = { fill: "none", stroke: color, strokeWidth: 1.4, strokeLinecap: "round" as const };
  if (kind === 0)
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        {[0, 60, 120].map((r) => (
          <g key={r} transform={`rotate(${r} 50 50)`} {...common}>
            <path d="M50 12v76M50 24l-8-8M50 24l8-8M50 76l-8 8M50 76l8 8" />
          </g>
        ))}
      </svg>
    );
  if (kind === 1)
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        <path {...common} d="M50 10l5 14h15l-12 9 5 15-13-9-13 9 5-15-12-9h15z" />
        <path {...common} d="M50 50v40M30 90h40" />
      </svg>
    );
  if (kind === 2)
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        <path {...common} d="M50 8l22 30H60l18 24H62l20 26H18l20-26H22l18-24H28z" />
        <path {...common} d="M50 88v6" />
      </svg>
    );
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <circle {...common} cx="50" cy="56" r="26" />
      <path {...common} d="M44 30h12v-6H44zM50 24c0-8 10-8 10-14" />
      <path {...common} d="M28 52c14 8 30 8 44 0" />
    </svg>
  );
}

/** Designed fallback when no licensed poster is available yet. */
export function PosterArt({ movie }: { movie: Movie }) {
  const h = hash(movie.id);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-[8%] text-center"
      style={{ background: `radial-gradient(120% 80% at 50% 0%, ${a}, ${b})`, containerType: "inline-size" }}
    >
      <div className="absolute inset-[5%] rounded-[6px] border" style={{ borderColor: `${c}55` }} />
      <div className="absolute inset-[7%] rounded-[4px] border" style={{ borderColor: `${c}22` }} />
      <div className="relative mt-[6%] font-semibold uppercase leading-snug tracking-[0.25em]" style={{ color: c, fontSize: "max(5px, 4.6cqw)" }}>
        {movie.countries[0] ?? "Christmas"} · {movie.year}
      </div>
      <div className="relative w-[38%] opacity-90">
        <Ornament kind={h % 4} color={c} />
      </div>
      <div className="relative mb-[6%]">
        <div
          className="font-display leading-[1.05] text-cream-50"
          style={{ textWrap: "balance", fontSize: movie.title.length > 22 ? "9.5cqw" : "11.5cqw", hyphens: "auto" } as React.CSSProperties}
        >
          {movie.title}
        </div>
        {movie.directors[0] && (
          <div className="mt-[6cqw] uppercase tracking-[0.2em]" style={{ color: `${c}cc`, fontSize: "max(5px, 4.4cqw)" }}>
            {movie.directors[0]}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Poster({
  movie,
  className = "",
  compact,
  priority,
}: {
  movie: Movie;
  className?: string;
  compact?: boolean;
  priority?: boolean;
}) {
  const [state, setState] = useState<"loading" | "ok" | "error">(movie.poster ? "loading" : "error");
  return (
    <div className={`relative aspect-[2/3] overflow-hidden bg-pine-900 ${className}`}>
      {state !== "ok" && (state === "loading" ? <div className="skeleton absolute inset-0 rounded-none" /> : <PosterArt movie={movie} />)}
      {movie.poster && state !== "error" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={movie.poster}
          alt={`${movie.title} poster`}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setState("ok")}
          onError={() => setState("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
