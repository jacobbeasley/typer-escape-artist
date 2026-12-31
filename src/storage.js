import { LEVELS } from "./data/levels.js";
import { createBonusLevelDef, resolveLevelDef } from "./data/bonus-themes.js";
import { generateLevelMaze, ensureOptionalDragon } from "./maze-gen.js";

export const STORAGE_KEY = "tea_game_state_v1";
export const MAX_HEARTS = 3;

function getStore(customStorage) {
  if (customStorage) return customStorage;
  if (typeof globalThis !== "undefined" && globalThis.localStorage) return globalThis.localStorage;
  return null;
}

export function defaultState() {
  return {
    version: 1,
    activeProfileId: null,
    resumeScene: { screen: "home" },
    settings: {
      sfxMuted: false,
      bgmEnabled: false,
      voiceEnabled: true,
      showKeyboard: true,
      showDpad: "auto"
    },
    profiles: [],
    hallOfFame: []
  };
}

export function loadState(customStorage) {
  const store = getStore(customStorage);
  if (!store) return defaultState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      resumeScene: parsed.resumeScene || { screen: "home" },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame : []
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state, customStorage) {
  const store = getStore(customStorage);
  if (!store) return state;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Unable to save to localStorage:", err);
  }
  return state;
}

export function setResumeScene(scene, customStorage) {
  const state = loadState(customStorage);
  state.resumeScene = scene || { screen: "home" };
  saveState(state, customStorage);
  return state;
}

export function buildAllProfileMazes(seed) {
  const levels = {};
  LEVELS.forEach((lvl, idx) => {
    const maze = generateLevelMaze(lvl, seed);
    levels[lvl.id] = {
      unlocked: idx === 0,
      completed: false,
      levelStars: 0,
      monsterStars: 0,
      bestWpm: 0,
      bestAcc: 0,
      clearedMonsterIds: [],
      exploredTiles: [`${maze.start.x},${maze.start.y}`],
      playerTile: { ...maze.start },
      maze
    };
  });
  return levels;
}

/**
 * Ensures a procedural Bonus Level (Lv.8+) exists on the profile without storing
 * giant grids permanently (mazes hydrate deterministically from profile.seed).
 */
export function ensureBonusLevel(profile, levelNumber) {
  const num = Math.max(8, Number(levelNumber) || 8);
  const def = createBonusLevelDef(num, profile.seed);
  if (!profile.levels) profile.levels = {};
  if (!profile.levels[def.id]) {
    const maze = generateLevelMaze(def, profile.seed);
    profile.levels[def.id] = {
      unlocked: true,
      completed: false,
      isBonus: true,
      number: num,
      levelStars: 0,
      monsterStars: 0,
      bestWpm: 0,
      bestAcc: 0,
      clearedMonsterIds: [],
      exploredTiles: [`${maze.start.x},${maze.start.y}`],
      playerTile: { ...maze.start }
    };
  } else {
    profile.levels[def.id].unlocked = true;
  }
  return { def, levelState: profile.levels[def.id] };
}

/**
 * Hydrates the maze grid deterministically on demand (keeps localStorage tiny for infinite worlds!).
 */
export function getOrHydrateMaze(profile, levelId) {
  const def = resolveLevelDef(levelId, profile.seed);
  const lv = profile.levels?.[def.id];
  if (lv && lv.maze && Array.isArray(lv.maze.grid)) {
    ensureOptionalDragon(lv.maze, def, profile.seed);
    return lv.maze;
  }
  return generateLevelMaze(def, profile.seed);
}

export function recomputeProfileTotals(profile) {
  let totalStars = 0;
  let bestWpm = Number(profile.bestWpm || 0);
  let highestLevel = 1;
  Object.entries(profile.levels || {}).forEach(([id, lv]) => {
    if (!lv) return;
    totalStars += Number(lv.monsterStars || 0) + Number(lv.levelStars || 0);
    if (Number(lv.bestWpm || 0) > bestWpm) bestWpm = Number(lv.bestWpm || 0);
    if (lv.unlocked) {
      const def = resolveLevelDef(id, profile.seed);
      highestLevel = Math.max(highestLevel, def.number || 1);
    }
  });
  profile.totalStars = totalStars;
  profile.bestWpm = Math.round(bestWpm * 10) / 10;
  profile.highestLevel = highestLevel;
  return profile;
}

