import { resolveLevelDef } from "../data/bonus-themes.js";
import { getHero } from "../data/heroes.js";
import { gameAudio } from "../audio.js";
import { gameTts } from "../tts.js";
import { drawHeroSprite, drawMonsterSprite, drawStarIcon } from "../sprites.js";
import { computeRaceState, computeMetrics, renderKeyboardSvg } from "../typing-engine.js";
import { updateProfile, updateSettings, getOrHydrateMaze, MAX_HEARTS } from "../storage.js";
import { launchFlyingStar, launchConfettiShower } from "../effects.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Per-level shuffled prompt bags so players cycle through every phrase before any repeat
const promptBags = new Map();

function pickNextPrompt(levelId, prompts, avoidText = "") {
  const pool = Array.isArray(prompts) && prompts.length > 0 ? prompts : ["fall sad lad dad all"];
  if (pool.length === 1) return pool[0];
  let bag = promptBags.get(levelId);
  if (!bag || bag.length === 0) {
    bag = pool.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    // Avoid immediate back-to-back repeat across bag boundary
    if (avoidText && bag[bag.length - 1] === avoidText && bag.length > 1) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    promptBags.set(levelId, bag);
  }
  return bag.pop();
}

export function renderChaseScreen(rootEl, ctx, levelId, monsterObj, openingQuip) {
  const profile = ctx.getActiveProfile();
  if (!profile) {
    ctx.goHome();
    return () => {};
  }
  const level = resolveLevelDef(levelId, profile.seed);
  const hero = getHero(profile.heroId);
  const tpl = monsterObj.template;
  const starReward = Math.max(1, Number(monsterObj.starReward) || (monsterObj.isOptionalBoss ? 2 : 1));

  // Play chase or boss BGM
  gameAudio.playBgm(monsterObj.isBoss ? "./assets/music/boss.mp3" : "./assets/music/chase.mp3");

  const prompts = level.prompts || ["fall sad lad dad all"];
  let passage = pickNextPrompt(level.id, prompts);
  let cursor = 0;
  let errorCount = 0;
  let streak = 0;
  let startedAt = null;
  let finished = false;
  let caughtState = false;
  let lastErrorFlash = false;
  let rafId = null;
  let showKb = ctx.getState().settings.showKeyboard ?? level.number <= 3;

  function buildHtml() {
    const state = ctx.getState();
    const prof = ctx.getActiveProfile();
    const heartsStr = "❤️".repeat(Math.max(0, prof.hearts ?? MAX_HEARTS)) || "💔";
    const voiceLabel = state.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
    const sfxLabel = state.settings.sfxMuted ? "🔇" : "🔊";
    const bgmLabel = state.settings.bgmEnabled ? "🎵ON" : "🎵OFF";

    rootEl.innerHTML = `
      <div class="hud-bar">
        <div class="hud-group">
          <span class="hud-title">${monsterObj.isOptionalBoss ? "🐉 BONUS BOSS" : monsterObj.isBoss ? "👑 CHASER" : "👾 CHASER"}: ${esc(monsterObj.name.toUpperCase())} · ${monsterObj.wpm} WPM</span>
        </div>
        <div class="hud-group">
          <span class="hud-pill" id="hudDist">DIST: 1.7m</span>
          <span class="hud-pill hud-hearts-pill" id="hudHearts">${heartsStr}</span>
          <span class="hud-pill hud-star-pill" id="hudStarCounter">★ ${prof.totalStars}</span>
          <button type="button" class="btn btn-icon" id="btnToggleKb" title="Toggle Keyboard Guide">⌨ KB</button>
          <button type="button" class="btn btn-icon" id="btnChaseVoice" title="Toggle Voice Read-Aloud">${voiceLabel}</button>
          <button type="button" class="btn btn-icon" id="btnChaseSfx">${sfxLabel}</button>
          <button type="button" class="btn btn-icon" id="btnChaseBgm">${bgmLabel}</button>
        </div>
      </div>

      <div class="pixel-panel chase-arena-wrap">
        <canvas id="chaseCanvas" class="chase-canvas" width="840" height="190"></canvas>
      </div>

      <div class="typing-box" id="typingBox" tabindex="0" role="textbox" aria-label="Type the highlighted letters to escape">
        <div id="promptDisplay"></div>
        <input id="mobileInput" class="mobile-hidden-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
      </div>

      <div class="pixel-panel-soft chase-stats-row">
        <span id="statWpm">SPEED: 0 WPM</span>
        <span id="statAcc">ACCURACY: 100%</span>
        <span id="statProg">PROGRESS: 0%</span>
        <span id="statStreak">STREAK: 0 · ★ REWARD: +${starReward} ${starReward === 1 ? "STAR" : "BONUS STARS"}</span>
      </div>

      <div class="pixel-panel kb-wrap${showKb ? "" : " auto-hide-mobile"}" id="kbWrap" ${showKb ? "" : "hidden"}>
        <div id="kbContainer"></div>
      </div>
    `;
  }

  buildHtml();

  const canvas = rootEl.querySelector("#chaseCanvas");
  const gctx = canvas.getContext("2d");
  const typingBox = rootEl.querySelector("#typingBox");
  const promptDisplay = rootEl.querySelector("#promptDisplay");
  const mobileInput = rootEl.querySelector("#mobileInput");
  const kbWrap = rootEl.querySelector("#kbWrap");
  const kbContainer = rootEl.querySelector("#kbContainer");
  const hudDist = rootEl.querySelector("#hudDist");
  const hudHearts = rootEl.querySelector("#hudHearts");
  const hudStarCounter = rootEl.querySelector("#hudStarCounter");
  const statWpm = rootEl.querySelector("#statWpm");
  const statAcc = rootEl.querySelector("#statAcc");
  const statProg = rootEl.querySelector("#statProg");
  const statStreak = rootEl.querySelector("#statStreak");

  function getElapsedSec() {
    return startedAt ? (Date.now() - startedAt) / 1000 : 0;
  }

  function getCurrentRace() {
    const race = computeRaceState(cursor, passage.length, getElapsedSec(), monsterObj.wpm);
    if (caughtState) {
      race.caught = true;
      race.won = false;
    }
    return race;
  }

  function renderPrompt() {
    let html = "";
    for (let i = 0; i < passage.length; i++) {
      const ch = esc(passage[i]);
      if (i < cursor) {
        html += `<span class="ty-ok">${ch}</span>`;
      } else if (i === cursor && !finished) {
        html += `<span class="ty-cur${lastErrorFlash ? " is-err" : ""}">${ch === " " ? "&nbsp;" : ch}</span>`;
      } else {
        html += `<span class="ty-rem">${ch}</span>`;
      }
    }
    promptDisplay.innerHTML = html;
    if (showKb) {
      kbContainer.innerHTML = renderKeyboardSvg(!finished && cursor < passage.length ? passage[cursor] : "");
    }
    const m = computeMetrics(cursor, errorCount, getElapsedSec());
    const pct = Math.round((cursor / passage.length) * 100);
    statWpm.textContent = `SPEED: ${m.netWpm} WPM`;
    statAcc.textContent = `ACCURACY: ${m.accuracyPercent}%`;
    statProg.textContent = `PROGRESS: ${pct}%`;
    statStreak.textContent = `STREAK: ${streak} · ★ REWARD: +${starReward} ${starReward === 1 ? "STAR" : "BONUS STARS"}`;
  }

  function drawChaseScene(ts) {
    const t = ts / 1000;
    const race = getCurrentRace();
    const W = canvas.width;
    const H = canvas.height;
    const pal = level.palette;

    // Update distance HUD
    hudDist.textContent = race.caught ? "CAUGHT!" : race.won ? "ESCAPED!" : `DIST: ${race.distMeters}m`;

    // Check timeout/caught in real time
    if (!finished && startedAt && race.caught) {
      finishChase(true);
    }

    // Background striped wallpaper / dungeon bricks
    gctx.fillStyle = pal.trackBg;
    gctx.fillRect(0, 0, W, H);
    const scroll = startedAt && !finished ? (t * 60) % 48 : 0;
    gctx.fillStyle = pal.trackStripe;
    for (let x = -48; x < W + 48; x += 48) {
      gctx.fillRect(x - scroll, 0, 24, H - 52);
    }

    // Ground track
    const groundY = H - 36;
    gctx.fillStyle = pal.trackFloor;
    gctx.fillRect(0, groundY - 16, W, 52);
    gctx.fillStyle = pal.trackCurb;
    gctx.fillRect(0, groundY - 18, W, 5);
    for (let x = -32; x < W + 32; x += 32) {
      gctx.fillStyle = (Math.floor(x / 32) % 2 === 0) ? pal.trackCurb : pal.wallStroke;
      gctx.fillRect(x - (scroll % 32), H - 14, 28, 10);
    }

    // Finish line arch + golden WPM flag + floating star!
    const finishX = W - 92;
    gctx.fillStyle = "#2d3748";
    gctx.fillRect(finishX, 42, 6, groundY - 38);
    gctx.fillRect(finishX + 34, 68, 6, groundY - 64);
    // Checkered banner
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        gctx.fillStyle = (r + c) % 2 === 0 ? "#1b2a4a" : "#ffffff";
        gctx.fillRect(finishX + 6 + c * 7, 70 + r * 7, 7, 7);
      }
    }
    // Golden WPM pennant
    gctx.fillStyle = "#f5b82e";
    gctx.strokeStyle = "#7c4d00";
    gctx.lineWidth = 2;
    gctx.beginPath();
    gctx.moveTo(finishX + 6, 42);
    gctx.lineTo(finishX + 62, 42);
    gctx.lineTo(finishX + 52, 53);
    gctx.lineTo(finishX + 62, 64);
    gctx.lineTo(finishX + 6, 64);
    gctx.closePath();
    gctx.fill();
    gctx.stroke();
    gctx.fillStyle = "#4a360d";
    gctx.font = "bold 11px ui-monospace, monospace";
    gctx.textAlign = "center";
    gctx.fillText("WPM", finishX + 30, 57);

    // Floating celebration star above finish arch
    if (!race.won) {
      drawStarIcon(gctx, finishX + 20, 24 + Math.sin(t * 5) * 4, 11);
    }

    // Compute positions
    const chaserMinX = 56;
    const runnerStartX = 165;
    const trackEnd = finishX - 18;
    const rx = runnerStartX + (race.runnerPct / 100) * (trackEnd - runnerStartX);
    const gapPx = (race.gapPct / 100) * (trackEnd - runnerStartX);
    const cx = race.caught
      ? rx - 22
      : Math.max(chaserMinX, Math.min(rx - 30, rx - gapPx * 1.15));

    // Dust puffs behind chaser
    if (startedAt && !finished) {
      gctx.fillStyle = "rgba(255,255,255,0.85)";
      const puffOff = (Math.floor(t * 8) % 2) * 5;
      gctx.fillRect(cx - 46 - puffOff, groundY - 12, 10, 8);
      gctx.fillRect(cx - 60 - puffOff, groundY - 18, 7, 6);
    }

    // Danger speed lines
    if (race.gapPct <= 14 && !race.won && !race.caught) {
      gctx.strokeStyle = "#e55365";
      gctx.lineWidth = 2.5;
      gctx.beginPath();
      gctx.moveTo(Math.max(8, cx - 58), groundY - 56);
      gctx.lineTo(Math.max(18, cx - 34), groundY - 56);
      gctx.moveTo(Math.max(8, cx - 64), groundY - 40);
      gctx.lineTo(Math.max(18, cx - 38), groundY - 40);
      gctx.stroke();
    }

    // Monster & Hero sprites
    drawMonsterSprite(gctx, tpl, cx, groundY + 4, monsterObj.isBoss ? 78 : 68, {
      time: t,
      chasing: Boolean(startedAt && !finished),
      defeated: race.won
    });

    drawHeroSprite(gctx, hero, rx, groundY + 4, 72, {
      mode: race.won ? "cheer" : startedAt && !finished ? "run" : "idle",
      time: t,
      facing: 1,
      dir: race.won ? "down" : "right"
    });

    // Cute speech bubble above chaser at start
    if ((!startedAt || getElapsedSec() < 3.5) && openingQuip && !finished) {
      const shortQuip = openingQuip.length > 32 ? openingQuip.slice(0, 31) + "…" : openingQuip;
      const bw = Math.min(270, shortQuip.length * 7.2 + 20);
      const bx = Math.max(10, Math.min(W - bw - 10, cx - bw / 2 + 20));
      const by = 14;
      gctx.fillStyle = "#ffffff";
      gctx.strokeStyle = "#1b2a4a";
      gctx.lineWidth = 2;
      gctx.fillRect(bx, by, bw, 26);
      gctx.strokeRect(bx, by, bw, 26);
      gctx.fillStyle = "#1b2a4a";
      gctx.font = "bold 11px ui-monospace, monospace";
      gctx.textAlign = "center";
      gctx.fillText(shortQuip, bx + bw / 2, by + 17);
    }

    // Cutesy comic bubble on caught
    if (race.caught) {
      const label = tpl.caughtLabel || "HUGGED!";
      gctx.fillStyle = "#e55365";
      gctx.strokeStyle = "#1b2a4a";
      gctx.lineWidth = 2.5;
      gctx.fillRect(rx - 52, 26, 104, 30);
      gctx.strokeRect(rx - 52, 26, 104, 30);
      gctx.fillStyle = "#ffffff";
      gctx.font = "bold 13px ui-monospace, monospace";
      gctx.textAlign = "center";
      gctx.fillText(label, rx, 45);
    }

    rafId = requestAnimationFrame(drawChaseScene);
  }

  function finishChase(wasCaught) {
    if (finished) return;
    finished = true;
    caughtState = Boolean(wasCaught);
    gameAudio.stopPulse();

    // Unfocus & disable hidden text input so mobile soft keyboard hides immediately
    mobileInput.blur();
    mobileInput.disabled = true;
    typingBox.blur();
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }

    const m = computeMetrics(cursor, errorCount, getElapsedSec());
    const modalRoot = document.getElementById("modalRoot");

    if (!caughtState) {
      // ESCAPED!
      gameAudio.playEscapeVictory();
      launchConfettiShower(28);

      let newTotalStars = ctx.getActiveProfile().totalStars;
      updateProfile(profile.id, (p) => {
        const lv = p.levels[level.id];
        if (!lv.clearedMonsterIds.includes(monsterObj.uid)) {
          lv.clearedMonsterIds.push(monsterObj.uid);
          lv.monsterStars = (lv.monsterStars || 0) + starReward;
        }
        lv.bestWpm = Math.max(lv.bestWpm || 0, m.netWpm);
        lv.bestAcc = Math.max(lv.bestAcc || 0, m.accuracyPercent);
        newTotalStars = p.totalStars;
      });
      ctx.refreshState();
      const updated = ctx.getActiveProfile();
      newTotalStars = updated.totalStars;

      // Launch flying star(s) from right side of chase canvas up to HUD star counter!
      const cRect = canvas.getBoundingClientRect();
      for (let s = 0; s < starReward; s++) {
        const fromRect = { left: cRect.right - 90 - s * 22, top: cRect.top + 30, width: 32, height: 32 };
        setTimeout(() => {
          launchFlyingStar(fromRect, hudStarCounter, () => {
            if (hudStarCounter) hudStarCounter.textContent = `★ ${newTotalStars}`;
          });
        }, s * 160);
      }

      const defeatQuip = tpl.defeatQuips[Math.floor(Math.random() * tpl.defeatQuips.length)];
      gameTts.speak(`You escaped! ${defeatQuip}`);
      modalRoot.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card" style="text-align:center;">
            <h2 style="font-family:var(--font-mono);color:var(--teal-dark);margin:0 0 8px;">${monsterObj.isOptionalBoss ? "🐉 BONUS DRAGON ESCAPED! ★" : "★ YOU ESCAPED! ★"}</h2>
            <p style="font-family:var(--font-mono);font-size:14px;margin:0 0 10px;">
              <strong>${esc(monsterObj.name)}:</strong> "${esc(defeatQuip)}"
            </p>
            <div class="pixel-panel-soft" style="padding:10px;font-family:var(--font-mono);font-size:13px;font-weight:800;">
              SPEED: ${m.netWpm} WPM · ACCURACY: ${m.accuracyPercent}% · +${starReward} ★ ${starReward > 1 ? "BONUS STARS!" : "STAR!"}
            </div>
            <div class="modal-actions" style="justify-content:center;">
              <button type="button" class="btn btn-primary" id="btnBackToMaze" style="font-size:14px;">
                ▶ BACK TO MAZE (ENTER)
              </button>
            </div>
          </div>
        </div>
      `;

      const winOpenedAt = performance.now();
      const goBack = () => {
        window.removeEventListener("keydown", onWinKey);
        modalRoot.innerHTML = "";
        ctx.goMaze(level.id);
      };
      const onWinKey = (e) => {
        if (performance.now() - winOpenedAt < 650) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goBack();
        }
      };
      window.addEventListener("keydown", onWinKey);
      const backBtn = modalRoot.querySelector("#btnBackToMaze");
      backBtn.addEventListener("click", goBack);
      setTimeout(() => backBtn.focus(), 50);
    } else {
      // CAUGHT! Lose 1 Heart
      gameAudio.playCaught();
      gameTts.speak(`${monsterObj.name} caught you!`);
      let remainingHearts = 0;
      updateProfile(profile.id, (p) => {
        p.hearts = Math.max(0, (p.hearts ?? MAX_HEARTS) - 1);
        remainingHearts = p.hearts;
      });
      ctx.refreshState();
      hudHearts.textContent = "❤️".repeat(remainingHearts) || "💔";

      if (remainingHearts <= 0) {
        // Out of hearts -> Enter Hall of Fame!
        modalRoot.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-card" style="text-align:center;">
              <h2 style="font-family:var(--font-mono);color:var(--coral);margin:0 0 8px;">💔 ${esc(tpl.caughtLabel || "CAUGHT!")} — QUEST OVER!</h2>
              <p style="font-size:14px;color:var(--ink-muted);margin:0 0 12px;">
                ${esc(monsterObj.name)} caught you on your last heart! Record your <strong>★ ${ctx.getActiveProfile().totalStars} Stars</strong> in the Hall of Fame!
              </p>
              <div class="modal-actions" style="justify-content:center;">
                <button type="button" class="btn btn-gold" id="btnGoHofCaught" style="font-size:14px;">
                  🏆 ENTER HALL OF FAME
                </button>
              </div>
            </div>
          </div>
        `;
        const hofBtn = modalRoot.querySelector("#btnGoHofCaught");
        hofBtn.addEventListener("click", () => {
          modalRoot.innerHTML = "";
          ctx.openHallOfFameEntryModal("caught", level);
        });
        setTimeout(() => hofBtn.focus(), 50);
      } else {
        modalRoot.innerHTML = `
          <div class="modal-backdrop">
            <div class="modal-card" style="text-align:center;">
              <h2 style="font-family:var(--font-mono);color:var(--coral);margin:0 0 8px;">💥 ${esc(tpl.caughtLabel || "CAUGHT!")}</h2>
              <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 10px;">
                ${esc(monsterObj.name)} (${monsterObj.wpm} WPM) caught up! You have <strong>${remainingHearts} ${remainingHearts === 1 ? "heart" : "hearts"}</strong> left.
              </p>
              <div class="modal-actions" style="justify-content:center;">
                <button type="button" class="btn" id="btnRetreatMaze">◀ Step Back to Maze</button>
                <button type="button" class="btn btn-primary" id="btnRetryChase">↺ Retry Escape</button>
              </div>
            </div>
          </div>
        `;
        const retryBtn = modalRoot.querySelector("#btnRetryChase");
        retryBtn.addEventListener("click", () => {
          modalRoot.innerHTML = "";
          resetChase();
        });
        setTimeout(() => retryBtn.focus(), 50);
        modalRoot.querySelector("#btnRetreatMaze").addEventListener("click", () => {
          modalRoot.innerHTML = "";
          // Step player back to start of maze so they don't immediately collide again
          updateProfile(profile.id, (p) => {
            const lv = p.levels[level.id];
            const startTile = getOrHydrateMaze(p, level.id).start;
            lv.playerTile = { ...startTile };
            p.activeSession = { levelId: level.id, playerTile: { ...startTile } };
          });
          ctx.refreshState();
          ctx.goMaze(level.id);
        });
      }
    }
  }

  function focusTypingInput() {
    if (finished) return;
    mobileInput.disabled = false;
    try {
      mobileInput.focus({ preventScroll: true });
    } catch {
      mobileInput.focus();
    }
  }

  function resetChase() {
    passage = pickNextPrompt(level.id, prompts, passage);
    cursor = 0;
    errorCount = 0;
    streak = 0;
    startedAt = null;
    finished = false;
    caughtState = false;
    lastErrorFlash = false;
    renderPrompt();
    focusTypingInput();
  }

  function handleTypedChar(ch) {
    if (finished || !ch || ch.length !== 1) return;
    if (!startedAt) {
      startedAt = Date.now();
      gameAudio.startPulse(
        () => getCurrentRace().gapPct,
        () => !finished
      );
    }
    const expected = passage[cursor];
    if (ch === expected) {
      cursor += 1;
      streak += 1;
      lastErrorFlash = false;
      gameAudio.playKeyOk();
      renderPrompt();
      if (cursor >= passage.length) {
        finishChase(false);
      }
    } else {
      errorCount += 1;
      streak = 0;
      lastErrorFlash = true;
      gameAudio.playKeyError();
      typingBox.classList.remove("is-shake");
      void typingBox.offsetWidth;
      typingBox.classList.add("is-shake");
      renderPrompt();
    }
  }

  function onKeyDown(e) {
    if (finished) return;
    if (e.isComposing || e.key === "Process") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " " || e.key.length === 1) {
      e.preventDefault();
      handleTypedChar(e.key);
    }
  }

  // Mobile hidden input support
  typingBox.addEventListener("click", () => {
    focusTypingInput();
  });
  mobileInput.addEventListener("input", () => {
    const val = mobileInput.value;
    mobileInput.value = "";
    for (const ch of val) handleTypedChar(ch);
  });
  mobileInput.addEventListener("paste", (e) => e.preventDefault());
  window.addEventListener("keydown", onKeyDown);

  rootEl.querySelector("#btnToggleKb")?.addEventListener("click", () => {
    gameAudio.playClick();
    showKb = !showKb;
    updateSettings({ showKeyboard: showKb });
    ctx.refreshState();
    kbWrap.hidden = !showKb;
    kbWrap.classList.remove("auto-hide-mobile");
    if (showKb) renderPrompt();
  });
  rootEl.querySelector("#btnChaseVoice")?.addEventListener("click", (e) => {
    const st = ctx.toggleVoice();
    e.currentTarget.textContent = st.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
  });
  rootEl.querySelector("#btnChaseSfx")?.addEventListener("click", (e) => {
    const st = ctx.toggleSfx();
    e.currentTarget.textContent = st.settings.sfxMuted ? "🔇" : "🔊";
  });
  rootEl.querySelector("#btnChaseBgm")?.addEventListener("click", (e) => {
    const st = ctx.toggleBgm(monsterObj.isBoss ? "./assets/music/boss.mp3" : "./assets/music/chase.mp3");
    e.currentTarget.textContent = st.settings.bgmEnabled ? "🎵ON" : "🎵OFF";
  });

  renderPrompt();
  focusTypingInput();
  rafId = requestAnimationFrame(drawChaseScene);

  return () => {
    finished = true;
    gameAudio.stopPulse();
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("keydown", onKeyDown);
  };
}
