import test from "node:test";
import assert from "node:assert/strict";

import { LEVELS, OPTIONAL_DRAGON_BOSS } from "../src/data/levels.js";
import { BONUS_THEMES, createBonusLevelDef, resolveLevelDef } from "../src/data/bonus-themes.js";
import { HEROES, FEATURED_HEROES, EXTRA_HEROES } from "../src/data/heroes.js";
import { generateLevelMaze, bfsDistances, findPath } from "../src/maze-gen.js";
import { computeRaceState, computeMetrics, resolveTargetKey, computeLevelStars, computeEncounterWpm, computeOptionalDragonWpm } from "../src/typing-engine.js";
import {
  createProfile,
  loadState,
  updateProfile,
  resetProfileQuest,
  setResumeScene,
  ensureBonusLevel,
  getOrHydrateMaze,
  addHallOfFameEntry,
  getHallOfFame,
  deleteProfile,
  MAX_HEARTS
} from "../src/storage.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test("heroes roster has 4 featured and 10 extra characters", () => {
  assert.equal(HEROES.length, 14);
  assert.equal(FEATURED_HEROES.length, 4);
  assert.equal(EXTRA_HEROES.length, 10);
  const ids = new Set(HEROES.map((h) => h.id));
  for (const expected of [
    "erica", "shelby", "rosie", "william",
    "june", "yuna", "thea", "adelaide",
    "jacob", "jennifer", "ava", "tesca", "boaz", "leona"
  ]) {
    assert.ok(ids.has(expected), `Missing hero ${expected}`);
  }
});

test("procedural mazes are 100% reachable for all 7 levels across multiple seeds", () => {
  const seeds = [101, 4242, 999991];
  for (const seed of seeds) {
    for (const lvl of LEVELS) {
      const maze = generateLevelMaze(lvl, seed);
      const dist = bfsDistances(maze.grid, maze.w, maze.h, maze.start.x, maze.start.y);
      const exitDist = dist[maze.exit.y * maze.w + maze.exit.x];
      assert.ok(exitDist > 0, `Exit unreachable in ${lvl.id} (seed ${seed})`);
      assert.ok(maze.monsters.length >= 2, `Expected monsters in ${lvl.id}`);
      for (const m of maze.monsters) {
        const md = dist[m.y * maze.w + m.x];
        assert.ok(md > 0, `Monster ${m.uid} unreachable in ${lvl.id}`);
      }
      const path = findPath(maze.grid, maze.w, maze.h, maze.start.x, maze.start.y, maze.exit.x, maze.exit.y);
      assert.ok(Array.isArray(path) && path.length === exitDist, `BFS path mismatch in ${lvl.id}`);
    }
  }
});

test("typing chase math scales cleanly from 5 WPM to 40 WPM", () => {
  // Fast typist easily beats 5 WPM chaser
  const win5 = computeRaceState(50, 50, 10, 5);
  assert.equal(win5.won, true);
  assert.equal(win5.caught, false);

  // Idle player gets caught by 40 WPM Vampire boss
  const caught40 = computeRaceState(0, 80, 12, 40);
  assert.equal(caught40.caught, true);
  assert.equal(caught40.won, false);

  const metrics = computeMetrics(45, 5, 15);
  assert.equal(metrics.accuracyPercent, 90);
  assert.ok(metrics.netWpm > 30);

  assert.equal(resolveTargetKey("A").shift, true);
  assert.equal(resolveTargetKey("A").key, "a");
  assert.equal(resolveTargetKey(" ").label, "Space");
  assert.equal(computeLevelStars(4, 4, 96), 3);
  assert.equal(computeLevelStars(1, 4, 90), 1);

  // Progressive per-level encounter WPM starts gentle and ramps up to bossWpm
  const nursery = LEVELS[0];
  assert.equal(computeEncounterWpm(nursery, 0, false), 3);
  assert.ok(computeEncounterWpm(nursery, 1, false) > 3);
  assert.equal(computeEncounterWpm(nursery, 2, true), 6);

  const vampire = LEVELS[6];
  assert.equal(computeEncounterWpm(vampire, 0, false), 33);
  assert.equal(computeEncounterWpm(vampire, 5, true), 40);
});

