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

const BAUBLE_COLORS: Record<string, [string, string, string]> = {
  berry: ["#d4566b", "#a93448", "#5c1222"],
  gold: ["#fff1c9", "#e2c07a", "#8f6a2c"],
  pine: ["#5fae8a", "#2f7356", "#0f2e22"],
  cream: ["#ffffff", "#ecdfc4", "#9c8a66"],
};

/** A glass Christmas bauble hanging from a thread; swings gently. */
export function Bauble({
  color = "berry",
  size = 56,
  thread = 60,
  delay = 0,
  className = "",
  pattern,
}: {
  color?: keyof typeof BAUBLE_COLORS;
  size?: number;
  thread?: number;
  delay?: number;
  className?: string;
  pattern?: "stripe" | "dots" | "star";
}) {
  const [hi, mid, lo] = BAUBLE_COLORS[color];
  const id = `b-${color}-${size}-${thread}`;
  const h = thread + size + 14;
  return (
    <svg
      viewBox={`0 0 100 ${(h / size) * 100}`}
      width={size}
      height={h}
      className={`animate-swing origin-top ${className}`}
      style={{ animationDelay: `${delay}s` }}
      aria-hidden
    >
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.45" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
      </defs>
      {(() => {
        const t = (thread / size) * 100;
        const cy = t + 14 + 50;
        return (
          <>
            <line x1="50" y1="0" x2="50" y2={t} stroke="rgba(236,223,196,.45)" strokeWidth="1.2" />
            <rect x="40" y={t} width="20" height="14" rx="3" fill="url(#cap)" />
            <linearGradient id="cap" x1="0" x2="1">
              <stop offset="0" stopColor="#8f6a2c" />
              <stop offset=".5" stopColor="#f6e3b0" />
              <stop offset="1" stopColor="#8f6a2c" />
            </linearGradient>
            <circle cx="50" cy={cy} r="48" fill={`url(#${id})`} />
            {pattern === "stripe" && (
              <>
                <path d={`M4 ${cy - 8} Q50 ${cy + 6} 96 ${cy - 8}`} stroke="#f0d79c" strokeWidth="5" fill="none" opacity=".85" />
                <path d={`M6 ${cy + 12} Q50 ${cy + 26} 94 ${cy + 12}`} stroke="#f0d79c" strokeWidth="2" fill="none" opacity=".6" />
              </>
            )}
            {pattern === "dots" &&
              [
                [30, -14],
                [62, -6],
                [44, 14],
                [74, 20],
                [24, 22],
              ].map(([x, y], i) => <circle key={i} cx={x} cy={cy + y} r="4" fill="#fff4d6" opacity=".8" />)}
            {pattern === "star" && (
              <path
                transform={`translate(50 ${cy}) scale(1.5) translate(-12 -12)`}
                d="M12 1.5l2.6 7.1H22l-6 4.5 2.3 7.4L12 16l-6.3 4.5L8 13.1 2 8.6h7.4z"
                fill="#fff4d6"
                opacity=".9"
              />
            )}
            <ellipse cx="34" cy={cy - 22} rx="12" ry="7" fill="#fff" opacity=".35" transform={`rotate(-30 34 ${cy - 22})`} />
          </>
        );
      })()}
    </svg>
  );
}

