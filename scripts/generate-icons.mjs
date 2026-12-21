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

// Christmas-card artwork: a pine-green tree drawn as a film strip, red star and baubles,
// printed on cream card stock. Matches the site's paper / red / pine palette.
const INK = "#231710";
const RED = "#b8283a";
const PINE = "#2c6b4f";
const PAPER = "#faf4e8";

const emblem = (scale = 1, cx = 256, cy = 256) => `
<g transform="translate(${cx} ${cy}) scale(${scale}) translate(-256 -256)">
  <path d="M256 66l17 42 45 3-35 28 12 44-39-24-39 24 12-44-35-28 45-3z" fill="${RED}"/>
  <g fill="${PINE}">
    <path d="M256 168 L330 262 H182 Z"/>
    <path d="M256 222 L362 352 H150 Z"/>
    <path d="M256 288 L396 448 H116 Z"/>
  </g>
  <g fill="${PAPER}">
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${148 + i * 32}" y="418" width="16" height="14" rx="3"/>`).join("")}
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${180 + i * 32}" y="324" width="16" height="13" rx="3"/>`).join("")}
    ${[0, 1, 2].map((i) => `<rect x="${212 + i * 32}" y="238" width="16" height="12" rx="3"/>`).join("")}
  </g>
  <circle cx="214" cy="300" r="11" fill="${RED}"/><circle cx="304" cy="388" r="11" fill="${RED}"/><circle cx="292" cy="212" r="8" fill="${RED}"/>
  <circle cx="184" cy="392" r="8" fill="#e0b25a"/><circle cx="318" cy="292" r="8" fill="#e0b25a"/>
  <rect x="236" y="448" width="40" height="30" rx="4" fill="#7a4e2c"/>
</g>`;

// Cream card stock with a faint printed dot pattern.
const paper = (w, h, rx = 0, dots = 18, dotScale = 1) => `
  <rect width="${w}" height="${h}" rx="${rx}" fill="${PAPER}"/>
  ${[...Array(dots)].map((_, i) => `<circle cx="${(i * 97) % w}" cy="${(i * 53 + 31) % h}" r="${(i % 3 ? 2.4 : 3.4) * dotScale}" fill="${i % 2 ? RED : PINE}" opacity=".14"/>`).join("")}`;

// Airmail stripes, clipped to a frame of the given thickness.
const airmail = (w, h, t, rx = 0, id = "am") => `
  <defs>
    <pattern id="${id}" width="${t * 4.4}" height="${t * 4.4}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="${t * 4.4}" height="${t * 4.4}" fill="${PAPER}"/>
      <rect width="${t * 1.4}" height="${t * 4.4}" fill="${RED}"/>
      <rect x="${t * 2.2}" width="${t * 1.4}" height="${t * 4.4}" fill="${PINE}"/>
    </pattern>
    <mask id="${id}m"><rect width="${w}" height="${h}" rx="${rx}" fill="#fff"/><rect x="${t}" y="${t}" width="${w - 2 * t}" height="${h - 2 * t}" rx="${Math.max(0, rx - t)}" fill="#000"/></mask>
  </defs>
  <rect width="${w}" height="${h}" rx="${rx}" fill="url(#${id})" mask="url(#${id}m)"/>`;

const iconSvg = (size, { maskable = false, rounded = false } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  ${paper(512, 512, rounded ? 112 : 0)}
  ${maskable ? "" : airmail(512, 512, size < 64 ? 40 : 26, rounded ? 112 : 0)}
  ${maskable ? "" : `<rect x="44" y="44" width="424" height="424" rx="${rounded ? 76 : 10}" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="3"/>`}
  ${emblem(maskable ? 0.7 : size < 64 ? 0.9 : 0.78, 256, 262)}
</svg>`;

const splashSvg = (w, h) => {
  const s = Math.min(w, h);
  const iconSize = s * 0.36;
  const t = s * 0.028;
  const cy = h * 0.42;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  ${paper(w, h, 0, 90, s / 500)}
  ${airmail(w, h, t, 0, "sam")}
  <rect x="${t * 2}" y="${t * 2}" width="${w - t * 4}" height="${h - t * 4}" fill="none" stroke="${INK}" stroke-opacity=".15" stroke-width="${s * 0.003}"/>
  <svg x="${w / 2 - iconSize / 2}" y="${cy - iconSize / 2}" width="${iconSize}" height="${iconSize}" viewBox="0 0 512 512">
    ${emblem(1, 256, 262)}
  </svg>
  <text x="${w / 2}" y="${cy + iconSize * 0.78}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${s * 0.055}" fill="${RED}">Merry movie season</text>
  <text x="${w / 2}" y="${cy + iconSize * 0.78 + s * 0.095}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="${s * 0.08}" fill="${INK}">Christmas Movie Club</text>
  <text x="${w / 2}" y="${cy + iconSize * 0.78 + s * 0.155}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="bold" font-size="${s * 0.026}" letter-spacing="${s * 0.008}" fill="${PINE}">EST. EVERY DECEMBER</text>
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