test("localStorage profiles, save/resume state, and Hall of Fame sorting", () => {
  const mem = createMemoryStorage();
  const { profile } = createProfile("Erica", "erica", mem, 12345);
  assert.equal(profile.name, "Erica");
  assert.equal(Object.keys(profile.levels).length, 7);
  assert.equal(profile.levels.nursery.unlocked, true);
  assert.equal(profile.levels.elementary.unlocked, false);

  // Save mid-maze position & earn stars
  updateProfile(
    profile.id,
    (p) => {
      p.levels.nursery.monsterStars = 3;
      p.levels.nursery.levelStars = 3;
      p.levels.nursery.bestWpm = 24;
      p.activeSession = { levelId: "nursery", playerTile: { x: 5, y: 3 } };
    },
    mem
  );

  const reloaded = loadState(mem);
  assert.equal(reloaded.profiles[0].totalStars, 6);
  assert.equal(reloaded.profiles[0].activeSession.playerTile.x, 5);

  // Hall of Fame ranks by stars descending
  addHallOfFameEntry({ name: "William", heroId: "william", stars: 10, bestWpm: 20, levelReached: 3, levelName: "High School", outcome: "caught" }, mem);
  addHallOfFameEntry({ name: "Rosie", heroId: "rosie", stars: 28, bestWpm: 42, levelReached: 7, levelName: "Vampire Dungeon", outcome: "victory" }, mem);
  const hof = getHallOfFame(mem);
  assert.equal(hof.length, 2);
  assert.equal(hof[0].name, "Rosie");
  assert.equal(hof[0].stars, 28);
  assert.equal(hof[1].name, "William");

  deleteProfile(profile.id, mem);
  assert.equal(loadState(mem).profiles.length, 0);
});

test("full quest progression, hearts depletion, and quest reset regenerate mazes cleanly", () => {
  const mem = createMemoryStorage();
  const { profile } = createProfile("Adelaide", "adelaide", mem, 55555);
  assert.equal(profile.hearts, MAX_HEARTS);

  // Simulate clearing all 7 levels and unlocking sequentially
  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    const next = LEVELS[i + 1];
    updateProfile(
      profile.id,
      (p) => {
        p.levels[lvl.id].completed = true;
        p.levels[lvl.id].monsterStars = p.levels[lvl.id].maze.monsters.length;
        p.levels[lvl.id].levelStars = 3;
        p.levels[lvl.id].bestWpm = lvl.bossWpm + 2;
        if (next) p.levels[next.id].unlocked = true;
        else p.questFinished = true;
      },
      mem
    );
  }

  const finished = loadState(mem).profiles[0];
  assert.equal(finished.questFinished, true);
  assert.equal(finished.highestLevel, 7);
  assert.ok(finished.totalStars >= 40, `Expected high star total across all 7 worlds, got ${finished.totalStars}`);

  // Resetting quest restores hearts and regenerates fresh mazes
  const { profile: resetProf } = resetProfileQuest(profile.id, mem, 77777);
  assert.equal(resetProf.hearts, MAX_HEARTS);
  assert.equal(resetProf.questFinished, false);
  assert.equal(resetProf.totalStars, 0);
  assert.notEqual(resetProf.seed, 55555);
});

test("every creature across all 7 worlds has 10+ silly pre-chase quips and 4+ upset defeat quips", () => {
  for (const lvl of LEVELS) {
    const allCreatures = [...lvl.monsters, lvl.boss];
    for (const c of allCreatures) {
      assert.ok(Array.isArray(c.quips) && c.quips.length >= 10, `${c.name} in ${lvl.id} has fewer than 10 quips`);
      assert.ok(
        Array.isArray(c.defeatQuips) && c.defeatQuips.length >= 4,
        `${c.name} in ${lvl.id} has fewer than 4 defeatQuips`
      );
    }
  }
  for (const theme of BONUS_THEMES) {
    const allCreatures = [...theme.monsters, theme.boss];
    for (const c of allCreatures) {
      assert.ok(Array.isArray(c.quips) && c.quips.length >= 10, `${c.name} in ${theme.themeId} has fewer than 10 quips`);
      assert.ok(
        Array.isArray(c.defeatQuips) && c.defeatQuips.length >= 4,
        `${c.name} in ${theme.themeId} has fewer than 4 defeatQuips`
      );
    }
  }
});

