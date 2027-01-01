import { LEVELS, OPTIONAL_DRAGON_BOSS } from "../data/levels.js";
import { resolveLevelDef } from "../data/bonus-themes.js";
import { getHero } from "../data/heroes.js";
import { gameAudio } from "../audio.js";
import { gameTts } from "../tts.js";
import { drawHeroSprite, drawMonsterSprite, drawMazeTile, drawStarIcon } from "../sprites.js";
import { findPath, isWalkable } from "../maze-gen.js";
import { updateProfile, updateSettings, ensureBonusLevel, getOrHydrateMaze, MAX_HEARTS } from "../storage.js";
import { computeLevelStars, computeEncounterWpm } from "../typing-engine.js";
import { launchConfettiShower } from "../effects.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderMazeScreen(rootEl, ctx, levelId) {
  const profile = ctx.getActiveProfile();
  if (!profile) {
    ctx.goHome();
    return () => {};
  }
  const level = resolveLevelDef(levelId || profile.activeSession?.levelId || "nursery", profile.seed);
  if (level.isBonus && !profile.levels[level.id]) {
    updateProfile(profile.id, (p) => ensureBonusLevel(p, level.number));
    ctx.refreshState();
  }
  const activeProf = ctx.getActiveProfile();
  const levelState = activeProf.levels[level.id];
  const maze = getOrHydrateMaze(activeProf, level.id);
  const hero = getHero(activeProf.heroId);

  gameAudio.playBgm(level.bgm);

  // Runtime player position (float tiles for smooth movement)
  const player = {
    x: levelState.playerTile?.x ?? maze.start.x,
    y: levelState.playerTile?.y ?? maze.start.y,
    facing: 1,
    dir: "down",
    moving: false
  };
  let lastSavedTile = `${Math.round(player.x)},${Math.round(player.y)}`;
  const clearedSet = new Set(levelState.clearedMonsterIds || []);
  const exploredSet = new Set(levelState.exploredTiles || [`${maze.start.x},${maze.start.y}`]);

  // Build active monsters from maze data
  const activeMonsters = maze.monsters
    .filter((m) => !clearedSet.has(m.uid))
    .map((m) => {
      const template = m.isOptionalBoss
        ? OPTIONAL_DRAGON_BOSS
        : m.isBoss
          ? level.boss
          : level.monsters.find((t) => t.id === m.templateId) || level.monsters[0];
      return {
        ...m,
        template,
        fx: m.x,
        fy: m.y,
        targetX: m.x,
        targetY: m.y,
        nextPatrolAt: performance.now() + 900 + Math.random() * 1400,
        facing: 1
      };
    });

  // Lookup map for decorative wall props
  const propMap = new Map((maze.props || []).map((p) => [`${p.x},${p.y}`, p.kind]));

  // Input states
  const keys = new Set();
  const tappedKeys = new Set();
  let clickPath = [];
  let targetRing = null;
  let pointerDown = false;
  let pointerDragging = false;
  let dragOrigin = null;
  let dragVec = { x: 0, y: 0 };
  let dpadVec = { x: 0, y: 0 };
  let pausedForModal = false;
  let rafId = null;
  let lastTs = performance.now();
  let saveCounter = 0;

  const TILE = 44;
  let camera = { x: player.x * TILE, y: player.y * TILE };

  function revealAround(tx, ty) {
    const r = 4;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 1) {
          const nx = tx + dx;
          const ny = ty + dy;
          if (nx >= 0 && ny >= 0 && nx < maze.w && ny < maze.h) {
            exploredSet.add(`${nx},${ny}`);
          }
        }
      }
    }
  }
  revealAround(Math.round(player.x), Math.round(player.y));

  function persistPosition() {
    const tx = Math.round(player.x);
    const ty = Math.round(player.y);
    updateProfile(profile.id, (p) => {
      const lv = p.levels[level.id];
      lv.playerTile = { x: tx, y: ty };
      lv.exploredTiles = Array.from(exploredSet);
      p.activeSession = { levelId: level.id, playerTile: { x: tx, y: ty } };
    });
    ctx.refreshState();
  }

  function buildMarkup() {
    const state = ctx.getState();
    const prof = ctx.getActiveProfile();
    const heartsStr = "❤️".repeat(Math.max(0, prof.hearts ?? MAX_HEARTS)) || "💔";
    const requiredMonsters = maze.monsters.filter((m) => !m.isOptionalBoss);
    const cleared = requiredMonsters.filter((m) => clearedSet.has(m.uid)).length;
    const totalM = requiredMonsters.length;
    const dragonMonster = maze.monsters.find((m) => m.isOptionalBoss);
    const dragonCleared = Boolean(dragonMonster && clearedSet.has(dragonMonster.uid));
    const voiceLabel = state.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
    const sfxLabel = state.settings.sfxMuted ? "🔇" : "🔊";
    const bgmLabel = state.settings.bgmEnabled ? "🎵ON" : "🎵OFF";
    const isTouch = typeof window !== "undefined" && (window.innerWidth <= 840 || "ontouchstart" in window);
    const showDpad = state.settings.showDpad === "on" || (state.settings.showDpad === "auto" && isTouch);

    rootEl.innerHTML = `
      <div class="hud-bar">
        <div class="hud-group">
          <button type="button" class="btn btn-sm" id="btnSaveMenu" title="Save progress and return to Profile Select">💾 Menu</button>
          <button type="button" class="btn btn-sm" id="btnOpenMap">🗺 Map</button>
          <span class="hud-title">LV.${level.number} ${esc(level.name.toUpperCase())}</span>
        </div>
        <div class="hud-group">
          <span class="hud-pill" title="Monsters Escaped">👾 ${cleared}/${totalM}</span>
          ${dragonMonster ? `<span class="hud-pill" title="${dragonCleared ? "Optional Bonus Dragon Defeated!" : "Optional Bonus Dragon (+2 ★) hiding off the main path"}">🐉 ${dragonCleared ? "✓" : "+2★"}</span>` : ""}
          <span class="hud-pill hud-hearts-pill" title="Hearts">${heartsStr}</span>
          <span class="hud-pill hud-star-pill" id="hudStarCounter">★ ${prof.totalStars}</span>
          <button type="button" class="btn btn-icon" id="btnMazeVoice" title="Toggle Voice Read-Aloud">${voiceLabel}</button>
          <button type="button" class="btn btn-icon" id="btnMazeSfx">${sfxLabel}</button>
          <button type="button" class="btn btn-icon" id="btnMazeBgm">${bgmLabel}</button>
        </div>
      </div>

      <div class="maze-stage" id="mazeStage">
        <canvas id="mazeCanvas" class="maze-canvas"></canvas>
        <div class="dpad${showDpad ? "" : " is-hidden"}" id="touchDpad" aria-label="Directional Pad">
          <div></div>
          <button type="button" class="dpad-btn" data-dir="0,-1" aria-label="Up">▲</button>
          <div></div>
          <button type="button" class="dpad-btn" data-dir="-1,0" aria-label="Left">◀</button>
          <div style="border-radius:8px;background:rgba(27,42,74,0.2);"></div>
          <button type="button" class="dpad-btn" data-dir="1,0" aria-label="Right">▶</button>
          <div></div>
          <button type="button" class="dpad-btn" data-dir="0,1" aria-label="Down">▼</button>
          <div></div>
        </div>
      </div>

      <div class="pixel-panel-soft maze-footer">
        <span>Move: <strong>WASD / Arrows / Click or Drag</strong> · Reach glowing <strong>EXIT</strong> (clear all monsters for max ★!)</span>
        <span style="display:flex;gap:8px;align-items:center;">
          <button type="button" class="btn btn-sm" id="btnToggleDpad">🎮 D-Pad</button>
          <span>Auto-saved ✓</span>
        </span>
      </div>
    `;
  }

  buildMarkup();

  const stageEl = rootEl.querySelector("#mazeStage");
  const canvas = rootEl.querySelector("#mazeCanvas");
  const gctx = canvas.getContext("2d");

  function resizeCanvas() {
    const cssW = Math.max(320, Math.floor(stageEl.clientWidth));
    const cssH = Math.max(260, Math.floor(stageEl.clientHeight));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelW = Math.floor(cssW * dpr);
    const pixelH = Math.floor(cssH * dpr);
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  const resizeObs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resizeCanvas) : null;
  if (resizeObs) resizeObs.observe(stageEl);

  // HUD button bindings
  rootEl.querySelector("#btnSaveMenu")?.addEventListener("click", () => {
    persistPosition();
    gameAudio.playSave();
    ctx.goHome();
  });
  rootEl.querySelector("#btnOpenMap")?.addEventListener("click", () => {
    persistPosition();
    gameAudio.playClick();
    ctx.goWorldMap();
  });
  rootEl.querySelector("#btnMazeVoice")?.addEventListener("click", (e) => {
    const st = ctx.toggleVoice();
    e.currentTarget.textContent = st.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
  });
  rootEl.querySelector("#btnMazeSfx")?.addEventListener("click", (e) => {
    const st = ctx.toggleSfx();
    e.currentTarget.textContent = st.settings.sfxMuted ? "🔇" : "🔊";
  });
  rootEl.querySelector("#btnMazeBgm")?.addEventListener("click", (e) => {
    const st = ctx.toggleBgm(level.bgm);
    e.currentTarget.textContent = st.settings.bgmEnabled ? "🎵ON" : "🎵OFF";
  });
  rootEl.querySelector("#btnToggleDpad")?.addEventListener("click", () => {
    gameAudio.playClick();
    const dpad = rootEl.querySelector("#touchDpad");
    const isHidden = dpad?.classList.toggle("is-hidden");
    updateSettings({ showDpad: isHidden ? "off" : "on" });
    ctx.refreshState();
  });

  // D-Pad pointer handlers
  rootEl.querySelectorAll(".dpad-btn").forEach((btn) => {
    const [dx, dy] = btn.dataset.dir.split(",").map(Number);
    const start = (e) => {
      e.preventDefault();
      clickPath = [];
      targetRing = null;
      dpadVec = { x: dx, y: dy };
    };
    const end = () => {
      dpadVec = { x: 0, y: 0 };
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointerleave", end);
    btn.addEventListener("pointercancel", end);
  });

  // Keyboard movement
  function onKeyDown(e) {
    if (pausedForModal) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(e.key)) {
      e.preventDefault();
      const k = e.key.toLowerCase();
      keys.add(k);
      tappedKeys.add(k);
      clickPath = [];
      targetRing = null;
    }
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  // Mouse / Touch Click-to-Move & Drag-to-Move
  function getCanvasLocal(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onPointerDown(e) {
    if (pausedForModal) return;
    if (e.target.closest(".dpad")) return;
    pointerDown = true;
    pointerDragging = false;
    dragOrigin = getCanvasLocal(e);
    dragVec = { x: 0, y: 0 };
    canvas.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!pointerDown || pausedForModal) return;
    const pos = getCanvasLocal(e);
    const dx = pos.x - dragOrigin.x;
    const dy = pos.y - dragOrigin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 16) {
      pointerDragging = true;
      clickPath = [];
      targetRing = null;
      dragVec = { x: dx / dist, y: dy / dist };
    }
  }

  function onPointerUp(e) {
    if (!pointerDown) return;
    const wasDrag = pointerDragging;
    pointerDown = false;
    pointerDragging = false;
    dragVec = { x: 0, y: 0 };
    if (!wasDrag && !pausedForModal) {
      // Tap/Click-to-Move pathfinding!
      const pos = getCanvasLocal(e);
      const rect = canvas.getBoundingClientRect();
      const worldX = pos.x + camera.x - rect.width / 2;
      const worldY = pos.y + camera.y - rect.height / 2;
      const gx = Math.floor(worldX / TILE);
      const gy = Math.floor(worldY / TILE);
      const sx = Math.round(player.x);
      const sy = Math.round(player.y);
      const path = findPath(maze.grid, maze.w, maze.h, sx, sy, gx, gy);
      if (path && path.length > 0) {
        gameAudio.playClick();
        clickPath = path;
        targetRing = { x: gx, y: gy, at: performance.now() };
      } else {
        gameAudio.playBump();
      }
    }
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  function canOccupy(nx, ny) {
    const pad = 0.28;
    const checks = [
      [nx - pad, ny - pad],
      [nx + pad, ny - pad],
      [nx - pad, ny + pad],
      [nx + pad, ny + pad]
    ];
    return checks.every(([cx, cy]) => isWalkable(maze.grid, maze.w, maze.h, Math.round(cx), Math.round(cy)));
  }

  function triggerMonsterEncounter(monsterObj) {
    pausedForModal = true;
    keys.clear();
    clickPath = [];
    targetRing = null;
    persistPosition();
    gameAudio.playAlert();

    // Progressive encounter difficulty: 1st encounter on this level is gentler (baseWpm), ramping up each escape!
    const clearedRegularCount = maze.monsters.filter((m) => !m.isBoss && !m.isOptionalBoss && clearedSet.has(m.uid)).length;
    const progressiveWpm = computeEncounterWpm(
      level,
      clearedRegularCount,
      Boolean(monsterObj.isBoss),
      Boolean(monsterObj.isOptionalBoss)
    );
    const encounterMonster = { ...monsterObj, wpm: progressiveWpm };
    const tpl = encounterMonster.template;
    const quip = tpl.quips[Math.floor(Math.random() * tpl.quips.length)];
    let revealed = 0;

    const modalRoot = document.getElementById("modalRoot");
    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="dialogue-box">
            <canvas id="dlgPortrait" class="dialogue-portrait" width="88" height="88"></canvas>
            <div style="flex:1;">
              <div class="dialogue-speaker">
                ${encounterMonster.isOptionalBoss ? "🐉 OPTIONAL BOSS: " : encounterMonster.isBoss ? "👑 BOSS: " : "👾 "}${esc(encounterMonster.name)}
                <span style="font-size:12px;color:var(--coral);">(${encounterMonster.wpm} WPM${encounterMonster.isOptionalBoss ? " · +2 ★ BONUS!" : ""})</span>
              </div>
              <div class="dialogue-text" id="dlgText"></div>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" id="btnRunAway" style="font-size:14px;">
              🏃 RUN AWAY! (SPACE / ENTER)
            </button>
          </div>
        </div>
      </div>
    `;

    const pCanvas = modalRoot.querySelector("#dlgPortrait");
    const pCtx = pCanvas.getContext("2d");
    const textEl = modalRoot.querySelector("#dlgText");
    let portraitRaf = null;
    const animatePortrait = (ts) => {
      pCtx.clearRect(0, 0, 88, 88);
      drawMonsterSprite(pCtx, tpl, 44, 78, 66, { time: ts / 1000, chasing: true });
      portraitRaf = requestAnimationFrame(animatePortrait);
    };
    portraitRaf = requestAnimationFrame(animatePortrait);
    gameTts.speak(`${encounterMonster.name} says: ${quip}`);

    const typeTimer = setInterval(() => {
      revealed += 2;
      textEl.textContent = `"${quip.slice(0, revealed)}"`;
      if (revealed % 4 === 0) gameAudio.playDialogueBlip(tpl.pitch || 340);
      if (revealed >= quip.length) {
        clearInterval(typeTimer);
        textEl.textContent = `"${quip}"`;
      }
    }, 32);

    const launchChase = () => {
      gameTts.stop();
      clearInterval(typeTimer);
      if (portraitRaf) cancelAnimationFrame(portraitRaf);
      window.removeEventListener("keydown", onDlgKey);
      modalRoot.innerHTML = "";
      gameAudio.playClick();
      ctx.goChase(level.id, encounterMonster, quip);
    };

    const openedAt = performance.now();
    const onDlgKey = (e) => {
      if (performance.now() - openedAt < 280) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        launchChase();
      }
    };
    window.addEventListener("keydown", onDlgKey);
    const runBtn = modalRoot.querySelector("#btnRunAway");
    runBtn.addEventListener("click", launchChase);
    setTimeout(() => runBtn?.focus(), 60);
  }

  function triggerLevelExit() {
    pausedForModal = true;
    keys.clear();
    clickPath = [];
    gameAudio.playLevelComplete();
    launchConfettiShower(48);

    const requiredMonsters = maze.monsters.filter((m) => !m.isOptionalBoss);
    const clearedCount = requiredMonsters.filter((m) => clearedSet.has(m.uid)).length;
    const totalM = requiredMonsters.length;
    const dragonCleared = maze.monsters.some((m) => m.isOptionalBoss && clearedSet.has(m.uid));
    const bestAcc = levelState.bestAcc || 95;
    const bonusStars = computeLevelStars(clearedCount, totalM, bestAcc);
    const isLevel7Finale = level.id === "vampire";
    const nextMainLvl = !level.isBonus ? LEVELS[level.index + 1] || null : null;
    const nextBonusNum = level.isBonus ? level.number + 1 : null;

    let updatedProfile = null;
    let nextBonusDef = null;
    updateProfile(profile.id, (p) => {
      const lv = p.levels[level.id];
      lv.completed = true;
      lv.levelStars = Math.max(lv.levelStars || 0, bonusStars);
      if (nextMainLvl && p.levels[nextMainLvl.id]) {
        p.levels[nextMainLvl.id].unlocked = true;
        p.activeSession = { levelId: nextMainLvl.id, playerTile: { ...p.levels[nextMainLvl.id].maze.start } };
      } else if (isLevel7Finale) {
        p.questFinished = true;
        p.bonusUnlocked = true;
        ensureBonusLevel(p, 8);
      } else if (nextBonusNum) {
        const created = ensureBonusLevel(p, nextBonusNum);
        nextBonusDef = created.def;
        p.activeSession = { levelId: created.def.id, playerTile: { ...created.levelState.playerTile } };
      }
      // Reward a heart on level clear (up to MAX_HEARTS)
      p.hearts = Math.min(MAX_HEARTS, (p.hearts ?? MAX_HEARTS) + 1);
      updatedProfile = p;
    });
    ctx.refreshState();

    // Beating Level 7 launches the Grand Victory Celebration Cutscene with Dad & Mom!
    if (isLevel7Finale) {
      ctx.goCutscene(level);
      return;
    }

    const nextTarget = nextMainLvl || nextBonusDef;
    const modalRoot = document.getElementById("modalRoot");
    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card" style="text-align:center;">
          <h2 style="font-family:var(--font-mono);margin:0 0 6px;">
            🎉 ${esc(level.name.toUpperCase())} ESCAPED! 🎉
          </h2>
          <div class="big-stars-row">
            <span class="big-star" id="bs1">★</span>
            <span class="big-star" id="bs2">★</span>
            <span class="big-star" id="bs3">★</span>
          </div>
          <p style="font-size:13.5px;color:var(--ink-muted);margin:6px 0 12px;">
            Monsters Escaped: <strong>${clearedCount}/${totalM}</strong>${dragonCleared ? ` · <strong>🐉 Bonus Dragon Defeated!</strong>` : ""} · Total Profile Stars: <strong>★ ${updatedProfile.totalStars}</strong>
            ${clearedCount < totalM ? `<br/><em>Tip: Clear every monster in each maze to maximize Stars for the Hall of Fame!</em>` : `<br/><strong>PERFECT CLEAR! Every monster outrun!</strong>`}
          </p>
          <div class="modal-actions" style="justify-content:center;">
            <button type="button" class="btn" id="btnGoMapAfter">🗺 World Map</button>
            <button type="button" class="btn btn-primary" id="btnGoNextWorld" style="font-size:14px;">
              ▶ NEXT: LV.${nextTarget.number} ${esc(nextTarget.name.toUpperCase())} (${nextTarget.bossWpm} WPM) (ENTER)
            </button>
          </div>
        </div>
      </div>
    `;

    // Sequential animated star slam!
    for (let i = 1; i <= bonusStars; i++) {
      setTimeout(() => {
        const el = modalRoot.querySelector(`#bs${i}`);
        if (el) el.classList.add("is-lit");
        gameAudio.playStarDing(i);
      }, i * 260);
    }

    const exitOpenedAt = performance.now();
    const mapBtn = modalRoot.querySelector("#btnGoMapAfter");
    const nextBtn = modalRoot.querySelector("#btnGoNextWorld");

    const goMap = () => {
      window.removeEventListener("keydown", onExitKey);
      modalRoot.innerHTML = "";
      ctx.goWorldMap();
    };
    const goNext = () => {
      window.removeEventListener("keydown", onExitKey);
      modalRoot.innerHTML = "";
      ctx.goMaze(nextTarget.id);
    };
    const onExitKey = (e) => {
      if (performance.now() - exitOpenedAt < 350) return;
      if (e.key === "Enter" && document.activeElement !== mapBtn) {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", onExitKey);
    mapBtn?.addEventListener("click", goMap);
    nextBtn?.addEventListener("click", goNext);
    setTimeout(() => nextBtn?.focus(), 50);
  }

  function step(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;

    if (!pausedForModal) {
      // Determine movement vector
      let vx = 0;
      let vy = 0;
      const isDown = (k) => keys.has(k) || tappedKeys.has(k);
      if (isDown("arrowleft") || isDown("a")) vx -= 1;
      if (isDown("arrowright") || isDown("d")) vx += 1;
      if (isDown("arrowup") || isDown("w")) vy -= 1;
      if (isDown("arrowdown") || isDown("s")) vy += 1;
      tappedKeys.clear();

      if (vx === 0 && vy === 0 && (dpadVec.x !== 0 || dpadVec.y !== 0)) {
        vx = dpadVec.x;
        vy = dpadVec.y;
      }
      if (vx === 0 && vy === 0 && pointerDragging) {
        vx = dragVec.x;
        vy = dragVec.y;
      }
      if (vx === 0 && vy === 0 && clickPath.length > 0) {
        const nextTile = clickPath[0];
        const dx = nextTile.x - player.x;
        const dy = nextTile.y - player.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.1) {
          player.x = nextTile.x;
          player.y = nextTile.y;
          clickPath.shift();
          if (clickPath.length === 0) targetRing = null;
        } else {
          vx = dx / d;
          vy = dy / d;
        }
      }

      const len = Math.hypot(vx, vy);
      player.moving = len > 0.05;
      if (player.moving) {
        vx /= len;
        vy /= len;
        if (Math.abs(vx) >= Math.abs(vy)) {
          player.dir = vx >= 0 ? "right" : "left";
          player.facing = vx >= 0 ? 1 : -1;
        } else {
          player.dir = vy >= 0 ? "down" : "up";
        }
        const speed = 5.4;
        const nx = player.x + vx * speed * dt;
        const ny = player.y + vy * speed * dt;

        // Axis-separated collision with gentle corner sliding
        if (canOccupy(nx, player.y)) player.x = nx;
        if (canOccupy(player.x, ny)) player.y = ny;

        gameAudio.playStep();
        const curKey = `${Math.round(player.x)},${Math.round(player.y)}`;
        if (curKey !== lastSavedTile) {
          lastSavedTile = curKey;
          revealAround(Math.round(player.x), Math.round(player.y));
          persistPosition();
        }
      }

      // Gentle patrol for non-boss monsters
      for (const m of activeMonsters) {
        if (!m.isBoss && now > m.nextPatrolAt) {
          m.nextPatrolAt = now + 1300 + Math.random() * 1400;
          const dirs = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ];
          const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
          const tx = Math.round(m.fx) + dx;
          const ty = Math.round(m.fy) + dy;
          const distFromHome = Math.abs(tx - m.homeX) + Math.abs(ty - m.homeY);
          if (distFromHome <= 2 && isWalkable(maze.grid, maze.w, maze.h, tx, ty) && maze.grid[ty * maze.w + tx] !== 2) {
            m.targetX = tx;
            m.targetY = ty;
            if (dx !== 0) m.facing = dx > 0 ? 1 : -1;
          }
        }
        m.fx += (m.targetX - m.fx) * Math.min(1, dt * 4);
        m.fy += (m.targetY - m.fy) * Math.min(1, dt * 4);

        // Encounter proximity check
        const dPlayer = Math.hypot(m.fx - player.x, m.fy - player.y);
        if (dPlayer < 0.78) {
          triggerMonsterEncounter(m);
          break;
        }
      }

      // Exit check
      if (!pausedForModal && Math.hypot(player.x - maze.exit.x, player.y - maze.exit.y) < 0.58) {
        triggerLevelExit();
      }
    }

    // Smooth camera follow clamped to maze bounds
    const viewW = stageEl.clientWidth || canvas.getBoundingClientRect().width;
    const viewH = stageEl.clientHeight || canvas.getBoundingClientRect().height;
    const targetCamX = (player.x + 0.5) * TILE;
    const targetCamY = (player.y + 0.5) * TILE;
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 9);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 9);

    const worldW = maze.w * TILE;
    const worldH = maze.h * TILE;
    const halfW = viewW / 2;
    const halfH = viewH / 2;
    if (worldW > viewW) camera.x = Math.max(halfW, Math.min(worldW - halfW, camera.x));
    else camera.x = worldW / 2;
    if (worldH > viewH) camera.y = Math.max(halfH, Math.min(worldH - halfH, camera.y));
    else camera.y = worldH / 2;

    renderMazeCanvas(viewW, viewH, t);
    rafId = requestAnimationFrame(step);
  }

  function renderMazeCanvas(viewW, viewH, t) {
    gctx.fillStyle = level.palette.wallStroke;
    gctx.fillRect(0, 0, viewW, viewH);

    const ox = Math.round(viewW / 2 - camera.x);
    const oy = Math.round(viewH / 2 - camera.y);

    const minX = Math.max(0, Math.floor((camera.x - viewW / 2) / TILE) - 1);
    const maxX = Math.min(maze.w - 1, Math.ceil((camera.x + viewW / 2) / TILE) + 1);
    const minY = Math.max(0, Math.floor((camera.y - viewH / 2) / TILE) - 1);
    const maxY = Math.min(maze.h - 1, Math.ceil((camera.y + viewH / 2) / TILE) + 1);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const tileType = maze.grid[y * maze.w + x];
        const propKind = propMap.has(`${x},${y}`) ? propMap.get(`${x},${y}`) : -1;
        drawMazeTile(gctx, tileType, ox + x * TILE, oy + y * TILE, TILE, level.palette, x, y, propKind, t, level.tileset);
      }
    }

    // Dotted footprint path & glowing target ring for click-to-move
    if (clickPath.length > 0) {
      gctx.fillStyle = "rgba(37, 99, 235, 0.55)";
      for (const pt of clickPath) {
        gctx.beginPath();
        gctx.arc(ox + (pt.x + 0.5) * TILE, oy + (pt.y + 0.5) * TILE, 4, 0, Math.PI * 2);
        gctx.fill();
      }
    }
    if (targetRing) {
      const pulse = 1 + Math.sin(t * 9) * 0.16;
      gctx.strokeStyle = "#2563eb";
      gctx.lineWidth = 3;
      gctx.beginPath();
      gctx.arc(ox + (targetRing.x + 0.5) * TILE, oy + (targetRing.y + 0.5) * TILE, 14 * pulse, 0, Math.PI * 2);
      gctx.stroke();
    }

    // Draw monsters
    for (const m of activeMonsters) {
      const mx = ox + (m.fx + 0.5) * TILE;
      const my = oy + (m.fy + 0.85) * TILE;
      drawMonsterSprite(gctx, m.template, mx, my, m.isOptionalBoss ? TILE * 1.2 : m.isBoss ? TILE * 1.15 : TILE * 0.95, {
        time: t,
        facing: m.facing
      });
      // Cute "!" alert bubble if player is within 3 tiles (bosses always show their badge)
      const d = Math.hypot(m.fx - player.x, m.fy - player.y);
      if (d < 3.2 || m.isBoss || m.isOptionalBoss) {
        const bx = mx;
        const by = my - TILE * 1.08;
        if (m.isOptionalBoss) {
          gctx.fillStyle = "#c53030";
          gctx.strokeStyle = "#ffd94a";
          gctx.lineWidth = 2;
          gctx.fillRect(bx - 16, by - 14, 32, 16);
          gctx.strokeRect(bx - 16, by - 14, 32, 16);
          gctx.fillStyle = "#ffd94a";
          gctx.font = "bold 11px ui-monospace, monospace";
          gctx.textAlign = "center";
          gctx.textBaseline = "middle";
          gctx.fillText("★2", bx, by - 5);
        } else {
          gctx.fillStyle = m.isBoss ? "#ffd94a" : "#ffffff";
          gctx.strokeStyle = "#1b2a4a";
          gctx.lineWidth = 2;
          gctx.fillRect(bx - 10, by - 14, 20, 16);
          gctx.strokeRect(bx - 10, by - 14, 20, 16);
          gctx.fillStyle = m.isBoss ? "#9b1c1c" : "#e55365";
          gctx.font = "bold 12px ui-monospace, monospace";
          gctx.textAlign = "center";
          gctx.textBaseline = "middle";
          gctx.fillText(m.isBoss ? "★" : "!", bx, by - 5);
        }
      }
    }

    // Draw Hero
    drawHeroSprite(gctx, hero, ox + (player.x + 0.5) * TILE, oy + (player.y + 0.86) * TILE, TILE * 1.05, {
      mode: player.moving ? "run" : "idle",
      time: t,
      facing: player.facing,
      dir: player.dir
    });

    // Virtual drag ring if dragging
    if (pointerDragging && dragOrigin) {
      gctx.save();
      gctx.strokeStyle = "rgba(255,255,255,0.75)";
      gctx.lineWidth = 2.5;
      gctx.beginPath();
      gctx.arc(dragOrigin.x, dragOrigin.y, 26, 0, Math.PI * 2);
      gctx.stroke();
      gctx.fillStyle = "rgba(245,184,46,0.9)";
      gctx.beginPath();
      gctx.arc(dragOrigin.x + dragVec.x * 18, dragOrigin.y + dragVec.y * 18, 8, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();
    }

    // Corner Minimap with Fog of War
    drawMinimap(viewW);
  }

  function drawMinimap(viewW) {
    const scale = viewW < 520 ? 3.5 : 4.5;
    const mw = Math.round(maze.w * scale);
    const mh = Math.round(maze.h * scale);
    const mx = viewW - mw - 12;
    const my = 12;

    gctx.save();
    gctx.fillStyle = "rgba(27, 42, 74, 0.86)";
    gctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);
    gctx.strokeStyle = "#fffdf7";
    gctx.lineWidth = 2;
    gctx.strokeRect(mx - 4, my - 4, mw + 8, mh + 8);

    for (let y = 0; y < maze.h; y++) {
      for (let x = 0; x < maze.w; x++) {
        if (!exploredSet.has(`${x},${y}`)) continue;
        const tile = maze.grid[y * maze.w + x];
        gctx.fillStyle = tile === 1 ? "#4b5d82" : tile === 2 ? "#ffd94a" : "#fffdf7";
        gctx.fillRect(mx + x * scale, my + y * scale, Math.ceil(scale), Math.ceil(scale));
      }
    }

    // Monsters on minimap (if explored)
    for (const m of activeMonsters) {
      if (exploredSet.has(`${Math.round(m.fx)},${Math.round(m.fy)}`)) {
        gctx.fillStyle = m.isOptionalBoss ? "#f97316" : m.isBoss ? "#f59e0b" : "#ef4444";
        gctx.fillRect(mx + m.fx * scale - 1, my + m.fy * scale - 1, scale + 2, scale + 2);
      }
    }
    // Exit star if explored
    if (exploredSet.has(`${maze.exit.x},${maze.exit.y}`)) {
      drawStarIcon(gctx, mx + (maze.exit.x + 0.5) * scale, my + (maze.exit.y + 0.5) * scale, 4.5);
    }
    // Player dot
    gctx.fillStyle = "#3b82f6";
    gctx.fillRect(mx + player.x * scale - 1, my + player.y * scale - 1, scale + 2, scale + 2);
    gctx.restore();
  }

  rafId = requestAnimationFrame(step);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (resizeObs) resizeObs.disconnect();
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    persistPosition();
  };
}
