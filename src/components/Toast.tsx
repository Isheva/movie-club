"use client";

import { AnimatePresence, motion } from "framer-motion";
import { create } from "zustand";

interface ToastState {
  items: { id: number; text: string; icon?: string }[];
  push: (text: string, icon?: string) => void;
}

export const useToast = create<ToastState>((set) => ({
  items: [],
  push: (text, icon) => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items.slice(-2), { id, text, icon }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((t) => t.id !== id) })), 2600);
  },
}));

export const toast = (text: string, icon?: string) => useToast.getState().push(text, icon);

export function Toaster() {
  const items = useToast((s) => s.items);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[80] flex flex-col items-center gap-2 px-4"
      style={{ bottom: "calc(var(--safe-bottom) + 88px)" }}
      aria-live="polite"
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="flex items-center gap-2 rounded-full border border-gold-400/30 bg-pine-900/95 px-4 py-2.5 text-sm text-cream-50 shadow-glow backdrop-blur"
          >
            {t.icon && <span>{t.icon}</span>}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
