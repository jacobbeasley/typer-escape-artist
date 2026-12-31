# AGENTS.md — Typer Escape Artist

## Overview
**Typer Escape Artist** is a zero-dependency, static HTML5/CSS3/Vanilla ES Modules 8-bit RPG maze exploration & typing-chase PWA hosted on GitHub Pages (`/typer-escape-artist/`). All game state (profiles, mazes, settings, Hall of Fame, crash-safe `resumeScene`) is persisted in `localStorage` under `tea_game_state_v1`.

## Commands
Requires Node.js 20+ (no `npm install` needed):
- `npm test` — Run Node's built-in test runner (`node --test tests/*.test.js`). Always run before committing.
- `npm run build` — Build cache-busted static bundle into `dist/` (`scripts/build.mjs`).
- `npm run serve` — Serve locally via Python on `http://127.0.0.1:8085`.

## Architecture & Key Files
- `index.html`, `styles/main.css` — App shell (`#app`, `#modalRoot`) and retro 8-bit UI styles.
- `src/main.js` — Scene router (`goHome`, `goWorldMap`, `goMaze`, `goChase`, `goCutscene`), Hall of Fame modals, sprite preloading, and crash-safe `boot()` scene restoration.
- `src/storage.js` — `localStorage` persistence, profile lifecycle, Hall of Fame sorting, `getOrHydrateMaze()` (hydrates bonus worlds and backfills optional dragon bosses onto existing saved mazes).
- `src/maze-gen.js` — Seeded (`mulberry32`) recursive-backtracker maze generator with braiding loops, BFS distance/pathfinding (`bfsDistances`, `findPath`), exit/monster placement, and `ensureOptionalDragon()` off-path placement.
- `src/typing-engine.js` — Chase race physics (`computeRaceState`), WPM/accuracy metrics, progressive encounter WPM (`computeEncounterWpm`), optional dragon WPM (`computeOptionalDragonWpm`), level star scoring (`computeLevelStars`), and SVG QWERTY guide (`renderKeyboardSvg`).
- `src/sprites.js`, `src/audio.js`, `src/effects.js` — Canvas sprite/tile rendering, Web Audio API 8-bit SFX + BGM player, flying stars & confetti.
- `src/data/levels.js` — 7 main worlds (Nursery → Vampire Dungeon, 3–40 WPM), `OPTIONAL_DRAGON_BOSS` (`Ember the Bonus Dragon`), and 24 typing prompts per world.
- `src/data/bonus-themes.js` — 8 procedural bonus themes (Lv.8+, 50–120 WPM) with per-theme prompt pools (`>= 10` each) and `resolveLevelDef()`.
- `src/data/heroes.js` — 14 playable heroes (4 featured + 10 extra) with 3×4 directional sprite sheets.
- `src/screens/` — `profile-screen.js`, `world-map-screen.js`, `maze-screen.js`, `chase-screen.js`, `cutscene-screen.js`.
- `sw.js`, `manifest.webmanifest`, `src/pwa.js` — Offline PWA precaching and auto-update reload.

## Important Invariants & Conventions
- **Zero runtime npm dependencies**: Keep all app code vanilla ES modules; do not introduce build-required frameworks or runtime packages.
- **Relative asset paths (`./...`)**: Required so GitHub Pages subpath hosting (`/typer-escape-artist/`) works seamlessly.
- **Same-origin PWA isolation**: Keep `manifest.id` set to `"/typer-escape-artist/"` and `sw.js` cache cleanup strictly scoped to `CACHE_PREFIX = "tea-pwa-"` so sibling games on the same origin are never wiped.
- **Maze canvas sizing**: Keep `.maze-canvas` out of normal layout flow (`position: absolute; inset: 0;`) inside `.maze-stage` (`flex: 1 1 0; position: relative; overflow: hidden;`) and size using `stageEl.clientWidth` / `stageEl.clientHeight` to prevent `ResizeObserver` vertical expansion loops.
- **Tilesets (`assets/tiles/*.png`)**: `128×128` PNGs arranged as a seamless 2×2 grid of 64×64 pixel-art quads: `[0,0]` walkable floor, `[1,0]` solid wall, `[0,1]` decorative prop wall, `[1,1]` exit door. Maintain strong value contrast between lighter walkable floors and darker walls.
- **Optional Bonus Dragon**: Every level spawns `OPTIONAL_DRAGON_BOSS` off the shortest `start → exit` path (verified bypassable via BFS), `+2 WPM` faster than `level.bossWpm` on Lv.1–5 (kid-friendly) and `+5–10 WPM` faster on Lv.6+, rewarding `+2 ★` (1 regular + 1 bonus star). Skipping it must never penalize the level's required monster count or 3-star completion rating.
- **Typing Prompts**:
  - Must be 100% printable US-ASCII (`[\x20-\x7E]`) — never use curly quotes or em-dashes (`—`).
  - Follow each level's key progression (Lv.1 strictly home row `asdfghjkl; `, Lv.2 strictly home + top row `asdfghjklqwertyuiop `, Lv.3 lowercase `a–z`, Lv.4 capitals & punctuation, Lv.5 numbers & symbols).
  - `chase-screen.js` uses a per-level shuffled bag (`pickNextPrompt`) to avoid back-to-back repeats.
- **Keyboard Flow**: Primary actions on in-between modals (monster dialogue, chase victory, level escaped) should be auto-focused and advanceable with `Enter` (with a short open-guard timer to prevent accidental dismissal from held keys).
- **TTS Read-Aloud (`src/tts.js`)**: Enabled by default (`voiceEnabled: true`) with a `🗣️ Voice:ON/OFF` toggle on every screen alongside SFX & BGM. Reads monster encounter quips and victory/caught lines aloud; supports `{ force: true }` for explicit manual read-aloud triggers.
- **Family Quest Arcade Integration**:
  - `src/storage.js` appends timestamped star gains to `profile.starHistory` and the shared append-only `fqa_star_ledger_v1` key for the [Family Quest Arcade](https://jacobbeasley.github.io/family-quest-arcade/) Star Trophy Room.
  - `src/pwa.js` (`canShowArcadeReturnButton()`) shows the `🕹️ All Apps` link (`/family-quest-arcade/`) next to `📲 Install App` in normal browsers and when launched from the installed Family Quest Arcade PWA, while hiding it in standalone single-game PWA installs.
- **Open-Source Attribution**: Maintain `LICENSE` (Apache-2.0, Copyright 2026 Jacob Beasley), `NOTICE` (Section 4(d)), and the `🐙 GitHub Repo` footer link on the profile screen.

## Testing
`tests/game-core.test.js` validates hero roster, BFS maze reachability across seeds, chase math & WPM scaling, storage/Hall of Fame/resume checkpoints, monster quip counts, bonus world scaling, PWA isolation, optional dragon placement/WPM/rewards, and prompt uniqueness/ASCII/key-set compliance. Update or add tests whenever changing game logic, data, or invariants.
