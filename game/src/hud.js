// All readable game UI: health and meter bars, move readout, event banner,
// title screen, training chart and the winner's podium.

import { COLORS, FIGHTERS, MOVES, ROUND_SECONDS, VIEW } from './config.js';

const INK = '#080d19';
const FONT = '"Arial Black", "Helvetica Neue", system-ui, sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';

function panel(ctx, x, y, w, h, fill = 'rgba(10,16,30,0.88)') {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = 'rgba(243,207,131,0.35)';
  ctx.fillRect(x + 6, y + 6, w - 12, 2);
}

function label(ctx, text, x, y, size, color, align = 'left', font = FONT) {
  ctx.font = `900 ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function bar(ctx, x, y, w, h, fraction, color, back = '#243049') {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, fraction)), h);
  ctx.strokeStyle = 'rgba(255,240,210,0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function keycap(ctx, x, y, w, key, text, color) {
  ctx.fillStyle = '#1a2439';
  ctx.fillRect(x, y, w, 32);
  ctx.strokeStyle = 'rgba(243,207,131,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 31);
  label(ctx, key, x + 9, y + 23, 17, color, 'left', MONO);
  label(ctx, text, x + 43, y + 22, 15, COLORS.cream, 'left', MONO);
}

export function drawFightHud(ctx, match) {
  const { fighters, timeFrames, round, combat, mode } = match;
  const left = fighters[0];
  const right = fighters[1];

  panel(ctx, 14, 10, 420, 100);
  panel(ctx, 846, 10, 420, 100);
  panel(ctx, 452, 10, 376, 100);

  label(ctx, FIGHTERS.ember.name, 30, 43, 27, COLORS.emberLight);
  label(ctx, FIGHTERS.ember.title, 170, 41, 13, COLORS.dim, 'left', MONO);
  label(ctx, FIGHTERS.tide.name, 1250, 43, 27, COLORS.tideLight, 'right');
  label(ctx, FIGHTERS.tide.title, 1110, 41, 13, COLORS.dim, 'right', MONO);

  bar(ctx, 30, 52, 388, 20, left.hp / 100, COLORS.ember);
  bar(ctx, 862, 52, 388, 20, right.hp / 100, COLORS.tide);
  label(ctx, `${Math.ceil(left.hp)}`, 418, 68, 15, INK, 'right', MONO);
  label(ctx, `${Math.ceil(right.hp)}`, 862, 68, 15, INK, 'left', MONO);

  label(ctx, 'LANTERN', 30, 94, 11, COLORS.dim, 'left', MONO);
  bar(ctx, 86, 82, 170, 9, left.meter / 100, left.meter >= 50 ? '#ff5d8f' : '#e0a45f');
  label(ctx, `${Math.floor(left.meter)} MP`, 264, 94, 12, COLORS.gold, 'left', MONO);
  label(ctx, 'LANTERN', 1250, 94, 11, COLORS.dim, 'right', MONO);
  bar(ctx, 1024, 82, 170, 9, right.meter / 100, right.meter >= 50 ? '#ff5d8f' : '#63d7d2');
  label(ctx, `${Math.floor(right.meter)} MP`, 1016, 94, 12, COLORS.gold, 'right', MONO);

  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < left.roundsWon ? COLORS.emberLight : '#34405a';
    ctx.beginPath(); ctx.arc(330 + i * 24, 90, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < right.roundsWon ? COLORS.tideLight : '#34405a';
    ctx.beginPath(); ctx.arc(950 - i * 24, 90, 7, 0, Math.PI * 2); ctx.fill();
  }

  const seconds = Math.max(0, Math.ceil(ROUND_SECONDS - timeFrames / 60));
  label(ctx, `ROUND ${round}  ·  BRIDGE OF LANTERNS`, 640, 39, 14, COLORS.gold, 'center', MONO);
  label(ctx, `0:${String(seconds).padStart(2, '0')}`, 640, 86, 42, seconds <= 10 ? COLORS.danger : COLORS.cream, 'center');
  label(ctx, mode === 'solo' ? 'SOLO · VS SPIRIT OF THE BRIDGE' : 'LOCAL VERSUS · TWO PLAYERS', 640, 102, 11, COLORS.dim, 'center', MONO);

  drawMoveReadout(ctx, left);
  drawDuelLog(ctx, combat);
  drawControlStrip(ctx, mode);

  if (combat.bannerTimer > 0 && combat.banner) {
    const alpha = Math.min(1, combat.bannerTimer / 14);
    ctx.save();
    ctx.globalAlpha = alpha;
    let size = 54;
    ctx.font = `900 ${size}px ${FONT}`;
    while (ctx.measureText(combat.banner).width > 850 && size > 26) {
      size -= 2;
      ctx.font = `900 ${size}px ${FONT}`;
    }
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#080d19';
    ctx.strokeText(combat.banner, 640, 268);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(combat.banner, 640, 268);
    ctx.restore();
  }
}

function drawMoveReadout(ctx, fighter) {
  panel(ctx, 18, 124, 218, 250);
  label(ctx, 'MOVE READOUT', 28, 150, 17, COLORS.gold);
  label(ctx, 'REACH / RECOVERY', 28, 167, 11, COLORS.dim, 'left', MONO);
  const ids = ['jab', 'heavy', 'rush', 'counter'];
  ids.forEach((id, i) => {
    const move = MOVES[id];
    const y = 182 + i * 46;
    const active = fighter.activeAttackId === id;
    ctx.fillStyle = active ? 'rgba(243,207,131,0.15)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(24, y - 15, 206, 42);
    label(ctx, `${i + 1}`, 31, y + 2, 15, active ? COLORS.gold : COLORS.dim, 'left', MONO);
    label(ctx, move.short, 50, y + 2, 15, active ? COLORS.cream : COLORS.gold, 'left', MONO);
    label(ctx, `${move.reach}px`, 224, y + 2, 13, COLORS.cream, 'right', MONO);
    bar(ctx, 50, y + 8, 110, 6, move.reach / 220, move.tint);
    bar(ctx, 164, y + 8, 60, 6, move.recovery / 32, '#8c7ab5');
  });
  label(ctx, 'TAB: FULL CHART', 28, 365, 12, COLORS.dim, 'left', MONO);
}

function drawDuelLog(ctx, combat) {
  panel(ctx, 1044, 124, 218, 250);
  label(ctx, 'DUEL LOG', 1056, 150, 17, COLORS.gold);
  combat.log.forEach((entry, i) => {
    label(ctx, `${i + 1}. ${entry}`, 1056, 178 + i * 24, 13, i === 0 ? COLORS.cream : COLORS.dim, 'left', MONO);
  });
  ctx.fillStyle = 'rgba(243,207,131,0.18)';
  ctx.fillRect(1056, 280, 194, 2);
  label(ctx, 'READ THE MATCH-UP', 1056, 303, 13, COLORS.gold, 'left', MONO);
  label(ctx, 'GUARD STOPS JAB', 1056, 324, 12, COLORS.dim, 'left', MONO);
  label(ctx, 'PARRY PUNISHES GUARD', 1056, 342, 12, COLORS.dim, 'left', MONO);
  label(ctx, 'SKY CUT BEATS GUARD', 1056, 360, 12, COLORS.dim, 'left', MONO);
}

function drawControlStrip(ctx, mode) {
  panel(ctx, 14, 622, 1252, 92, 'rgba(8,13,25,0.94)');
  label(ctx, 'PLAYER 1 · CINDER', 28, 645, 13, COLORS.emberLight, 'left', MONO);
  keycap(ctx, 28, 652, 108, 'A / D', 'MOVE', COLORS.gold);
  keycap(ctx, 143, 652, 82, 'W', 'JUMP', COLORS.gold);
  keycap(ctx, 232, 652, 82, 'S', 'GUARD', COLORS.gold);
  keycap(ctx, 321, 652, 82, 'F', 'JAB', COLORS.emberLight);
  keycap(ctx, 410, 652, 82, 'G', 'HEAVY', COLORS.emberLight);
  keycap(ctx, 499, 652, 108, 'H', 'RUSH 50', '#ff8caf');

  label(ctx, 'PLAYER 2 · TIDE', 1252, 645, 13, COLORS.tideLight, 'right', MONO);
  keycap(ctx, 673, 652, 108, '← / →', 'MOVE', COLORS.gold);
  keycap(ctx, 788, 652, 82, '↑', 'JUMP', COLORS.gold);
  keycap(ctx, 877, 652, 82, '↓', 'GUARD', COLORS.gold);
  keycap(ctx, 966, 652, 82, 'J', 'JAB', COLORS.tideLight);
  keycap(ctx, 1055, 652, 82, 'K', 'HEAVY', COLORS.tideLight);
  keycap(ctx, 1144, 652, 108, 'L', 'UNDERTOW', '#8ef4ee');

}

export function drawBannerCentre(ctx, text, sub, color = COLORS.gold) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT}`;
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#070b16';
  ctx.strokeText(text, 640, 236);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 236);
  if (sub) label(ctx, sub, 640, 268, 16, COLORS.cream, 'center', MONO);
  ctx.restore();
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(6,10,20,0.63)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  label(ctx, 'EMBERWAKE', 640, 212, 92, COLORS.cream, 'center');
  ctx.fillStyle = COLORS.ember;
  ctx.fillRect(392, 228, 496, 5);
  label(ctx, 'LANTERN BRIDGE DUEL  ·  BEST OF THREE', 640, 262, 22, COLORS.gold, 'center', MONO);

  panel(ctx, 380, 300, 520, 124);
  label(ctx, 'TWO WARDENS. ONE BRIDGE. NO SECOND CHANCES.', 640, 334, 16, COLORS.cream, 'center', MONO);
  label(ctx, 'Every move has a reach. Every reach has a cost.', 640, 362, 15, COLORS.dim, 'center', MONO);
  label(ctx, 'Guard the jab · parry the guard · punish the whiff', 640, 390, 15, COLORS.dim, 'center', MONO);

  const solo = 390 + Math.sin(time * 0.05) * 2;
  ctx.fillStyle = '#a64b2c'; ctx.fillRect(380, 460, 230, 58);
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3; ctx.strokeRect(380, 460, 230, 58);
  label(ctx, 'SOLO DUEL', 495, 497, 23, COLORS.cream, 'center');
  ctx.fillStyle = '#165b69'; ctx.fillRect(670, 460, 230, 58);
  ctx.strokeStyle = COLORS.tideLight; ctx.lineWidth = 3; ctx.strokeRect(670, 460, 230, 58);
  label(ctx, 'LOCAL VERSUS', 785, 497, 23, COLORS.cream, 'center');
  label(ctx, 'ENTER / CLICK TO BEGIN   ·   TAB: TRAINING CHART', 640, 558, 15, COLORS.gold, 'center', MONO);
  label(ctx, `SOLO ${solo > 0 ? '●' : '○'}   SPIRIT OF THE BRIDGE`, 640, 588, 12, COLORS.dim, 'center', MONO);
}

