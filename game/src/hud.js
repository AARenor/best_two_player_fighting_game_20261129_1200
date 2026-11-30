// Readable in-game HUD: health, meteor meter, round pips, clock, a move
// readout with reach bars, the match-up notes and a mouse-driven control strip.

import { CONTROLS, MOVE_ORDER, MOVES, PALETTE, VIEW } from './config.js';
import { drawDimOverlay } from './stage.js';
import { drawReachRuler } from './art.js';

const MONO = 'ui-monospace, "DejaVu Sans Mono", monospace';
const SANS = '"DejaVu Sans", Arial, sans-serif';

function panel(ctx, x, y, w, h, fill = 'rgba(13,16,30,0.88)') {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(244,189,105,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function text(ctx, value, x, y, size, color, align = 'left', font = MONO, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function moveCardRects() {
  return MOVE_ORDER.map((id, i) => ({ id, x: 30, y: 162 + i * 40, w: 218, h: 34 }));
}

export function menuButtons() {
  return [
    { id: 'local', x: 424, y: 410, w: 432, h: 58 },
    { id: 'cpu', x: 424, y: 482, w: 432, h: 58 },
  ];
}

export function rematchButton() {
  return { id: 'rematch', x: 500, y: 278, w: 280, h: 48 };
}

export function updateMouse(match) {
  const { x, y, clicked } = match.input.mouse;
  let card = -1;
  moveCardRects().forEach((rect, i) => {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) card = i;
  });
  match.input.mouse.hoverCard = card;
  const button = (match.scene === 'menu' ? menuButtons() : match.scene === 'matchEnd' ? [rematchButton()] : []);
  const hit = button.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  if (clicked && hit) {
    if (hit.id === 'local') match.startMatch(false);
    if (hit.id === 'cpu') match.startMatch(true);
    if (hit.id === 'rematch') match.startMatch(match.cpuMode);
  } else if (clicked && match.scene === 'matchEnd') match.input.system.rematch = true;
  return card;
}

function drawHealthPanel(ctx, fighter, side) {
  const right = side === 1;
  const x = right ? 826 : 24;
  panel(ctx, x, 18, 430, 88);
  const barX = right ? 884 : 146;
  text(ctx, fighter.info.name, right ? 1238 : 40, 43, 26, fighter.info.color, right ? 'right' : 'left', SANS);
  text(ctx, fighter.info.title.toUpperCase(), right ? 1238 : 40, 67, 11, PALETTE.dim, right ? 'right' : 'left');

  ctx.fillStyle = '#070a14';
  ctx.fillRect(barX, 34, 250, 22);
  const ratio = Math.max(0, fighter.hp) / 100;
  const gradient = ctx.createLinearGradient(barX, 0, barX + 250, 0);
  if (!right) {
    gradient.addColorStop(0, '#ffb06b');
    gradient.addColorStop(1, '#e9525b');
  } else {
    gradient.addColorStop(0, '#69d3de');
    gradient.addColorStop(1, '#8ef0e6');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(right ? barX + 250 - 250 * ratio : barX, 34, 250 * ratio, 22);
  ctx.strokeStyle = 'rgba(246,232,207,0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, 34, 250, 22);
  for (let i = 1; i < 10; i += 1) {
    ctx.fillStyle = 'rgba(8,10,20,0.45)';
    ctx.fillRect(barX + i * 25, 34, 2, 22);
  }
  text(ctx, `${Math.ceil(fighter.hp)} HP`, right ? barX + 250 : barX, 90, 14, PALETTE.paper, right ? 'right' : 'left');

  ctx.fillStyle = '#070a14';
  ctx.fillRect(barX, 67, 250, 10);
  ctx.fillStyle = '#f4bd69';
  ctx.fillRect(right ? barX + 250 - fighter.meter * 2.5 : barX, 67, fighter.meter * 2.5, 10);
  ctx.strokeStyle = 'rgba(244,189,105,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, 67, 250, 10);
  text(ctx, `METEOR ${Math.floor(fighter.meter)}%`, right ? barX : barX + 250, 90, 12, PALETTE.amber, right ? 'left' : 'right');

  for (let i = 0; i < 2; i += 1) {
    const cx = right ? 836 + i * 18 : 448 - i * 18;
    ctx.beginPath();
    ctx.arc(cx, 45, 7, 0, 7);
    ctx.fillStyle = i < fighter.roundsWon ? PALETTE.amber : 'rgba(244,189,105,0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,189,105,0.7)';
    ctx.lineWidth = 2; ctx.stroke();
  }
}

function drawClock(ctx, match) {
  panel(ctx, 486, 18, 308, 88);
  text(ctx, `ROUND ${match.round}  ·  SKYFORGE`, 640, 36, 13, PALETTE.dim, 'center');
  const seconds = Math.max(0, Math.ceil(match.timeFrames / 60));
  text(ctx, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, 640, 68, 38, PALETTE.paper, 'center', SANS);
  text(ctx, 'BEST OF THREE · 35s ROUNDS', 640, 93, 11, PALETTE.dim, 'center');
}

function drawMoveReadout(ctx, fighter, hoverCard, status) {
  panel(ctx, 24, 120, 230, 224);
  text(ctx, 'MOVE READOUT', 36, 141, 16, PALETTE.amber);
  text(ctx, 'STARTUP / RECOVERY / REACH', 36, 158, 10, PALETTE.dim);
  moveCardRects().forEach((rect, i) => {
    const id = rect.id;
    const move = MOVES[id];
    const key = CONTROLS[fighter.index].attacks[i];
    const active = fighter.attack?.id === id || hoverCard === i;
    ctx.fillStyle = active ? 'rgba(244,189,105,0.19)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    text(ctx, key, rect.x + 9, rect.y + 17, 15, PALETTE.paper);
    text(ctx, move.label, rect.x + 32, rect.y + 17, 15, active ? PALETTE.amber : fighter.info.color);
    text(ctx, `${move.startup}/${move.recovery}`, rect.x + 108, rect.y + 17, 12, PALETTE.dim);
    const barW = 58;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(rect.x + 152, rect.y + 12, barW, 9);
    ctx.fillStyle = active ? PALETTE.amber : 'rgba(244,189,105,0.65)';
    ctx.fillRect(rect.x + 152, rect.y + 12, barW * Math.min(1, move.reach / 400), 9);
  });
  text(ctx, status || 'HOVER A MOVE TO SEE ITS REACH', 36, 330, 10, PALETTE.dim);
}

function drawMatchupNotes(ctx) {
  panel(ctx, 1026, 120, 230, 224);
  text(ctx, 'READ THE MATCH-UP', 1038, 141, 15, PALETTE.amber);
  const lines = [
    'GUARD stops SNAP + CRUSH',
    'SWEEP cracks a standing guard',
    'HOLD DOWN + BACK to block low',
    'JUMP clears a grounded SWEEP',
    'PARRY in the first 5 frames',
    'EMBER costs 35 METEOR',
  ];
  lines.forEach((line, i) => {
    text(ctx, `${i + 1}. ${line}`, 1038, 166 + i * 27, 12, i === 1 || i === 4 ? PALETTE.paper : PALETTE.dim);
  });
}

function drawControls(ctx) {
  ctx.fillStyle = 'rgba(9,11,22,0.94)';
  ctx.fillRect(0, 660, VIEW.width, 60);
  ctx.strokeStyle = 'rgba(244,189,105,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 660); ctx.lineTo(VIEW.width, 660); ctx.stroke();
  CONTROLS.forEach((scheme, i) => {
    const x = i === 0 ? 26 : 660;
    text(ctx, `PLAYER ${i + 1} · ${i === 0 ? 'LARK' : 'ANVIL'}`, x, 677, 13, i === 0 ? PALETTE.coral : PALETTE.teal);
    const labels = [i === 0 ? 'A/D MOVE' : '\u2190/\u2192 MOVE', `${scheme.jump} JUMP`, `${scheme.guard} GUARD`,
      ...scheme.attacks.map((key, n) => `${key} ${MOVE_ORDER[n].toUpperCase()}`)];
    labels.forEach((label, n) => {
      const bx = x + n * 78;
      ctx.fillStyle = 'rgba(244,189,105,0.13)';
      ctx.fillRect(bx, 688, 72, 22);
      ctx.strokeStyle = 'rgba(244,189,105,0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, 688, 72, 22);
      text(ctx, label, bx + 36, 699, 11, PALETTE.paper, 'center');
    });
  });
}

export function drawHUD(ctx, match, hoverCard) {
  drawHealthPanel(ctx, match.fighters[0], 0);
  drawHealthPanel(ctx, match.fighters[1], 1);
  drawClock(ctx, match);
  drawMoveReadout(ctx, match.fighters[0], hoverCard, match.combat.status);
  drawMatchupNotes(ctx);
  drawControls(ctx);

  if (hoverCard >= 0) {
    const move = MOVES[MOVE_ORDER[hoverCard]];
    drawReachRuler(ctx, match.fighters[0], move, 0.75);
  }

  if (match.combat.banner.life > 0 && match.scene === 'fight') {
    const alpha = Math.min(1, match.combat.banner.life / 18);
    ctx.globalAlpha = alpha;
    text(ctx, match.combat.banner.text, 640, 152, 31, match.combat.banner.color, 'center');
    ctx.globalAlpha = 1;
  }
  if (match.combat.status && match.scene === 'menu') text(ctx, match.combat.status, 640, 632, 12, PALETTE.paper, 'center');
  if (match.paused) {
    drawDimOverlay(ctx);
    text(ctx, 'PAUSED · P TO RESUME', 640, 360, 40, PALETTE.paper, 'center');
  }
}

export function drawMenu(ctx) {
  drawDimOverlay(ctx);
  text(ctx, 'LARK & ANVIL', 640, 244, 78, PALETTE.paper, 'center', SANS);
  text(ctx, 'A LOCAL TWO-PLAYER DUEL AT THE SKYFORGE', 640, 310, 22, PALETTE.amber, 'center');
  text(ctx, 'Two fighters. One bridge. First to two rounds wins.', 640, 348, 16, PALETTE.dim, 'center');
  menuButtons().forEach((button) => {
    ctx.fillStyle = 'rgba(244,189,105,0.16)';
    ctx.fillRect(button.x, button.y, button.w, button.h);
    ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2;
    ctx.strokeRect(button.x, button.y, button.w, button.h);
    text(ctx, button.id === 'local' ? 'ENTER · LOCAL DUEL' : 'C · FIGHT THE CPU',
      button.x + button.w / 2, button.y + button.h / 2, 23, PALETTE.paper, 'center');
  });
  text(ctx, 'P1  A D MOVE · W JUMP · S GUARD · F G H J ATTACK', 640, 574, 15, PALETTE.coral, 'center');
  text(ctx, 'P2  ← → MOVE · ↑ JUMP · ↓ GUARD · 1 2 3 4 ATTACK', 640, 602, 15, PALETTE.teal, 'center');
  text(ctx, 'MOUSE · HOVER A MOVE CARD TO SEE ITS REACH', 640, 636, 13, PALETTE.dim, 'center');
}

export function drawMatchEnd(ctx, match) {
  panel(ctx, 320, 104, 640, 238, 'rgba(10,12,24,0.96)');
  const winner = match.winner ?? match.fighters[0];
  text(ctx, 'K.O.  ·  MATCH OVER', 640, 136, 16, PALETTE.amber, 'center');
  text(ctx, `${winner.info.name} WINS THE DUEL`, 640, 190, 47, winner.info.color, 'center', SANS);
  text(ctx, `SKYFORGE  ·  ${match.fighters[0].roundsWon} ROUNDS TO ${match.fighters[1].roundsWon}`, 640, 235, 18, PALETTE.paper, 'center');
  text(ctx, `BIGGEST STRIKE  ${Math.round(match.combat.biggest)} DAMAGE`, 640, 264, 14, PALETTE.dim, 'center');
  const button = rematchButton();
  ctx.fillStyle = 'rgba(244,189,105,0.2)';
  ctx.fillRect(button.x, button.y, button.w, button.h);
  ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2;
  ctx.strokeRect(button.x, button.y, button.w, button.h);
  text(ctx, 'REMATCH · ENTER / CLICK', 640, button.y + button.h / 2, 18, PALETTE.paper, 'center');
}
