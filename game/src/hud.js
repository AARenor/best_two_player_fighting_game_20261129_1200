// The combat HUD keeps health, flux, frame data, controls and round state
// readable at contact-sheet size without covering the fighting space.
import { COLORS, FIGHTERS, MOVES, ROUNDS_TO_WIN, ROUND_SECONDS, VIEW } from './config.js';

const FONT = '"Arial Black", "Helvetica Neue", system-ui, sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';

function text(ctx, value, x, y, size, color = COLORS.cream, align = 'left', font = FONT) {
  ctx.font = `900 ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function bar(ctx, x, y, w, h, fraction, color, reverse = false) {
  ctx.fillStyle = '#090f1e'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 2, y + 2, w - 4, 3);
  const amount = Math.max(0, Math.min(1, fraction)) * w;
  const gradient = ctx.createLinearGradient(x, y, x + w, y);
  gradient.addColorStop(0, reverse ? color : COLORS.cream);
  gradient.addColorStop(1, reverse ? COLORS.cream : color);
  ctx.fillStyle = gradient;
  if (reverse) ctx.fillRect(x + w - amount, y, amount, h);
  else ctx.fillRect(x, y, amount, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function key(ctx, x, y, value, color, width = 27) {
  ctx.fillStyle = '#0a1121'; ctx.fillRect(x, y, width, 25);
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.75, y + 0.75, width - 1.5, 23);
  text(ctx, value, x + width / 2, y + 18, 12, color, 'center', MONO);
}

function fighterPanel(ctx, fighter, left) {
  const x = left ? 36 : 794;
  const w = 450;
  const color = fighter.def.main;
  text(ctx, fighter.def.name, x, 30, 27, fighter.def.light);
  text(ctx, fighter.def.title, x + (left ? 76 : 76), 29, 11, COLORS.muted, 'left', MONO);
  text(ctx, `P${fighter.side + 1}`, left ? x + w : x - 22, 29, 12, color, left ? 'right' : 'right', MONO);
  bar(ctx, x, 44, w, 28, fighter.hp / 100, color, !left);
  text(ctx, `${Math.ceil(fighter.hp)} HP`, left ? x : x + w, 93, 15, fighter.hp <= 25 ? COLORS.danger : COLORS.cream, left ? 'left' : 'right', MONO);
  text(ctx, fighter.meter >= 100 ? 'RIFT BREAK READY' : 'FLUX', left ? x + 82 : x + w - 82, 93, 11, fighter.meter >= 100 ? COLORS.gold : COLORS.muted, left ? 'left' : 'right', MONO);
  bar(ctx, x, 103, w, 9, fighter.meter / 100, fighter.meter >= 100 ? COLORS.violetLight : color, !left);
  for (let i = 0; i < fighter.roundsWon; i++) {
    const px = left ? x + w - 20 - i * 19 : x + i * 19;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath(); ctx.moveTo(px, 114); ctx.lineTo(px + 7, 121); ctx.lineTo(px, 128); ctx.lineTo(px - 7, 121); ctx.closePath(); ctx.fill();
  }
}

function controls(ctx, side) {
  const left = side === 0;
  const x = left ? 36 : 664;
  const color = left ? COLORS.sol : COLORS.nyx;
  ctx.fillStyle = 'rgba(9,15,29,0.92)'; ctx.fillRect(x, 642, 580, 57);
  ctx.strokeStyle = 'rgba(148,170,198,0.23)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, 642.5, 579, 56);
  ctx.fillStyle = color; ctx.fillRect(x, 642, 5, 57);
  text(ctx, left ? 'SOL · P1' : 'NYX · P2', x + 16, 663, 13, color);
  const keys = left ? ['A D', 'W', 'S', 'F', 'G', 'H'] : ['← →', '↑', '↓', 'J', 'K', 'L'];
  const labels = ['MOVE', 'AIR', 'GUARD', 'NEEDLE', 'CLEAVER', 'RIFT'];
  let kx = x + 100;
  keys.forEach((value, i) => {
    const width = i === 0 ? 43 : 29;
    key(ctx, kx, 652, value, i === 5 ? COLORS.violetLight : color, width);
    text(ctx, labels[i], kx + width / 2, 691, 8, COLORS.muted, 'center', MONO);
    kx += width + (i === 0 ? 14 : 12);
  });
}

export function drawFightHud(ctx, match) {
  const shade = ctx.createLinearGradient(0, 0, 0, 142);
  shade.addColorStop(0, 'rgba(7,12,25,0.97)'); shade.addColorStop(1, 'rgba(7,12,25,0)');
  ctx.fillStyle = shade; ctx.fillRect(0, 0, VIEW.width, 155);
  fighterPanel(ctx, match.fighters[0], true);
  fighterPanel(ctx, match.fighters[1], false);

  text(ctx, 'ROUND', 640, 23, 10, COLORS.muted, 'center', MONO);
  const seconds = Math.max(0, Math.ceil(ROUND_SECONDS - match.timeFrames / 60));
  text(ctx, String(seconds).padStart(2, '0'), 640, 76, 55, seconds <= 7 ? COLORS.danger : COLORS.cream, 'center');
  text(ctx, `FIRST TO ${ROUNDS_TO_WIN}`, 640, 98, 10, COLORS.gold, 'center', MONO);
  text(ctx, 'AURORA FOUNDRY', 640, 119, 10, COLORS.muted, 'center', MONO);
  text(ctx, 'TAKE HITS + GUARD TO BUILD FLUX', 640, 135, 9, COLORS.violetLight, 'center', MONO);

  const focus = match.fighters.find((fighter) => fighter.attack);
  if (focus) {
    const move = MOVES[focus.attack.id];
    text(ctx, `${focus.def.name} · ${move.label}`, 640, 151, 13, move.tint, 'center', MONO);
  } else {
    text(ctx, match.mode === 'solo' ? 'SPARRING MODE · P1 VS FOUNDRY SPIRIT' : 'LOCAL VERSUS · TWO PLAYERS', 640, 151, 11, COLORS.muted, 'center', MONO);
  }

  ctx.fillStyle = 'rgba(8,13,27,0.93)'; ctx.fillRect(0, 632, VIEW.width, 88);
  controls(ctx, 0); controls(ctx, 1);
  text(ctx, 'TAB  MOVE DATA     M  SOUND     ENTER  START / REMATCH', 640, 715, 10, COLORS.muted, 'center', MONO);
  text(ctx, 'AURORA FOUNDRY // RIFT CIRCUIT 07', 22, 715, 9, '#667c98', 'left', MONO);
}

export function drawBannerCentre(ctx, title, subtitle, color = COLORS.gold) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 ${title.length > 18 ? 38 : 49}px ${FONT}`;
  ctx.lineWidth = 9; ctx.strokeStyle = '#0a1020'; ctx.strokeText(title, 640, 285);
  ctx.fillStyle = color; ctx.fillText(title, 640, 285);
  if (subtitle) text(ctx, subtitle, 640, 310, 12, COLORS.cream, 'center', MONO);
  ctx.restore();
}

