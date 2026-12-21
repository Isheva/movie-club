"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookHeart,
  CalendarHeart,
  Clapperboard,
  Download,
  Film,
  Gift,
  Home,
  LayoutGrid,
  ListChecks,
  Popcorn,
  Search,
  Sparkles,
  Star,
  Trophy,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useSearch } from "./SearchOverlay";
import { Garland } from "./Decor";

export const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies/", label: "Movies", icon: Film },
  { href: "/advent/", label: "Advent", icon: Gift },
  { href: "/movie-night/", label: "Movie Night", icon: Popcorn },
  { href: "/challenge/", label: "24 Days", icon: CalendarHeart },
  { href: "/watchlist/", label: "Watchlist", icon: ListChecks },
  { href: "/diary/", label: "Diary", icon: BookHeart },
];

const MORE = [
  { href: "/surprise/", label: "Surprise Me!", icon: Sparkles },
  { href: "/top-10/", label: "Top 10", icon: Trophy },
  { href: "/hidden-gems/", label: "Hidden Gems", icon: Star },
  { href: "/movie-night/?theme=marathon", label: "Marathon", icon: Clapperboard },
  { href: "/challenge/", label: "24 Days Challenge", icon: CalendarHeart },
  { href: "/diary/", label: "Movie Diary", icon: BookHeart },
  { href: "/experience/", label: "My Christmas", icon: User },
  { href: "/install/", label: "Install App", icon: Download },
];

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("?")[0]));

export function Logo({ small }: { small?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Christmas Movie Club — home">
      <span className="relative grid h-10 w-10 place-items-center rounded-[10px] p-[3px] shadow-sm transition group-hover:-rotate-3" style={{ background: "repeating-linear-gradient(-45deg,#b8283a 0 4px,#fffcf5 4px 7px,#2c6b4f 7px 11px,#fffcf5 11px 14px)" }}>
        <span className="grid h-full w-full place-items-center rounded-[7px] bg-paper-50">
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
            <path d="M16 2.5l1.6 3.9 4.1.2-3.2 2.6 1.1 4-3.6-2.3-3.6 2.3 1.1-4-3.2-2.6 4.1-.2z" fill="#b8283a" />
            <path d="M16 11l7 9h-4l5 7H8l5-7H9z" fill="#2c6b4f" />
            <circle cx="13.5" cy="21" r="1.2" fill="#b8283a" />
            <circle cx="18.5" cy="24.5" r="1.2" fill="#b8283a" />
          </svg>
        </span>
      </span>
      {!small && (
        <span className="leading-none">
          <span className="block whitespace-nowrap font-display text-[17px] tracking-tight text-cream-50 sm:text-[19px]">Christmas Movie Club</span>
          <span className="block text-[9px] font-semibold uppercase tracking-[0.34em] text-pine-600">Est. every December</span>
        </span>
      )}
    </Link>
  );
}

export function TopBar() {
  const path = usePathname();
  const setOpen = useSearch((s) => s.setOpen);
  const wl = useStore((s) => (s.hydrated ? Object.values(s.library).filter((i) => i.inWatchlist).length : 0));
  return (
    <header
      className="sticky top-0 z-40 border-b border-cream-50/15 bg-paper-100/95 backdrop-blur-sm"
      style={{ paddingTop: "var(--safe-top)" }}
    >
      <div className="candy h-1.5" aria-hidden />
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV.slice(1).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition ${isActive(path, n.href) ? "text-berry-600 underline decoration-wavy decoration-berry-600/60 underline-offset-[6px]" : "text-cream-200 hover:text-berry-600"}`}
            >
              {n.label}
              {n.href === "/watchlist/" && wl > 0 && (
                <span className="ml-1 rounded-full bg-berry-600 px-1.5 text-[10px] text-paper-50">{wl}</span>
              )}
              {isActive(path, n.href) && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold-400" />}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setOpen(true)} className="btn-icon" aria-label="Search (/)">
            <Search size={18} />
          </button>
          <Link href="/surprise/" className="btn-gold hidden !min-h-[40px] !px-4 sm:inline-flex">
            <Sparkles size={16} /> Surprise Me!
          </Link>
          <Link href="/experience/" className="btn-icon hidden sm:inline-flex" aria-label="My Christmas Experience">
            <User size={18} />
          </Link>
        </div>
      </div>
      <Garland count={14} className="pointer-events-none absolute inset-x-0 top-full h-7 sm:h-9" />
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const tabs = [NAV[0], NAV[1], NAV[2], NAV[3]];
  return (
    <>
      <AnimatePresence>
        {more && (
          <motion.div className="fixed inset-0 z-50 xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={() => setMore(false)} />
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="panel absolute inset-x-3 grid grid-cols-3 gap-2 p-3"
              style={{ bottom: "calc(var(--safe-bottom) + 78px)" }}
            >
              {[{ href: "/watchlist/", label: "Watchlist", icon: ListChecks }, ...MORE].map((n) => (
                <Link
                  key={n.label}
                  href={n.href}
                  onClick={() => setMore(false)}
                  className="flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-center text-[12px] text-cream-200 transition hover:bg-cream-50/5 active:bg-cream-50/10"
                >
                  <n.icon size={20} className="text-gold-400" />
                  {n.label}
                </Link>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t-[1.5px] border-cream-50/80 bg-paper-50/95 backdrop-blur-sm xl:hidden"
        style={{ paddingBottom: "var(--safe-bottom)" }}
        aria-label="Tabs"
      >
        <div className="mx-auto grid h-[66px] max-w-lg grid-cols-5">
          {tabs.map((t) => {
            const on = isActive(path, t.href);
            return (
              <Link key={t.href} href={t.href} className="relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium">
                {on && <motion.span layoutId="tab-glow" className="candy absolute top-0 h-1 w-10 rounded-b-full" />}
                <t.icon size={21} className={on ? "text-berry-600" : "text-cream-300"} />
                <span className={on ? "font-bold text-berry-600" : "text-cream-300"}>{t.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMore((m) => !m)}
            className="flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium text-cream-300"
            aria-expanded={more}
          >
            <LayoutGrid size={21} className={more ? "text-berry-600" : ""} />
            More
          </button>
        </div>
      </nav>
    </>
  );
}
