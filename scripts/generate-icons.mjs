#!/usr/bin/env node
// Renders the app icon, maskable icons, favicon and iOS splash screens from SVG.
// Output is committed to public/, so this only needs to run when the artwork changes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (...p) => path.join(ROOT, "public", ...p);
fs.mkdirSync(pub("icons"), { recursive: true });
fs.mkdirSync(pub("splash"), { recursive: true });

// The emblem: a golden tree drawn as a film strip with a star on top, in a 512 box.
const emblem = (scale = 1, cx = 256, cy = 256) => `
<g transform="translate(${cx} ${cy}) scale(${scale}) translate(-256 -256)">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6e3b0"/><stop offset=".55" stop-color="#e2c07a"/><stop offset="1" stop-color="#a88340"/>
    </linearGradient>
  </defs>
  <path d="M256 72l17 42 45 3-35 28 12 44-39-24-39 24 12-44-35-28 45-3z" fill="url(#gold)"/>
  <g fill="url(#gold)">
    <path d="M256 168 L330 262 H182 Z"/>
    <path d="M256 222 L362 352 H150 Z"/>
    <path d="M256 288 L396 448 H116 Z"/>
  </g>
  <g fill="#3d0d16" opacity=".9">
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${148 + i * 32}" y="418" width="16" height="14" rx="3"/>`).join("")}
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${180 + i * 32}" y="324" width="16" height="13" rx="3"/>`).join("")}
    ${[0, 1, 2].map((i) => `<rect x="${212 + i * 32}" y="238" width="16" height="12" rx="3"/>`).join("")}
  </g>
  <circle cx="214" cy="300" r="9" fill="#a93448"/><circle cx="300" cy="384" r="9" fill="#a93448"/><circle cx="292" cy="214" r="7" fill="#a93448"/>
  <rect x="236" y="448" width="40" height="30" rx="4" fill="#8a6a35"/>
</g>`;

const bg = (w, h, rx = 0) => `
  <defs>
    <radialGradient id="bg" cx="50%" cy="30%" r="80%">
      <stop offset="0" stop-color="#8a2337"/><stop offset=".55" stop-color="#561321"/><stop offset="1" stop-color="#2a0910"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" rx="${rx}" fill="url(#bg)"/>`;

const iconSvg = (size, { maskable = false, rounded = false } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  ${bg(512, 512, rounded ? 112 : 0)}
  ${[...Array(18)].map((_, i) => `<circle cx="${(i * 97) % 512}" cy="${(i * 53 + 31) % 512}" r="${i % 3 ? 2.2 : 3.4}" fill="#fdfaf3" opacity=".35"/>`).join("")}
  ${emblem(maskable ? 0.72 : 0.88, 256, 262)}
</svg>`;

const splashSvg = (w, h) => {
  const s = Math.min(w, h);
  const iconSize = s * 0.34;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="sbg" cx="50%" cy="38%" r="75%">
      <stop offset="0" stop-color="#1a4232"/><stop offset=".6" stop-color="#0e241b"/><stop offset="1" stop-color="#08140f"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e2c07a" stop-opacity=".28"/><stop offset="1" stop-color="#e2c07a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sbg)"/>
  ${[...Array(60)].map((_, i) => `<circle cx="${(i * 173) % w}" cy="${(i * 311 + 47) % h}" r="${(i % 4) + 1.5}" fill="#fdfaf3" opacity="${0.15 + (i % 5) * 0.08}"/>`).join("")}
  <circle cx="${w / 2}" cy="${h * 0.42}" r="${iconSize * 1.1}" fill="url(#glow)"/>
  <svg x="${w / 2 - iconSize / 2}" y="${h * 0.42 - iconSize / 2}" width="${iconSize}" height="${iconSize}" viewBox="0 0 512 512">
    ${bg(512, 512, 112)}
    ${emblem(0.86, 256, 262)}
  </svg>
  <text x="${w / 2}" y="${h * 0.42 + iconSize * 0.95}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${s * 0.075}" fill="#fdfaf3">Christmas Movie Club</text>
  <text x="${w / 2}" y="${h * 0.42 + iconSize * 0.95 + s * 0.065}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${s * 0.028}" letter-spacing="${s * 0.008}" fill="#e2c07a">YOUR CHRISTMAS MOVIE DESTINATION</text>
</svg>`;
};

const png = (svg, file) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);

await png(iconSvg(192), pub("icons/icon-192.png"));
await png(iconSvg(512), pub("icons/icon-512.png"));
await png(iconSvg(192, { maskable: true }), pub("icons/maskable-192.png"));
await png(iconSvg(512, { maskable: true }), pub("icons/maskable-512.png"));
await png(iconSvg(180), pub("icons/apple-touch-icon.png"));
await png(iconSvg(32, { rounded: true }), pub("icons/favicon-32.png"));
fs.writeFileSync(pub("icons/icon.svg"), iconSvg(512, { rounded: true }));

// Keep in sync with SPLASH in src/app/layout.tsx
const SPLASH = [[430, 932, 3], [440, 956, 3], [393, 852, 3], [402, 874, 3], [428, 926, 3], [390, 844, 3], [375, 812, 3], [414, 896, 3], [414, 896, 2], [414, 736, 3], [375, 667, 2], [820, 1180, 2], [834, 1194, 2], [1024, 1366, 2]];
for (const [w, h, r] of SPLASH) await png(splashSvg(w * r, h * r), pub(`splash/splash-${w * r}x${h * r}.png`));
console.log("Icons and splash screens written to public/");