export function createProfile(name, heroId, customStorage, explicitSeed = null) {
  const state = loadState(customStorage);
  const cleanName = String(name || "Runner").trim().slice(0, 18) || "Runner";
  const seed = explicitSeed ?? Math.floor(Math.random() * 90000000 + 100000);
  const levels = buildAllProfileMazes(seed);
  const firstMaze = levels[LEVELS[0].id].maze;
  const profile = {
    id: `prof_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    name: cleanName,
    heroId: heroId || "erica",
    seed,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    hearts: MAX_HEARTS,
    totalStars: 0,
    bestWpm: 0,
    highestLevel: 1,
    questFinished: false,
    bonusUnlocked: false,
    activeSession: {
      levelId: LEVELS[0].id,
      playerTile: { ...firstMaze.start }
    },
    levels
  };
  state.profiles.unshift(profile);
  state.activeProfileId = profile.id;
  saveState(state, customStorage);
  return { state, profile };
}

export function getActiveProfile(state) {
  if (!state || !Array.isArray(state.profiles)) return null;
  return state.profiles.find((p) => p.id === state.activeProfileId) || null;
}

export function selectProfile(profileId, customStorage) {
  const state = loadState(customStorage);
  const exists = state.profiles.some((p) => p.id === profileId);
  if (exists) {
    state.activeProfileId = profileId;
    saveState(state, customStorage);
  }
  return state;
}

export function deleteProfile(profileId, customStorage) {
  const state = loadState(customStorage);
  state.profiles = state.profiles.filter((p) => p.id !== profileId);
  if (state.activeProfileId === profileId) {
    state.activeProfileId = state.profiles[0]?.id || null;
  }
  if (state.resumeScene?.profileId === profileId) {
    state.resumeScene = { screen: "home" };
  }
  saveState(state, customStorage);
  return state;
}

function appendFamilyStarEvent(profile, prevStars, gameId, activity, customStorage) {
  const delta = Number(profile.totalStars || 0) - Number(prevStars || 0);
  if (delta <= 0) return;
  const ts = new Date().toISOString();
  if (!Array.isArray(profile.starHistory)) profile.starHistory = [];
  profile.starHistory.push({ ts, delta, totalAfter: profile.totalStars, activity: activity || "Quest Milestone" });
  if (profile.starHistory.length > 150) profile.starHistory = profile.starHistory.slice(-150);
  const store = customStorage || (typeof globalThis !== "undefined" ? globalThis.localStorage : null);
  if (!store) return;
  try {
    const raw = store.getItem("fqa_star_ledger_v1");
    const parsed = raw ? JSON.parse(raw) : [];
    const arr = Array.isArray(parsed) ? parsed : [];
    arr.push({
      ts,
      player: profile.name || "Player",
      heroId: profile.heroId || "erica",
      gameId,
      delta,
      totalAfter: profile.totalStars,
      activity: activity || "Quest Milestone"
    });
    store.setItem("fqa_star_ledger_v1", JSON.stringify(arr.slice(-600)));
  } catch {}
}

export function updateProfile(profileId, updater, customStorage) {
  const state = loadState(customStorage);
  const profile = state.profiles.find((p) => p.id === profileId);
  if (!profile) return { state, profile: null };
  const prevStars = Number(profile.totalStars || 0);
  updater(profile, state);
  profile.updatedAt = new Date().toISOString();
  recomputeProfileTotals(profile);
  const act = profile.activeSession?.levelId ? `World: ${profile.activeSession.levelId}` : "Maze Quest";
  appendFamilyStarEvent(profile, prevStars, "typer-escape-artist", act, customStorage);
  saveState(state, customStorage);
  return { state, profile };
}

export function updateSettings(patch, customStorage) {
  const state = loadState(customStorage);
  state.settings = { ...state.settings, ...patch };
  saveState(state, customStorage);
  return state;
}

export function resetProfileQuest(profileId, customStorage, explicitSeed = null) {
  return updateProfile(
    profileId,
    (profile) => {
      const seed = explicitSeed ?? Math.floor(Math.random() * 90000000 + 100000);
      profile.seed = seed;
      profile.hearts = MAX_HEARTS;
      profile.questFinished = false;
      profile.bonusUnlocked = false;
      profile.levels = buildAllProfileMazes(seed);
      const firstMaze = profile.levels[LEVELS[0].id].maze;
      profile.activeSession = {
        levelId: LEVELS[0].id,
        playerTile: { ...firstMaze.start }
      };
    },
    customStorage
  );
}

export function addHallOfFameEntry(entry, customStorage) {
  const state = loadState(customStorage);
  const record = {
    id: `hof_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
    name: String(entry.name || "Runner").trim().slice(0, 18) || "Runner",
    heroId: entry.heroId || "erica",
    stars: Math.max(0, Number(entry.stars || 0)),
    bestWpm: Math.round(Math.max(0, Number(entry.bestWpm || 0)) * 10) / 10,
    levelReached: Number(entry.levelReached || 1),
    levelName: String(entry.levelName || "Nursery"),
    outcome: entry.outcome === "victory" ? "victory" : "caught",
    date: new Date().toISOString()
  };
  state.hallOfFame.push(record);
  state.hallOfFame.sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    if (b.bestWpm !== a.bestWpm) return b.bestWpm - a.bestWpm;
    return b.levelReached - a.levelReached;
  });
  state.hallOfFame = state.hallOfFame.slice(0, 50);
  saveState(state, customStorage);
  return { state, record };
}

export function getHallOfFame(customStorage) {
  const state = loadState(customStorage);
  return state.hallOfFame;
}
