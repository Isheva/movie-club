"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { useStore } from "@/lib/store";
import { Snowfall } from "./Decor";
import DiaryPrompt from "./DiaryDialog";
import { BottomNav, TopBar } from "./Nav";
import SearchOverlay from "./SearchOverlay";
import { Toaster } from "./Toast";
import Footer from "./Footer";
import { isChunkError, reloadOnce } from "@/lib/reload";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const useInstall = create<{ event: BeforeInstallPromptEvent | null; installed: boolean }>(() => ({
  event: null,
  installed: false,
}));

export default function AppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => useStore.setState({ hydrated: true }));

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    useInstall.setState({ installed: standalone });
    const onPrompt = (e: Event) => {
      e.preventDefault();
      useInstall.setState({ event: e as BeforeInstallPromptEvent });
    };
    const onInstalled = () => useInstall.setState({ installed: true, event: null });
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
      // A new version took over this tab: reload once so the page and its scripts come from the same build.
      if (navigator.serviceWorker.controller) {
        let reloading = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (reloading) return;
          reloading = true;
          window.location.reload();
        });
      }
    }
    // A script from an older deploy is gone: reload once instead of showing an error.
    const onChunkError = (e: ErrorEvent | PromiseRejectionEvent) => {
      const reason = "reason" in e ? e.reason : e.error;
      if (isChunkError(reason)) reloadOnce();
    };
    window.addEventListener("error", onChunkError);
    window.addEventListener("unhandledrejection", onChunkError);
    // Keep data in sync between open tabs.
    const onStorage = (e: StorageEvent) => e.key === "christmas-movie-club" && useStore.persist.rehydrate();
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("error", onChunkError);
      window.removeEventListener("unhandledrejection", onChunkError);
    };
  }, []);

  return (
    <>
      <Snowfall count={30} />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <TopBar />
        <main className="flex-1 pb-28 xl:pb-12">{children}</main>
        <Footer />
      </div>
      <BottomNav />
      <SearchOverlay />
      <DiaryPrompt />
      <Toaster />
    </>
  );
}