function button(ctx, x, y, w, h, title, subtitle, color) {
  ctx.fillStyle = 'rgba(12,20,37,0.96)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = color; ctx.fillRect(x, y, 7, h);
  text(ctx, title, x + w / 2 + 3, y + 31, 18, COLORS.cream, 'center');
  text(ctx, subtitle, x + w / 2 + 3, y + 51, 10, color, 'center', MONO);
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(6,10,23,0.58)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'RIFT', 640, 226, 92, COLORS.cream, 'center');
  text(ctx, 'RIVALS', 640, 311, 92, COLORS.gold, 'center');
  text(ctx, 'TWO BLADES. ONE BROKEN SKY.', 640, 345, 15, COLORS.cream, 'center', MONO);
  text(ctx, 'AURORA FOUNDRY · BEST OF THREE · 30 SECOND ROUNDS', 640, 373, 11, COLORS.muted, 'center', MONO);
  text(ctx, 'SOL', 250, 424, 29, COLORS.solLight, 'center');
  text(ctx, 'DAWN BLADE', 250, 446, 10, COLORS.sol, 'center', MONO);
  text(ctx, 'NYX', 1030, 424, 29, COLORS.nyxLight, 'center');
  text(ctx, 'DUSK WEAVER', 1030, 446, 10, COLORS.nyx, 'center', MONO);
  button(ctx, 422, 478, 204, 67, 'SPARRING', '1P VS FOUNDRY SPIRIT', COLORS.sol);
  button(ctx, 654, 478, 204, 67, 'LOCAL VERSUS', '2P · ONE KEYBOARD', COLORS.nyx);
  text(ctx, 'ENTER START · CLICK A MODE · GUARD + BLADE PARRYS · AIR + BLADE OVERHEADS', 640, 586, 12, COLORS.cream, 'center', MONO);
  text(ctx, 'ORIGINAL FIGHTERS / ORIGINAL STAGE / NO NETWORK', 640, 680, 10, COLORS.muted, 'center', MONO);
  ctx.globalAlpha = 0.25 + Math.sin(time * 0.04) * 0.1;
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(436, 566); ctx.lineTo(844, 566); ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawVictoryScreen(ctx, match) {
  const winner = match.winner;
  ctx.fillStyle = 'rgba(6,10,23,0.74)'; ctx.fillRect(0, 132, VIEW.width, 500);
  text(ctx, 'RIFT SETTLED', 640, 199, 14, COLORS.gold, 'center', MONO);
  text(ctx, `${winner.def.name} WINS`, 640, 285, 67, winner.def.light, 'center');
  text(ctx, `${match.fighters[0].roundsWon}  —  ${match.fighters[1].roundsWon}`, 640, 347, 37, COLORS.cream, 'center');
  text(ctx, `${winner.def.title} · BIGGEST HIT ${match.biggestHit}`, 640, 379, 13, COLORS.muted, 'center', MONO);
  button(ctx, 498, 424, 284, 67, 'RUN IT BACK', 'ENTER / R / CLICK', winner.def.main);
  text(ctx, 'READ THE RANGE. BAIT THE SWING. BREAK THE RIFT.', 640, 541, 12, COLORS.gold, 'center', MONO);
}

