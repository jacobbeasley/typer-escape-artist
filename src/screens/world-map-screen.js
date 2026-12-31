import { LEVELS } from "../data/levels.js";
import { resolveLevelDef } from "../data/bonus-themes.js";
import { getHero } from "../data/heroes.js";
import { gameAudio } from "../audio.js";
import { assetUrl } from "../sprites.js";
import { MAX_HEARTS, getOrHydrateMaze } from "../storage.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderWorldMapScreen(rootEl, ctx) {
  const profile = ctx.getActiveProfile();
  if (!profile) {
    ctx.goHome();
    return () => {};
  }
  let selectedId = profile.activeSession?.levelId || LEVELS[0].id;
  gameAudio.playBgm("./assets/music/menu.mp3");

  function render() {
    const state = ctx.getState();
    const prof = ctx.getActiveProfile();
    if (!prof) return ctx.goHome();
    const hero = getHero(prof.heroId);
    const heartsStr = "❤️".repeat(Math.max(0, prof.hearts ?? MAX_HEARTS)) || "💔";
    const voiceLabel = state.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
    const sfxLabel = state.settings.sfxMuted ? "🔇" : "🔊";
    const bgmLabel = state.settings.bgmEnabled ? "🎵ON" : "🎵OFF";

    const bonusIds = Object.keys(prof.levels || {})
      .filter((k) => k.startsWith("bonus_"))
      .sort((a, b) => Number(a.split("_")[1]) - Number(b.split("_")[1]));
    const allWorlds = [...LEVELS, ...bonusIds.map((id) => resolveLevelDef(id, prof.seed))];

    const selLvl = allWorlds.find((l) => l.id === selectedId) || LEVELS[0];
    const selData = prof.levels[selLvl.id];
    const selMaze = getOrHydrateMaze(prof, selLvl.id);
    const selRequired = selMaze.monsters.filter((m) => !m.isOptionalBoss);
    const selClearedSet = new Set(selData?.clearedMonsterIds || []);
    const cleared = selRequired.filter((m) => selClearedSet.has(m.uid)).length;
    const totalM = selRequired.length;
    const selDragonCleared = selMaze.monsters.some((m) => m.isOptionalBoss && selClearedSet.has(m.uid));
    const earnedTotal = (selData?.monsterStars || 0) + (selData?.levelStars || 0);

    rootEl.innerHTML = `
      <div class="hud-bar">
        <div class="hud-group">
          <button type="button" class="btn btn-sm" id="btnBackProfiles">◀ Profiles</button>
          <img class="sprite-avatar-sm" src="${assetUrl(hero.sprite)}" alt="${esc(hero.name)}" />
          <span class="hud-title">${esc(prof.name)}</span>
        </div>
        <div class="hud-group">
          <span class="hud-pill hud-hearts-pill" title="Hearts">${heartsStr}</span>
          <span class="hud-pill hud-star-pill" id="hudStarCounter">★ ${prof.totalStars}</span>
          <button type="button" class="btn btn-icon" id="btnMapVoice" title="Toggle Voice Read-Aloud">${voiceLabel}</button>
          <button type="button" class="btn btn-icon" id="btnMapSfx">${sfxLabel}</button>
          <button type="button" class="btn btn-icon" id="btnMapBgm">${bgmLabel}</button>
        </div>
      </div>

      <div class="pixel-panel" style="padding:14px;margin-bottom:12px;">
        <div class="section-head">
          <h2>🗺 World Map — ${allWorlds.length > 7 ? `7 Main + ${allWorlds.length - 7} Bonus Worlds` : "7 Themed Escape Worlds"}</h2>
          <div class="hud-group">
            ${prof.bonusUnlocked ? `<button type="button" class="btn btn-gold btn-sm" id="btnReplayCutscene">🎬 Victory Cutscene</button>` : ""}
            <button type="button" class="btn btn-sm" id="btnBankHof" title="Browse Hall of Fame">🏆 Hall of Fame</button>
          </div>
        </div>

        <div class="world-grid">
          ${allWorlds.map((lvl) => {
            const ld = prof.levels[lvl.id];
            const unlocked = Boolean(ld?.unlocked);
            const isSel = lvl.id === selectedId;
            const c = (ld?.clearedMonsterIds || []).filter((uid) => !uid.endsWith("_dragon")).length;
            const dCleared = (ld?.clearedMonsterIds || []).some((uid) => uid.endsWith("_dragon"));
            const t = lvl.monsterCount;
            const lvStars = ld?.levelStars || 0;
            const starStr = unlocked ? "★".repeat(lvStars) + "☆".repeat(3 - lvStars) : "🔒 Locked";
            return `
              <div class="world-card${isSel ? " is-selected" : ""}${unlocked ? "" : " is-locked"}" data-level="${lvl.id}">
                <span class="world-num" style="background:${lvl.palette.badgeBg};">${lvl.isBonus ? "🚀 " : ""}LV.${lvl.number} · ${lvl.wpmRange}</span>
                <div class="world-name">${esc(lvl.name)}</div>
                <div class="world-meta">${esc(lvl.focus)}</div>
                <div class="world-meta" style="margin-top:6px;font-family:var(--font-mono);font-weight:800;">
                  ${starStr} · ${c}/${t} Monsters${dCleared ? " · 🐉" : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="pixel-panel-soft" style="padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-family:var(--font-mono);font-weight:900;font-size:16px;">
              LEVEL ${selLvl.number}: ${esc(selLvl.name.toUpperCase())} — ${esc(selLvl.subtitle)}
            </div>
            <div style="font-size:13px;color:var(--ink-muted);margin-top:3px;">
              Focus: <strong>${esc(selLvl.focus)}</strong> · Target: <strong>${selLvl.wpmRange}</strong> · Maze: <strong>${selLvl.mazeW}×${selLvl.mazeH}</strong>
            </div>
            <div style="font-size:12.5px;color:var(--ink-muted);margin-top:3px;">
              Monsters Escaped: <strong>${cleared}/${totalM}</strong>${selDragonCleared ? ` · <strong>🐉 Bonus Dragon ✓</strong>` : ""} · Level Stars Earned: <strong>★ ${earnedTotal}</strong> · Best Speed: <strong>${selData?.bestWpm || 0} WPM</strong>
            </div>
          </div>
          <div class="hud-group">
            <button type="button" class="btn btn-primary" id="btnEnterMaze" ${selData?.unlocked ? "" : "disabled"} style="font-size:14px;padding:10px 18px;">
              ▶ ENTER MAZE
            </button>
          </div>
        </div>
      </div>
    `;

    rootEl.querySelector("#btnBackProfiles")?.addEventListener("click", () => {
      gameAudio.playBack();
      ctx.goHome();
    });
    rootEl.querySelector("#btnMapVoice")?.addEventListener("click", () => {
      ctx.toggleVoice();
      render();
    });
    rootEl.querySelector("#btnMapSfx")?.addEventListener("click", () => {
      ctx.toggleSfx();
      render();
    });
    rootEl.querySelector("#btnMapBgm")?.addEventListener("click", () => {
      ctx.toggleBgm("./assets/music/menu.mp3");
      render();
    });
    rootEl.querySelector("#btnBankHof")?.addEventListener("click", () => {
      gameAudio.playClick();
      ctx.openHallOfFameModal();
    });
    rootEl.querySelector("#btnReplayCutscene")?.addEventListener("click", () => {
      gameAudio.playClick();
      ctx.goCutscene(LEVELS[6]);
    });
    rootEl.querySelectorAll("[data-level]").forEach((card) => {
      card.addEventListener("click", () => {
        const lid = card.dataset.level;
        if (!prof.levels[lid]?.unlocked) return;
        gameAudio.playClick();
        selectedId = lid;
        render();
      });
    });
    rootEl.querySelector("#btnEnterMaze")?.addEventListener("click", () => {
      if (!selData?.unlocked) return;
      gameAudio.playClick();
      ctx.goMaze(selLvl.id);
    });
  }

  render();
  return () => {};
}
