import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { HEROES } from "../src/data/heroes.js";
import { LEVELS } from "../src/data/levels.js";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const COPY_DIRS = ["styles", "src", "assets"];
const COPY_FILES = ["favicon.svg", "LICENSE", "manifest.webmanifest"];

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out.sort();
}

function computeContentHash() {
  const hash = crypto.createHash("sha256");
  const targets = [
    path.join(ROOT, "index.html"),
    ...COPY_FILES.map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)),
    ...COPY_DIRS.flatMap((d) => walkFiles(path.join(ROOT, d)))
  ];
  for (const file of targets) {
    hash.update(path.relative(ROOT, file).replace(/\\/g, "/"));
    hash.update(fs.readFileSync(file));
  }
  return hash.digest("hex").slice(0, 8);
}

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function build() {
  const version = computeContentHash();
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  for (const dir of COPY_DIRS) {
    copyRecursive(path.join(ROOT, dir), path.join(DIST, dir));
  }
  for (const file of COPY_FILES) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, file));
  }

  // Stamp cache-busting version into index.html
  let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  html = html.replace(/(href|src)="(\.\/(?:styles|src|favicon)[^"?]+)"/g, `$1="$2?v=${version}"`);
  html = html.replace(
    "</head>",
    `  <script>window.__ASSET_VERSION__ = "${version}";</script>\n</head>`
  );
  fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");

  // Stamp versioned Service Worker into dist/sw.js
  if (fs.existsSync(path.join(ROOT, "sw.js"))) {
    const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8").replace(/__SW_VERSION__/g, version);
    fs.writeFileSync(path.join(DIST, "sw.js"), sw, "utf8");
  }

  // Prevent GitHub Pages Jekyll interference
  fs.writeFileSync(path.join(DIST, ".nojekyll"), "", "utf8");

  // Validate all referenced hero sprites, monster sprites, and BGM files exist in dist/
  const requiredAssets = [
    "./assets/music/menu.mp3",
    "./assets/music/chase.mp3",
    "./assets/music/boss.mp3",
    "./assets/music/victory.mp3",
    ...HEROES.flatMap((h) => [h.sprite, h.sheet].filter(Boolean)),
    ...LEVELS.map((l) => l.bgm),
    ...LEVELS.map((l) => l.tileset).filter(Boolean),
    ...LEVELS.flatMap((l) => [l.boss?.sprite, ...l.monsters.map((m) => m.sprite)].filter(Boolean))
  ];
  const missing = requiredAssets.filter((rel) => !fs.existsSync(path.join(DIST, rel.replace(/^\.\//, ""))));
  if (missing.length > 0) {
    console.error("Build failed! Missing referenced assets:", missing);
    process.exit(1);
  }

  console.log(`Built Typer Escape Artist -> dist/ (cache-bust version: ${version}, verified ${requiredAssets.length} assets)`);
}

build();