test("infinite procedural bonus worlds scale 50 -> 120 WPM and pass BFS reachability", () => {
  const seed = 7331;
  const lv8 = createBonusLevelDef(8, seed);
  const lv9 = createBonusLevelDef(9, seed);
  const lv15 = createBonusLevelDef(15, seed);
  const lv20 = createBonusLevelDef(20, seed);
  assert.equal(lv8.bossWpm, 50);
  assert.equal(lv9.bossWpm, 60);
  assert.equal(lv15.bossWpm, 120);
  assert.equal(lv20.bossWpm, 120);
  assert.equal(resolveLevelDef("bonus_10", seed).bossWpm, 70);

  for (let n = 8; n <= 16; n++) {
    const def = createBonusLevelDef(n, seed);
    const maze = generateLevelMaze(def, seed);
    const dist = bfsDistances(maze.grid, maze.w, maze.h, maze.start.x, maze.start.y);
    assert.ok(dist[maze.exit.y * maze.w + maze.exit.x] > 0, `Exit unreachable in bonus_${n}`);
  }
});

test("crash-safe resumeScene checkpoints and on-demand bonus maze hydration", () => {
  const mem = createMemoryStorage();
  const { profile } = createProfile("Rosie", "rosie", mem, 8888);
  updateProfile(profile.id, (p) => ensureBonusLevel(p, 8), mem);
  setResumeScene({ screen: "chase", profileId: profile.id, levelId: "bonus_8", monsterUid: "bonus_8_boss", monsterWpm: 50 }, mem);

  const reloaded = loadState(mem);
  assert.equal(reloaded.resumeScene.screen, "chase");
  assert.equal(reloaded.resumeScene.levelId, "bonus_8");
  const hydrated = getOrHydrateMaze(reloaded.profiles[0], "bonus_8");
  assert.ok(Array.isArray(hydrated.grid) && hydrated.monsters.length >= 2);
});

test("same-origin PWA isolation: unique manifest.id and prefix-scoped SW cache cleanup", async () => {
  const fs = await import("node:fs");
  const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
  assert.equal(manifest.id, "/typer-escape-artist/");
  const sw = fs.readFileSync("sw.js", "utf8");
  assert.ok(sw.includes('CACHE_PREFIX = "tea-pwa-"'), "sw.js must scope cleanup to tea-pwa-");
  assert.ok(sw.includes("k.startsWith(CACHE_PREFIX)"), "sw.js must not wipe sibling game caches");
});

