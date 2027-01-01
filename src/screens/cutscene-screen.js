import { getHero } from "../data/heroes.js";
import { gameAudio } from "../audio.js";
import { drawHeroSprite, loadSpriteImage, assetUrl } from "../sprites.js";
import { addHallOfFameEntry, ensureBonusLevel, updateProfile } from "../storage.js";
import { launchConfettiShower, spawnSparkleBurst } from "../effects.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const DAD_SPRITE = "./assets/sprites/npcs/dad.png";
export const MOM_SPRITE = "./assets/sprites/npcs/mom.png";

export function renderCutsceneScreen(rootEl, ctx, completedLevel) {
  const profile = ctx.getActiveProfile();
  if (!profile) {
    ctx.goHome();
    return () => {};
  }
  const hero = getHero(profile.heroId);
  const dadImg = loadSpriteImage(DAD_SPRITE);
  const momImg = loadSpriteImage(MOM_SPRITE);

  gameAudio.playBgm("./assets/music/victory.mp3");
  gameAudio.playLevelComplete();
  launchConfettiShower(60);

  let startTime = performance.now();
  let rafId = null;
  let starCounted = 0;
  let starTimer = null;
  let hofSaved = false;
  let skipped = false;
  const targetStars = profile.totalStars || 0;

  const state = ctx.getState();
  const voiceLabel = state.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
  const sfxLabel = state.settings.sfxMuted ? "🔇" : "🔊";
  const bgmLabel = state.settings.bgmEnabled ? "🎵ON" : "🎵OFF";

  rootEl.innerHTML = `
    <div class="hud-bar">
      <div class="hud-group">
        <span class="hud-title">👑 GRAND VICTORY CELEBRATION!</span>
      </div>
      <div class="hud-group">
        <button type="button" class="btn btn-icon" id="btnCutsceneVoice" title="Toggle Voice Read-Aloud">${voiceLabel}</button>
        <button type="button" class="btn btn-icon" id="btnCutsceneSfx">${sfxLabel}</button>
        <button type="button" class="btn btn-icon" id="btnCutsceneBgm">${bgmLabel}</button>
        <button type="button" class="btn btn-sm" id="btnSkipCutscene">Skip ⏭</button>
      </div>
    </div>

    <div class="pixel-panel" style="padding:12px;margin-bottom:12px;">
      <canvas id="cutsceneCanvas" class="chase-canvas" width="840" height="250" style="height:clamp(180px, 32vw, 250px);"></canvas>
      <div id="cutsceneCaption" style="text-align:center;font-family:var(--font-mono);font-weight:900;font-size:15px;margin-top:10px;min-height:24px;">
        ${esc(profile.name)} escaped the Vampire Dungeon!
      </div>
    </div>

    <div class="pixel-panel" id="cutsceneCard" style="padding:16px;text-align:center;">
      <div style="font-family:var(--font-mono);font-size:13px;color:var(--ink-muted);margin-bottom:4px;">TOTAL STARS COLLECTED</div>
      <div id="cutsceneStarTally" style="font-family:var(--font-mono);font-size:36px;font-weight:900;color:#b7791f;text-shadow:2px 2px 0 #fef08a;margin-bottom:10px;">
        ★ 0
      </div>

      <div id="cutsceneHofForm">
        <div class="name-input-row" style="justify-content:center;max-width:440px;margin:0 auto 12px;">
          <label for="cutsceneHofName">HALL OF FAME NAME:</label>
          <input id="cutsceneHofName" class="pixel-input" type="text" maxlength="18" value="${esc(profile.name)}" />
        </div>
        <button type="button" class="btn btn-gold" id="btnCutsceneSaveHof" style="font-size:14px;padding:10px 18px;">
          🏆 SAVE TO HALL OF FAME
        </button>
      </div>

      <div id="cutsceneNextChoices" hidden>
        <div style="font-family:var(--font-mono);font-size:13px;font-weight:800;color:var(--teal-dark);margin-bottom:10px;">
          ✓ Recorded in the Hall of Fame! Ready for 50 → 120 WPM Infinite Bonus Worlds?
        </div>
        <div class="hud-group" style="justify-content:center;">
          <button type="button" class="btn btn-primary" id="btnStartBonusWorlds" style="font-size:15px;padding:11px 20px;">
            🚀 CONTINUE TO BONUS WORLDS (50 WPM!)
          </button>
          <button type="button" class="btn" id="btnCutsceneHome" style="font-size:14px;">
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  `;

  const canvas = rootEl.querySelector("#cutsceneCanvas");
  const gctx = canvas.getContext("2d");
  const captionEl = rootEl.querySelector("#cutsceneCaption");
  const tallyEl = rootEl.querySelector("#cutsceneStarTally");
  const hofForm = rootEl.querySelector("#cutsceneHofForm");
  const nextChoices = rootEl.querySelector("#cutsceneNextChoices");

  // Animated rolling Star Counter!
  function startStarRoll() {
    if (starTimer || starCounted >= targetStars) return;
    if (targetStars <= 0) {
      tallyEl.textContent = "★ 0";
      return;
    }
    const stepMs = Math.max(35, Math.min(110, Math.floor(1400 / Math.max(1, targetStars))));
    starTimer = setInterval(() => {
      starCounted += 1;
      tallyEl.textContent = `★ ${starCounted}`;
      if (starCounted % 2 === 1 || starCounted === targetStars) {
        gameAudio.playStarDing(Math.min(7, Math.floor((starCounted / Math.max(1, targetStars)) * 7)));
      }
      if (starCounted >= targetStars) {
        clearInterval(starTimer);
        starTimer = null;
        const r = tallyEl.getBoundingClientRect();
        spawnSparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 20);
      }
    }, stepMs);
  }

  function drawParent(img, fallbackColor, cx, bottomY, size, hopY) {
    gctx.save();
    gctx.imageSmoothingEnabled = false;
    gctx.fillStyle = "rgba(27, 42, 74, 0.22)";
    gctx.beginPath();
    gctx.ellipse(cx, bottomY - 2, size * 0.34, size * 0.1, 0, 0, Math.PI * 2);
    gctx.fill();
    gctx.translate(cx, bottomY + hopY);
    if (img && img.complete && img.naturalWidth > 0) {
      gctx.drawImage(img, -size / 2, -size, size, size);
    } else {
      gctx.fillStyle = fallbackColor;
      gctx.fillRect(-size * 0.3, -size * 0.85, size * 0.6, size * 0.82);
    }
    gctx.restore();
  }

  function drawCutscene(now) {
    const elapsed = skipped ? 8.0 : (now - startTime) / 1000;
    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 46;

    // Sunny sky + cozy clouds + rolling green meadow
    const sky = gctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#7dd3fc");
    sky.addColorStop(1, "#e0f2fe");
    gctx.fillStyle = sky;
    gctx.fillRect(0, 0, W, groundY);

    // Smiling pixel sun
    gctx.fillStyle = "#fde047";
    gctx.beginPath();
    gctx.arc(W - 90, 52, 28, 0, Math.PI * 2);
    gctx.fill();

    // Cozy pixel clouds
    gctx.fillStyle = "#ffffff";
    [130, 390, 620].forEach((cx, i) => {
      const drift = ((elapsed * 12 + cx) % (W + 120)) - 60;
      const cy = 42 + (i % 2) * 24;
      gctx.fillRect(drift, cy, 62, 18);
      gctx.fillRect(drift + 12, cy - 10, 36, 12);
    });

    // Vampire Castle archway receding on the far left
    gctx.fillStyle = "#551e36";
    gctx.fillRect(14, groundY - 122, 74, 122);
    gctx.fillStyle = "#742a4a";
    gctx.fillRect(22, groundY - 114, 58, 114);
    gctx.fillStyle = "#1a0b16";
    gctx.fillRect(36, groundY - 64, 30, 64);

    // Sunny meadow grass & flowers
    gctx.fillStyle = "#86efac";
    gctx.fillRect(0, groundY - 8, W, 54);
    gctx.fillStyle = "#4ade80";
    gctx.fillRect(0, groundY + 12, W, 34);
    for (let x = 110; x < W - 20; x += 58) {
      gctx.fillStyle = x % 2 === 0 ? "#f472b6" : "#fde047";
      gctx.fillRect(x, groundY + 18 + (x % 3) * 4, 6, 6);
    }

    // Choreography beats
    let heroX = 90;
    let heroMode = "run";
    let heroDir = "right";
    let dadX = W + 60;
    let momX = W + 120;
    let parentHop = 0;
    let showHearts = false;

    if (elapsed < 2.3) {
      // Beat 1: Child sprints out of castle, Dad & Mom jog in from right
      const p = elapsed / 2.3;
      heroX = 90 + p * 290;
      dadX = W - 20 - p * 340;
      momX = W + 50 - p * 340;
      parentHop = -Math.abs(Math.sin(elapsed * 10)) * 8;
      captionEl.textContent = `🏃 ${profile.name} escaped the Vampire Dungeon!`;
    } else if (elapsed < 4.8) {
      // Beat 2: Big family hug!
      heroX = 415;
      dadX = 468;
      momX = 528;
      heroMode = "idle";
      heroDir = "right";
      parentHop = -Math.abs(Math.sin(elapsed * 6)) * 5;
      showHearts = true;
      captionEl.textContent = `💖 ${profile.name} runs straight into a giant hug with Mom & Dad!`;
    } else {
      // Beat 3+: Hero victory dance while Dad & Mom cheer!
      heroX = 365 + Math.sin(elapsed * 4) * 32;
      dadX = 490;
      momX = 570;
      heroMode = "cheer";
      heroDir = "down";
      parentHop = -Math.abs(Math.sin(elapsed * 8)) * 11;
      showHearts = true;
      captionEl.textContent = `🎉 Hooray! ${profile.name} is dancing in victory!`;
      if (!starTimer && starCounted === 0) startStarRoll();
    }

    drawParent(dadImg, "#2563eb", dadX, groundY + 4, 96, parentHop);
    drawParent(momImg, "#f472b6", momX, groundY + 4, 92, -parentHop * 0.8);
    drawHeroSprite(gctx, hero, heroX, groundY + 4, 74, { time: elapsed, mode: heroMode, dir: heroDir });

    // Floating pixel hearts above the family!
    if (showHearts) {
      const hearts = ["💖", "❤️", "✨", "💛"];
      gctx.font = "20px sans-serif";
      gctx.textAlign = "center";
      for (let i = 0; i < 6; i++) {
        const hx = 370 + i * 38 + Math.sin(elapsed * 3 + i) * 10;
        const hy = groundY - 98 - ((elapsed * 28 + i * 22) % 68);
        gctx.fillText(hearts[i % hearts.length], hx, hy);
      }
    }

    rafId = requestAnimationFrame(drawCutscene);
  }

  rootEl.querySelector("#btnCutsceneVoice")?.addEventListener("click", (e) => {
    const st = ctx.toggleVoice();
    e.currentTarget.textContent = st.settings.voiceEnabled !== false ? "🗣️ON" : "🗣️OFF";
  });
  rootEl.querySelector("#btnCutsceneSfx")?.addEventListener("click", (e) => {
    const st = ctx.toggleSfx();
    e.currentTarget.textContent = st.settings.sfxMuted ? "🔇" : "🔊";
  });
  rootEl.querySelector("#btnCutsceneBgm")?.addEventListener("click", (e) => {
    const st = ctx.toggleBgm("./assets/music/victory.mp3");
    e.currentTarget.textContent = st.settings.bgmEnabled ? "🎵ON" : "🎵OFF";
  });

  const skipBtn = rootEl.querySelector("#btnSkipCutscene");
  skipBtn?.addEventListener("click", () => {
    if (skipped && starCounted >= targetStars) return;
    gameAudio.playClick();
    skipped = true;
    if (starTimer) { clearInterval(starTimer); starTimer = null; }
    starCounted = targetStars;
    tallyEl.textContent = `★ ${targetStars}`;
    skipBtn.disabled = true;
    skipBtn.hidden = true;
  });

  const saveHof = () => {
    if (hofSaved) return;
    hofSaved = true;
    const nameInput = rootEl.querySelector("#cutsceneHofName");
    const nameVal = (nameInput?.value || profile.name).trim() || profile.name;
    gameAudio.playSave();
    addHallOfFameEntry({
      name: nameVal,
      heroId: profile.heroId,
      stars: profile.totalStars,
      bestWpm: profile.bestWpm,
      levelReached: completedLevel?.number || 7,
      levelName: completedLevel?.name || "Vampire Dungeon",
      outcome: "victory"
    });
    updateProfile(profile.id, (p) => {
      p.bonusUnlocked = true;
      ensureBonusLevel(p, 8);
    });
    ctx.refreshState();
    hofForm.hidden = true;
    nextChoices.hidden = false;
    launchConfettiShower(40);
  };

  rootEl.querySelector("#btnCutsceneSaveHof")?.addEventListener("click", saveHof);
  rootEl.querySelector("#cutsceneHofName")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveHof();
  });

  rootEl.querySelector("#btnStartBonusWorlds")?.addEventListener("click", () => {
    gameAudio.playClick();
    ctx.goMaze("bonus_8");
  });

  rootEl.querySelector("#btnCutsceneHome")?.addEventListener("click", () => {
    gameAudio.playClick();
    ctx.goHome();
  });

  rafId = requestAnimationFrame(drawCutscene);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (starTimer) clearInterval(starTimer);
  };
}