/** A row of baubles hanging from the top edge of a section. */
export function HangingBaubles({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none flex items-start gap-3 ${className}`} aria-hidden>
      <Bauble color="gold" size={34} thread={40} delay={0.2} pattern="dots" />
      <Bauble color="berry" size={52} thread={90} delay={0.9} pattern="stripe" />
      <Bauble color="pine" size={38} thread={56} delay={0.4} pattern="star" />
      <Bauble color="cream" size={28} thread={120} delay={1.3} />
      <Bauble color="berry" size={42} thread={30} delay={0.6} pattern="dots" />
    </div>
  );
}

/** Fir garland with warm lights, for the top of the page or a panel. */
export function Garland({ count = 14, className = "" }: { count?: number; className?: string }) {
  const w = count * 60;
  const pts = Array.from({ length: count * 3 + 1 }, (_, i) => i * 20);
  const y = (x: number) => 8 + Math.sin((x / w) * Math.PI * count) * 2 + 10 * Math.abs(Math.sin((x / w) * Math.PI)) ** 0.2;
  return (
    <svg viewBox={`0 0 ${w} 46`} className={`w-full ${className}`} preserveAspectRatio="none" aria-hidden>
      <g strokeLinecap="round">
        {pts.map((x, i) => {
          const cy = y(x);
          return (
            <g key={i} stroke={i % 2 ? "#1f5a42" : "#2f7356"} strokeWidth="2.2">
              <path d={`M${x} ${cy} l-9 -7`} />
              <path d={`M${x} ${cy} l9 -6`} />
              <path d={`M${x} ${cy} l-8 8`} />
              <path d={`M${x} ${cy} l10 7`} />
              <path d={`M${x} ${cy} l2 11`} stroke="#164433" />
            </g>
          );
        })}
      </g>
      {Array.from({ length: count }, (_, i) => {
        const x = i * 60 + 30;
        const c = BULBS[i % BULBS.length];
        return (
          <g key={i} className="animate-twinkle" style={{ animationDelay: `${(i * 0.41) % 2.4}s` }}>
            <circle cx={x} cy={y(x) + 12} r={9} fill={c} opacity={0.3} />
            <ellipse cx={x} cy={y(x) + 13} rx={3.6} ry={5.2} fill={c} />
          </g>
        );
      })}
      {Array.from({ length: Math.ceil(count / 3) }, (_, i) => {
        const x = i * 180 + 90;
        return <circle key={`b${i}`} cx={x} cy={y(x) + 2} r={4.5} fill="#a93448" stroke="#f0d79c" strokeWidth=".8" />;
      })}
    </svg>
  );
}

/** Ribbon bow for gift-wrapped panels. */
export function Bow({ className = "", color = "#e2c07a" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 70" className={className} aria-hidden>
      <defs>
        <linearGradient id="bowg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff1c9" />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <path d="M60 34 C40 4 8 6 12 28 C15 46 44 42 60 34Z" fill="url(#bowg)" stroke="#8f6a2c" strokeWidth="1.2" />
      <path d="M60 34 C80 4 112 6 108 28 C105 46 76 42 60 34Z" fill="url(#bowg)" stroke="#8f6a2c" strokeWidth="1.2" />
      <path d="M56 38 L40 68 L50 64 L54 70 L60 40Z" fill={color} stroke="#8f6a2c" strokeWidth="1" />
      <path d="M64 38 L80 68 L70 64 L66 70 L60 40Z" fill={color} stroke="#8f6a2c" strokeWidth="1" />
      <ellipse cx="60" cy="34" rx="9" ry="8" fill="url(#bowg)" stroke="#8f6a2c" strokeWidth="1.2" />
      <path d="M22 22 C30 16 42 18 50 28" stroke="#fff" strokeWidth="2" fill="none" opacity=".5" />
    </svg>
  );
}

/** Snow-covered hills silhouette for the bottom of hero areas and the footer. */
export function SnowHills({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={`w-full ${className}`} aria-hidden>
      <path d="M0 70 C240 20 420 100 720 60 C1000 24 1200 90 1440 50 V120 H0Z" fill="#dfe8dc" />
      <path d="M0 92 C200 60 480 120 760 86 C1040 54 1240 110 1440 80 V120 H0Z" fill="#fffcf5" stroke="rgba(35,23,16,.12)" strokeWidth="1.5" />
      {[120, 300, 980, 1180, 1320].map((x, i) => (
        <path key={x} d={`M${x} ${86 - (i % 2) * 8} l14 -34 l14 34z`} fill="#2c6b4f" />
      ))}
    </svg>
  );
}
