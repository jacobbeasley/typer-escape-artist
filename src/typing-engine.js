/**
 * Typing Chase Physics, WPM/Accuracy Metrics, Star Scoring & SVG QWERTY Guide.
 * Inspired by The Sixth Academy's typing-pace-racer.js.
 */

export const LEAD_PCT = 14;

export const KEY_ROWS = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"]
];

export const SHIFT_MAP = {
  "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6",
  "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=",
  "{": "[", "}": "]", "|": "\\", ":": ";", "\"": "'", "<": ",", ">": ".", "?": "/"
};

export function computeRaceState(correctChars, totalChars, elapsedSec, chaserWpm) {
  const len = Math.max(1, Number(totalChars) || 1);
  const runnerPct = Math.min(100, (Math.max(0, Number(correctChars) || 0) / len) * 100);
  const chaserChars = Math.max(1, Number(chaserWpm) || 5) * 5 * (Math.max(0, Number(elapsedSec) || 0) / 60);
  const rawChaserPct = (chaserChars / len) * 100 - LEAD_PCT;
  const chaserPct = Math.min(100, Math.max(0, rawChaserPct));
  const gapPct = Math.max(0, runnerPct - rawChaserPct);
  const caught = elapsedSec > 0.8 && rawChaserPct >= runnerPct && runnerPct < 100;
  const won = runnerPct >= 100 && !caught;
  return {
    runnerPct: Number(runnerPct.toFixed(2)),
    chaserPct: Number(chaserPct.toFixed(2)),
    gapPct: Number(gapPct.toFixed(2)),
    distMeters: Number((gapPct * 0.12).toFixed(1)),
    caught,
    won
  };
}

export function computeMetrics(correctChars, errorCount, elapsedSec) {
  const secs = Math.max(0.5, Number(elapsedSec) || 0.5);
  const mins = secs / 60;
  const c = Math.max(0, Number(correctChars) || 0);
  const e = Math.max(0, Number(errorCount) || 0);
  const totalPresses = c + e;
  const grossWpm = Math.round(((totalPresses / 5) / mins) * 10) / 10;
  const netWpm = Math.max(0, Math.round(((c / 5) / mins) * 10) / 10);
  const accuracyPercent = totalPresses > 0 ? Math.round((c / totalPresses) * 1000) / 10 : 100;
  return {
    grossWpm,
    netWpm,
    accuracyPercent,
    correctChars: c,
    errorCount: e
  };
}

export function computeOptionalDragonWpm(levelDef) {
  const boss = Math.max(3, Number(levelDef?.bossWpm) || 6);
  const num = Math.max(1, Number(levelDef?.number) || 1);
  // Kid-friendly +2 WPM on the first 5 levels, ramping to +5..10 WPM on Lv.6+
  const extra = num <= 5 ? 2 : Math.min(10, 5 + (num - 6) * 2);
  return boss + extra;
}

export function computeEncounterWpm(levelDef, encounterIndex, isBoss = false, isOptionalBoss = false) {
  if (isOptionalBoss) return computeOptionalDragonWpm(levelDef);
  const base = Math.max(1, Number(levelDef?.baseWpm) || 3);
  const boss = Math.max(base, Number(levelDef?.bossWpm) || base + 3);
  if (isBoss) return boss;
  const regularTotal = Math.max(1, (Number(levelDef?.monsterCount) || 3) - 1);
  const idx = Math.max(0, Math.min(regularTotal - 1, Number(encounterIndex) || 0));
  if (regularTotal <= 1) return base;
  // Ramp smoothly from baseWpm on encounter #1 up to just below bossWpm on the last regular monster
  const topRegular = Math.max(base, boss - 1);
  return Math.round(base + ((topRegular - base) * idx) / (regularTotal - 1));
}

export function computeLevelStars(clearedMonsters, totalMonsters, avgAcc) {
  if (totalMonsters <= 0) return 1;
  const ratio = clearedMonsters / totalMonsters;
  if (ratio >= 1 && avgAcc >= 92) return 3;
  if (ratio >= 0.65) return 2;
  return 1;
}

export function getTensionIntervalMs(gapPct) {
  if (gapPct <= 4) return 190;
  if (gapPct <= 10) return 320;
  if (gapPct <= 20) return 560;
  if (gapPct <= 35) return 850;
  return 1120;
}

export function resolveTargetKey(ch) {
  if (!ch) return { key: "", shift: false, label: "Done" };
  if (ch === " ") return { key: " ", shift: false, label: "Space" };
  if (ch === "\n" || ch === "\r") return { key: "enter", shift: false, label: "Enter" };
  if (SHIFT_MAP[ch]) return { key: SHIFT_MAP[ch], shift: true, label: ch };
  const lower = ch.toLowerCase();
  const isUpper = ch !== lower && /[A-Z]/.test(ch);
  return { key: lower, shift: isUpper, label: isUpper ? `Shift + ${ch}` : ch };
}

function escapeXml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderKeyboardSvg(nextChar) {
  const info = resolveTargetKey(nextChar);
  const W = 600, H = 206, kw = 38, kh = 34, gap = 5;
  const rowsSvg = [];
  const drawKey = (x, y, w, label, active, isShift, hasBump) => {
    const fill = active ? (isShift ? "#d69e2e" : "#2563eb") : "#fffdf7";
    const stroke = active ? (isShift ? "#975a16" : "#1e3a8a") : "#2d3a5c";
    const textFill = active ? "#ffffff" : "#1b2a4a";
    return `<g${active ? ' class="ty-key-active"' : ""}>
      <rect x="${x}" y="${y}" width="${w}" height="${kh}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.4}" />
      <text x="${(x + w / 2).toFixed(1)}" y="${(y + kh / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="${label.length > 2 ? 9.5 : 12}" font-weight="${active ? 800 : 700}" fill="${textFill}" font-family="ui-monospace,monospace">${escapeXml(label)}</text>
      ${hasBump ? `<line x1="${x + w / 2 - 5}" y1="${y + kh - 5}" x2="${x + w / 2 + 5}" y2="${y + kh - 5}" stroke="${active ? "#ffffff" : "#94a3b8"}" stroke-width="2" stroke-linecap="round" />` : ""}
    </g>`;
  };
  [8, 28, 38, 60].forEach((off, rIdx) => {
    const y = 8 + rIdx * (kh + gap);
    let x = off;
    if (rIdx === 3) rowsSvg.push(drawKey(8, y, 47, "Shift", info.shift, true, false));
    KEY_ROWS[rIdx].forEach((k) => {
      const disp = k.length === 1 && /[a-z]/.test(k) ? k.toUpperCase() : k;
      rowsSvg.push(drawKey(x, y, kw, disp, info.key === k, false, k === "f" || k === "j"));
      x += kw + gap;
    });
    if (rIdx === 2) rowsSvg.push(drawKey(x, y, W - x - 8, "Enter", info.key === "enter", false, false));
    if (rIdx === 3) rowsSvg.push(drawKey(x, y, W - x - 8, "Shift", info.shift, true, false));
  });
  rowsSvg.push(drawKey(168, 8 + 4 * (kh + gap), 264, "Space", info.key === " ", false, false));
  return `
    <div class="kb-hint-row">
      <span>Keyboard Guide (home row: <strong>F</strong> &amp; <strong>J</strong>)</span>
      <span>Next key: <strong class="kb-next-pill">${escapeXml(info.label)}</strong></span>
    </div>
    <svg class="typing-kb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="On-screen keyboard guide showing next key to type">${rowsSvg.join("")}</svg>`;
}