export function drawTrainingChart(ctx) {
  ctx.fillStyle = 'rgba(7,12,25,0.96)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'FOUNDRY FRAME DATA', 640, 65, 31, COLORS.cream, 'center');
  text(ctx, 'STARTUP → ACTIVE → RECOVERY · ALL TIMES AT 60 FPS', 640, 93, 12, COLORS.muted, 'center', MONO);
  Object.values(MOVES).forEach((move, i) => {
    const y = 137 + i * 92;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.015)'; ctx.fillRect(38, y, 1204, 78);
    text(ctx, move.short, 56, y + 30, 18, move.tint);
    text(ctx, move.key, 56, y + 55, 12, COLORS.muted, 'left', MONO);
    const x = 266;
    const unit = 7;
    ctx.fillStyle = COLORS.muted; ctx.fillRect(x, y + 22, move.startup * unit, 24);
    ctx.fillStyle = move.tint; ctx.fillRect(x + move.startup * unit, y + 22, move.active * unit, 24);
    ctx.fillStyle = '#34415c'; ctx.fillRect(x + (move.startup + move.active) * unit, y + 22, move.recovery * unit, 24);
    text(ctx, `${move.startup}f`, x + move.startup * unit / 2, y + 40, 11, COLORS.ink, 'center', MONO);
    text(ctx, `${move.active}f`, x + (move.startup + move.active / 2) * unit, y + 40, 11, COLORS.ink, 'center', MONO);
    text(ctx, `${move.recovery}f`, x + (move.startup + move.active + move.recovery / 2) * unit, y + 40, 11, COLORS.cream, 'center', MONO);
    text(ctx, `${move.reach}px`, 978, y + 32, 17, COLORS.cream, 'center', MONO);
    text(ctx, `${move.damage} DMG`, 1080, y + 32, 17, move.tint, 'center', MONO);
    text(ctx, move.note, 1166, y + 32, 11, COLORS.muted, 'right', MONO);
  });
  text(ctx, 'TAB / CLICK TO RETURN · RIFT BREAK COSTS 100 FLUX', 640, 650, 13, COLORS.gold, 'center', MONO);
}
