"use client";

import { CheckCircle2, Download, MoreVertical, PlusSquare, Share, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useInstall } from "@/components/AppShell";
import { PageHero } from "@/components/Section";

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-400 font-semibold text-ink">{n}</span>
      <div className="pt-1 text-[15px] leading-relaxed text-cream-100">{children}</div>
    </li>
  );
}

export default function Install() {
  const { event, installed } = useInstall();
  const [platform, setPlatform] = useState<"ios" | "android" | "desktop">("desktop");
  useEffect(() => {
    const ua = navigator.userAgent;
    setPlatform(/iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document) ? "ios" : /Android/.test(ua) ? "android" : "desktop");
  }, []);

  const install = async () => {
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") useInstall.setState({ event: null });
  };

  return (
    <>
      <PageHero eyebrow="No App Store needed" art="mug" title={<>Put the club on your <span className="gold-text">home screen</span></>}>
        Christmas Movie Club is an installable website. Add it to your phone and it opens full-screen from its own icon — your Watchlist, Diary,
        Advent Calendar and progress stay saved on the device and the catalog works offline.
      </PageHero>
      <div className="container-x grid gap-6 lg:grid-cols-2">
        {installed ? (
          <div className="panel flex items-center gap-4 p-6 lg:col-span-2 !border-pine-500">
            <CheckCircle2 className="text-pine-500" size={32} />
            <div>
              <div className="font-display text-2xl text-cream-50">You&apos;re using the installed app 🎄</div>
              <div className="text-sm text-cream-300/80">Merry Christmas! Nothing else to do.</div>
            </div>
          </div>
        ) : event ? (
          <div className="panel flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between lg:col-span-2 !border-gold-400/50">
            <div>
              <div className="font-display text-2xl text-cream-50">Ready to install</div>
              <div className="text-sm text-cream-300/80">Your browser supports one-tap installation.</div>
            </div>
            <button onClick={install} className="btn-gold">
              <Download size={18} /> Install Christmas Movie Club
            </button>
          </div>
        ) : null}

        <section className={`panel p-6 ${platform === "ios" ? "!border-gold-400/50 shadow-glow" : ""}`}>
          <div className="mb-5 flex items-center gap-2">
            <Smartphone className="text-gold-400" />
            <h2 className="font-display text-2xl text-cream-50">iPhone &amp; iPad</h2>
            {platform === "ios" && <span className="ml-auto chip chip-on !min-h-[26px] !text-xs">Your device</span>}
          </div>
          <ol className="space-y-4">
            <Step n={1}>
              Open this website in <strong>Safari</strong> (on iOS 16.4+ Chrome and Edge work too).
            </Step>
            <Step n={2}>
              Tap the <Share className="inline text-gold-300" size={18} /> <strong>Share</strong> button — at the bottom of the screen on iPhone, top right on
              iPad.
            </Step>
            <Step n={3}>
              Scroll down and choose <PlusSquare className="inline text-gold-300" size={18} /> <strong>Add to Home Screen</strong>.
            </Step>
            <Step n={4}>
              Keep the name <strong>Movie Club</strong> and tap <strong>Add</strong>. The golden-star icon appears on your home screen.
            </Step>
            <Step n={5}>Open it from the icon: it starts full-screen with a festive splash screen and no browser bar.</Step>
          </ol>
        </section>

        <section className={`panel p-6 ${platform === "android" ? "!border-gold-400/50 shadow-glow" : ""}`}>
          <div className="mb-5 flex items-center gap-2">
            <Smartphone className="text-gold-400" />
            <h2 className="font-display text-2xl text-cream-50">Android</h2>
            {platform === "android" && <span className="ml-auto chip chip-on !min-h-[26px] !text-xs">Your device</span>}
          </div>
          <ol className="space-y-4">
            <Step n={1}>
              Open this website in <strong>Chrome</strong> (Samsung Internet and Edge work too).
            </Step>
            <Step n={2}>
              If an <strong>Install app</strong> banner or the button above appears, tap it. Otherwise tap the <MoreVertical className="inline text-gold-300" size={18} />{" "}
              menu.
            </Step>
            <Step n={3}>
              Choose <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm with <strong>Install</strong>.
            </Step>
            <Step n={4}>The icon lands on your home screen and in the app drawer. It opens standalone, just like a regular app.</Step>
          </ol>
        </section>

        <section className="panel p-6 lg:col-span-2">
          <h2 className="font-display text-2xl text-cream-50">Good to know</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-cream-200/85">
            <li>Your Watchlist, Diary, Advent progress, Movie Nights and 24-day challenge are saved on this device (LocalStorage) and survive closing the app.</li>
            <li>After the first visit every page and the full catalog are cached, so you can browse offline. Posters and trailers need a connection the first time.</li>
            <li>Data is per device and per browser: the installed app on your phone and Safari on your laptop keep separate lists.</li>
            <li>On a computer, Chrome and Edge show an install icon in the address bar.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