export function drawVictoryScreen(ctx, match) {
  const winner = match.winner;
  ctx.fillStyle = 'rgba(5,9,18,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 236, 132, 808, 452, 'rgba(11,18,33,0.96)');
  const color = winner.side === 0 ? COLORS.emberLight : COLORS.tideLight;
  label(ctx, 'K.O.', 640, 216, 62, COLORS.danger, 'center');
  label(ctx, `${winner.def.name} WINS THE DUEL`, 640, 288, 48, color, 'center');
  label(ctx, `BRIDGE OF LANTERNS  ·  ROUND ${match.round}`, 640, 322, 16, COLORS.dim, 'center', MONO);
  ctx.fillStyle = 'rgba(243,207,131,0.35)';
  ctx.fillRect(330, 344, 620, 2);
  label(ctx, `${match.fighters[0].def.name}`, 390, 394, 22, COLORS.emberLight, 'center');
  label(ctx, `${match.fighters[0].roundsWon} - ${match.fighters[1].roundsWon}`, 640, 404, 52, COLORS.cream, 'center');
  label(ctx, `${match.fighters[1].def.name}`, 890, 394, 22, COLORS.tideLight, 'center');
  label(ctx, `BIGGEST STRIKE  ${match.biggestHit} DAMAGE`, 640, 456, 15, COLORS.gold, 'center', MONO);
  label(ctx, winLine(winner), 640, 490, 16, COLORS.cream, 'center', MONO);
  ctx.fillStyle = winner.side === 0 ? '#8d3d27' : '#176373';
  ctx.fillRect(470, 512, 340, 50);
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3; ctx.strokeRect(470, 512, 340, 50);
  label(ctx, 'REMATCH  [ENTER / CLICK]', 640, 545, 20, COLORS.cream, 'center');
}