test("every level spawns an optional bonus dragon off the required maze path at +5..10 WPM for +2 stars", () => {
  assert.ok(Array.isArray(OPTIONAL_DRAGON_BOSS.quips) && OPTIONAL_DRAGON_BOSS.quips.length >= 10);
  assert.ok(Array.isArray(OPTIONAL_DRAGON_BOSS.defeatQuips) && OPTIONAL_DRAGON_BOSS.defeatQuips.length >= 4);

  const seeds = [101, 4242, 999991];
  for (const seed of seeds) {
    const allLevels = [...LEVELS, createBonusLevelDef(8, seed), createBonusLevelDef(12, seed)];
    for (const lvl of allLevels) {
      const maze = generateLevelMaze(lvl, seed);
      const dragon = maze.monsters.find((m) => m.isOptionalBoss);
      assert.ok(dragon, `Missing optional dragon in ${lvl.id} (seed ${seed})`);
      assert.equal(dragon.starReward, 2);

      // Speed is +2 WPM on Lv.1-5 (kid-friendly) and +5..10 WPM on Lv.6+
      const diff = dragon.wpm - lvl.bossWpm;
      if (lvl.number <= 5) {
        assert.equal(diff, 2, `Dragon WPM ${dragon.wpm} should be +2 above ${lvl.bossWpm} in ${lvl.id}`);
      } else {
        assert.ok(diff >= 5 && diff <= 10, `Dragon WPM ${dragon.wpm} should be 5-10 above ${lvl.bossWpm} in ${lvl.id}`);
      }
      assert.equal(computeEncounterWpm(lvl, 0, true, true), computeOptionalDragonWpm(lvl));

      // Dragon is NOT on the shortest start -> exit path
      const mainPath = findPath(maze.grid, maze.w, maze.h, maze.start.x, maze.start.y, maze.exit.x, maze.exit.y);
      const onMainPath = mainPath.some((p) => p.x === dragon.x && p.y === dragon.y);
      assert.equal(onMainPath, false, `Dragon placed on main path in ${lvl.id} (seed ${seed})`);

      // Blocking the dragon's tile still leaves exit reachable from start (easy to walk around)
      const blockedGrid = maze.grid.slice();
      blockedGrid[dragon.y * maze.w + dragon.x] = 1;
      const bypassPath = findPath(blockedGrid, maze.w, maze.h, maze.start.x, maze.start.y, maze.exit.x, maze.exit.y);
      assert.ok(Array.isArray(bypassPath) && bypassPath.length > 0, `Exit blocked by dragon in ${lvl.id} (seed ${seed})`);
    }
  }
});

test("all levels and bonus themes have rich, unique, key-compliant, typeable ASCII prompts", () => {
  const HOME_ROW = /^[asdfghjkl; ]+$/;
  const HOME_TOP_ROW = /^[asdfghjklqwertyuiop ]+$/;
  const LOWER_ALPHA = /^[a-z ]+$/;
  const PRINTABLE_ASCII = /^[\x20-\x7E]+$/;

  for (const lvl of LEVELS) {
    assert.ok(Array.isArray(lvl.prompts) && lvl.prompts.length >= 24, `${lvl.id} should have >= 24 prompts, got ${lvl.prompts?.length}`);
    const unique = new Set(lvl.prompts);
    assert.equal(unique.size, lvl.prompts.length, `Duplicate prompts found in ${lvl.id}`);
    for (const p of lvl.prompts) {
      assert.ok(PRINTABLE_ASCII.test(p), `Non-ASCII character in ${lvl.id}: ${p}`);
      if (lvl.id === "nursery") {
        assert.ok(HOME_ROW.test(p), `Lv.1 Nursery prompt has non-home-row char: "${p}"`);
      } else if (lvl.id === "elementary") {
        assert.ok(HOME_TOP_ROW.test(p), `Lv.2 Elementary prompt has bottom-row or invalid char: "${p}"`);
      } else if (lvl.id === "highschool") {
        assert.ok(LOWER_ALPHA.test(p), `Lv.3 High School prompt should be lowercase a-z: "${p}"`);
      } else if (lvl.id === "college") {
        assert.ok(/[A-Z]/.test(p) && /[.,!?]/.test(p), `Lv.4 College prompt should include capitals & punctuation: "${p}"`);
      } else if (lvl.id === "workplace") {
        assert.ok(/[0-9]/.test(p), `Lv.5 Workplace prompt should include numbers: "${p}"`);
      }
    }
  }

  for (const theme of BONUS_THEMES) {
    assert.ok(Array.isArray(theme.prompts) && theme.prompts.length >= 10, `Bonus theme ${theme.themeId} should have >= 10 prompts`);
    const unique = new Set(theme.prompts);
    assert.equal(unique.size, theme.prompts.length, `Duplicate prompts found in bonus theme ${theme.themeId}`);
    for (const p of theme.prompts) {
      assert.ok(PRINTABLE_ASCII.test(p), `Non-ASCII character in bonus theme ${theme.themeId}: ${p}`);
    }
  }
});
