import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, Pinyon_Script } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["SOFT", "opsz"], display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });

// iOS has no manifest splash support: every device size needs its own startup image.
const SPLASH: [number, number, number][] = [
  [430, 932, 3], // 14/15/16 Pro Max, 15/16 Plus
  [440, 956, 3], // 16 Pro Max
  [393, 852, 3], // 14/15/16 Pro, 15/16
  [402, 874, 3], // 16 Pro
  [428, 926, 3], // 12/13/14 Pro Max, 14 Plus
  [390, 844, 3], // 12/13/14, 12/13 Pro
  [375, 812, 3], // X/XS/11 Pro, 12/13 mini
  [414, 896, 3], // XS Max, 11 Pro Max
  [414, 896, 2], // XR, 11
  [414, 736, 3], // 8 Plus
  [375, 667, 2], // 8, SE 2/3
  [820, 1180, 2], // iPad Air
  [834, 1194, 2], // iPad Pro 11
  [1024, 1366, 2], // iPad Pro 12.9
];

export const metadata: Metadata = {
  title: { default: "Christmas Movie Club", template: "%s · Christmas Movie Club" },
  description: "Your Christmas movie destination — discover, filter and plan the best Christmas movies, with an Advent Calendar, Movie Nights and a personal Diary.",
  applicationName: "Christmas Movie Club",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "Movie Club",
    statusBarStyle: "black-translucent",
    startupImage: SPLASH.flatMap(([w, h, r]) => [
      {
        url: `/splash/splash-${w * r}x${h * r}.png`,
        media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
      },
    ]),
  },
  formatDetection: { telephone: false },
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#0a1a14",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
