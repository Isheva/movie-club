export type AdventMode = "live" | "before" | "after" | "demo";

/**
 * live   – 1–24 December: doors up to today are unlocked
 * before – Jan–Nov: countdown to 1 December (demo can be switched on)
 * after  – 25–31 December: all doors unlocked
 * demo   – outside the season, every door unlocked so the feature can be explored
 */
export function adventState(now: Date, demo: boolean) {
  const m = now.getMonth();
  const d = now.getDate();
  const y = now.getFullYear();
  if (m === 11 && d <= 24) return { mode: "live" as AdventMode, year: y, today: d, unlockedUntil: d, daysUntil: 0 };
  if (m === 11) return { mode: "after" as AdventMode, year: y, today: 24, unlockedUntil: 24, daysUntil: 0 };
  const first = new Date(y, 11, 1);
  const daysUntil = Math.ceil((first.getTime() - new Date(y, m, d).getTime()) / 86_400_000);
  if (demo) return { mode: "demo" as AdventMode, year: y, today: 0, unlockedUntil: 24, daysUntil };
  return { mode: "before" as AdventMode, year: y, today: 0, unlockedUntil: 0, daysUntil };
}
