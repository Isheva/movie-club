#!/usr/bin/env node
// Runs after `next build`: lists every file of the static export and writes out/sw.js
// with a precache manifest, so the whole catalog and all pages work offline.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
// Film pages are cached when opened; their small RSC payloads (index.txt) are precached for offline browsing.
const SKIP = [/^movie\/.+\/index\.html$/, /^splash\//, /^sw\.js$/, /\.map$/, /^404/, /^_not-found/, /\.DS_Store$/];

const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) walk(full);
    else files.push(path.relative(OUT, full).split(path.sep).join("/"));
  }
})(OUT);

const assets = files
  .filter((f) => !SKIP.some((r) => r.test(f)))
  .map((f) => (f.endsWith("index.html") ? `/${f.slice(0, -"index.html".length)}` : `/${f}`));

const hash = crypto.createHash("sha256");
for (const f of files.filter((f) => !SKIP.some((r) => r.test(f)))) hash.update(fs.readFileSync(path.join(OUT, f)));
const version = hash.digest("hex").slice(0, 12);

const tpl = fs.readFileSync(path.join(ROOT, "scripts/sw-template.js"), "utf8");
fs.writeFileSync(path.join(OUT, "sw.js"), tpl.replace("__VERSION__", version).replace("__ASSETS__", JSON.stringify(assets)));
console.log(`sw.js: ${assets.length} files precached (version ${version})`);