function winLine(winner) {
  return winner.side === 0
    ? 'CINDER READS THE GAP AND ENDS IT IN FIRE'
    : 'TIDE HOLDS THE LINE AND TURNS THE CURRENT';
}

export function drawTrainingChart(ctx) {
  ctx.fillStyle = 'rgba(5,9,18,0.91)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 100, 78, 1080, 566, 'rgba(10,16,30,0.97)');
  label(ctx, 'TRAINING CHART — KNOW THE RANGE', 640, 130, 34, COLORS.gold, 'center');
  label(ctx, 'Startup, active and recovery are in 60 fps frames. Reach is in pixels on the bridge.', 640, 158, 14, COLORS.dim, 'center', MONO);

  const cols = [130, 350, 470, 620, 750, 880, 1040];
  label(ctx, 'MOVE', cols[0], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'INPUT', cols[1], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'REACH', cols[2], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'START', cols[3], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'ACTIVE', cols[4], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'RECOVER', cols[5], 196, 15, COLORS.gold, 'left', MONO);
  label(ctx, 'DMG', cols[6], 196, 15, COLORS.gold, 'right', MONO);
  ctx.fillStyle = 'rgba(243,207,131,0.3)'; ctx.fillRect(124, 206, 1032, 2);

  Object.values(MOVES).forEach((move, i) => {
    const y = 246 + i * 66;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(124, y - 28, 1032, 58); }
    label(ctx, move.label, cols[0], y, 18,COLORS.cream, 'left', MONO);
    label(ctx, move.key, cols[1], y, 15, COLORS.gold, 'left', MONO);
    bar(ctx, cols[2], y - 13, 92, 10, move.reach / 220, move.tint);
    label(ctx, `${move.reach}px`, cols[2] + 100, y, 14, COLORS.cream, 'left', MONO);
    label(ctx, `${move.startup}f`, cols[3], y, 16, COLORS.cream, 'left', MONO);
    label(ctx, `${move.active}f`, cols[4], y, 16, COLORS.cream, 'left', MONO);
    bar(ctx, cols[5], y - 13, 92, 10, move.recovery / 32, '#8c7ab5');
    label(ctx, `${move.recovery}f`, cols[5] + 100, y, 14, COLORS.cream, 'left', MONO);
    label(ctx, `${move.damage}`, cols[6], y, 17, COLORS.cream, 'right', MONO);
  });

  label(ctx, 'GUARD: hold away · PARRY: guard + jab · SKY CUT: jump + jab · RUSH: 50 lantern meter', 640, 590, 15, COLORS.gold, 'center', MONO);
  label(ctx, 'TAB / ESC TO RETURN TO THE DUEL', 640, 620, 13, COLORS.dim, 'center', MONO);
}
