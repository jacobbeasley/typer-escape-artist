# ★ Typer Escape Artist ★

An 8-bit cutesy RPG maze exploration & typing-chase browser game! Explore procedurally generated scrolling mazes across 7 themed worlds, laugh at silly monsters (*"I like hamburgers!"*), and type quickly to outrun them and collect Stars for the **Hall of Fame**.

### 🎮 [▶ PLAY NOW ON GITHUB PAGES](https://jacobbeasley.github.io/typer-escape-artist/)

![Typer Escape Artist Gameplay Demo](./assets/demo.gif)

---

## Features

- **Zero Backend, Minimal Dependencies**: Pure HTML5, CSS3, Vanilla ES Modules, Canvas/SVG 8-bit graphics, and Web Audio API synthesis. All profiles, quests, mazes, and Hall of Fame entries save locally in `localStorage`.
- **14 Playable Animated Heroes** (4 featured + 10 bonus characters in the More Characters modal, each with 3×4 directional running/crawling sprite sheets):
  - **Erica** — Curly messy brown ponytail, navy tunic & sneakers
  - **Shelby** — Messy long blonde hair & tattered jean dress
  - **Rosie** — Blonde bob & bright orange dance leotard
  - **William** — Short brown buzz cut & green tee
  - **June** — Pink glasses, blonde bun & blue jeans
  - **Yuna** — Little toddler with brown braided hair & yellow dress
  - **Thea** — Medium-length black hair & red princess dress
  - **Adelaide** — Chubby toddler with short black hair, ice-cream cone T-shirt & short shorts
  - **Jacob** — Messy brown curly hair, black leather armor, big sword on back & checking his phone
  - **Jennifer** — Curly high ponytail, cozy sweater & carrying a large red purse
  - **Ava** — Sandy blonde mid-length hair in a chunky pastel mech suit
  - **Tesca** — Little girl in a cozy oversized T-shirt
  - **Boaz** — Little boy with sandy blonde hair carrying a red toy car
  - **Leona** — Turbo-crawling baby with short blonde hair & giant fluffy diaper
- **7 Themed Worlds (5 WPM → 40 WPM)**:
  1. **Nursery** (5–8 WPM) — Home row basics (`a s d f j k l ;`)
  2. **Elementary School** (10–14 WPM) — Home + Top row
  3. **High School** (15–20 WPM) — Full lowercase alphabet
  4. **College** (22–26 WPM) — Shift Capitals & basic punctuation
  5. **Workplace** (28–32 WPM) — Numbers & everyday punctuation
  6. **Dungeon** (34–37 WPM) — Multi-clause sentences
  7. **Vampire Dungeon** (40 WPM) — Full sentences & Count Snackula!
- **Procedurally Generated Scrolling Mazes**: Randomly generated per profile when starting a quest, progressively larger and more challenging, with a live corner minimap + fog-of-war.
- **Hall of Fame**: Finish Level 7 or run out of hearts to record your Name + Total Stars ★ in the browsable Hall of Fame shown right on the main screen—encouraging you to clear every monster on every level!
- **8-Bit Audio & Optional BGM**: Synthesized zero-latency 8-bit SFX (keystrokes, dialogue blips, accelerating chase tension pulse, star chimes, victory fanfares) plus optional level-specific & chase background music.
- **Play Anywhere**: Keyboard (`WASD` / Arrow keys), Mouse click-to-move or drag-to-move, and Mobile touch drag + on-screen D-pad.

---

## Controls

| Action | Desktop | Mouse / Touch |
| :--- | :--- | :--- |
| **Move in Maze** | `W A S D` or `Arrow Keys` | Click/Tap floor tile to pathfind, Drag to steer, or use Touch D-Pad |
| **Advance Dialogue** | `Space` or `Enter` | Click / Tap **RUN AWAY!** |
| **Typing Chase** | Type highlighted letters | Tap prompt box on mobile to open soft keyboard |
| **Save & Switch Profile** | Click **💾 Menu** anytime | Tap **💾 Menu** anytime |

---

## Local Development

Requires Node.js 20+ (no `npm install` needed—zero runtime dependencies!).

```bash
# Run automated unit tests (chase math, storage, Hall of Fame, maze BFS reachability)
npm test

# Build cache-busted production bundle into dist/
npm run build

# Serve locally on http://localhost:8080
npm run serve
```

---

## Credits & License

- **Background Music**: Curated tracks from [jacobbeasley/novelai-music-library](https://github.com/jacobbeasley/novelai-music-library).
- **Typing Chase Mechanics**: Inspired by The Sixth Academy's `typing-pace-racer`.
- **License**: Licensed under the [Apache License 2.0](./LICENSE).
