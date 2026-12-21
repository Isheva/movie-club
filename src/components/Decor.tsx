"use client";

import { useEffect, useState } from "react";

export function Snowfall({ count = 28 }: { count?: number }) {
  const [flakes, setFlakes] = useState<{ left: number; size: number; dur: number; delay: number; drift: number; o: number }[]>([]);
  useEffect(() => {
    const n = window.innerWidth < 640 ? Math.round(count * 0.55) : count;
    setFlakes(
      Array.from({ length: n }, () => ({
        left: Math.random() * 100,
        size: 4 + Math.random() * 9,
        dur: 12 + Math.random() * 18,
        delay: -Math.random() * 30,
        drift: (Math.random() - 0.5) * 120,
        o: 0.25 + Math.random() * 0.55,
      })),
    );
  }, [count]);
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              fontSize: f.size,
              opacity: f.o,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          ❄
        </span>
      ))}
    </div>
  );
}

const BULBS = ["#e2c07a", "#a93448", "#2f7356", "#f0d79c", "#8a2337", "#ecdfc4"];

export function StringLights({ count = 18, className = "" }: { count?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${count * 40} 34`} className={`w-full ${className}`} preserveAspectRatio="none" aria-hidden>
      <path
        d={`M0 6 ${Array.from({ length: count }, (_, i) => `Q ${i * 40 + 20} 20 ${(i + 1) * 40} 6`).join(" ")}`}
        fill="none"
        stroke="rgba(236,223,196,.25)"
        strokeWidth="1"
      />
      {Array.from({ length: count }, (_, i) => {
        const c = BULBS[i % BULBS.length];
        return (
          <g key={i} className="animate-twinkle" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}>
            <circle cx={i * 40 + 20} cy={17} r={7} fill={c} opacity={0.25} />
            <ellipse cx={i * 40 + 20} cy={18} rx={3.2} ry={4.6} fill={c} />
            <rect x={i * 40 + 18.4} y={10.5} width={3.2} height={3} rx={0.6} fill="#ecdfc4" opacity={0.5} />
          </g>
        );
      })}
    </svg>
  );
}

export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden>
      <g fill="none" stroke="#2f7356" strokeWidth="1.5" strokeLinecap="round">
        <path d="M6 54 C40 40 70 30 114 8" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 14 + i * 8.4;
          const y = 50 - i * 3.6;
          return (
            <g key={i}>
              <path d={`M${x} ${y} l-5 -9`} />
              <path d={`M${x} ${y} l7 3`} />
            </g>
          );
        })}
      </g>
      <circle cx="40" cy="44" r="4" fill="#a93448" />
      <circle cx="47" cy="47" r="3.4" fill="#8a2337" />
      <circle cx="44" cy="38" r="3" fill="#a93448" />
    </svg>
  );
}

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 1.5l2.6 7.1H22l-6 4.5 2.3 7.4L12 16l-6.3 4.5L8 13.1 2 8.6h7.4z" fill="currentColor" />
    </svg>
  );
}
