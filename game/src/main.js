// Boot and render loop. A fixed 60 Hz simulation keeps inputs, hitstop and
// round timing stable; rendering is a single canvas pass per animation frame.

import { Match } from './match.js';
import { InputHub } from './input.js';
import { GameSound } from './sound.js';
import { prepareShot } from './shots.js';
import { drawStage } from './stage.js';
import { drawFighter, drawImpactStar, drawParticles, drawProjectiles, drawReachRuler } from './art.js';
import { MOVES, VIEW } from './config.js';
import { drawHUD, drawMatchEnd, drawMenu, updateMouse } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const input = new InputHub(canvas);
const match = new Match(input, new GameSound());
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) {
  prepareShot(match, shot);
  document.title = `Lark & Anvil - ${shot}`;
}
if (params.get('demo') === '1') {
  match.startMatch(false);
  match.demo = true;
}
window.__match = match;

function render() {
  const time = match.shotMode ? 900 : performance.now() / 16.667;
  const hoverCard = match.shotMode ? -1 : updateMouse(match);
  ctx.fillStyle = '#0a0c18';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStage(ctx, time, match.combat.shake);

  if (match.scene === 'fight' || match.scene === 'roundEnd' || match.scene === 'matchEnd') {
    if (match.fighters[1].activeMove() && match.shotMode) {
      drawReachRuler(ctx, match.fighters[1], match.fighters[1].activeMove(), 0.7);
    }
    const activeMove = match.fighters[0].activeMove();
    if (activeMove && match.shotMode) drawReachRuler(ctx, match.fighters[0], activeMove, 0.95);
    drawProjectiles(ctx, match.combat.projectiles);
    match.fighters.forEach((fighter) => drawFighter(ctx, fighter));
    drawParticles(ctx, match.combat.particles);
    if (match.combat.star && match.combat.star.life > 0) {
      drawImpactStar(ctx, match.combat.star.x, match.combat.star.y,
        match.combat.star.color, Math.min(1.4, match.combat.star.life / 10));
    }
    drawHUD(ctx, match, hoverCard);
    if (match.scene === 'matchEnd') drawMatchEnd(ctx, match);
  } else {
    drawMenu(ctx);
  }
}


let last = performance.now();
let accumulator = 0;
function frame(now) {
  const delta = Math.min(100, now - last);
  last = now;
  accumulator += delta;
  let steps = 0;
  while (accumulator >= 1000 / 60 && steps < 5) {
    match.step();
    accumulator -= 1000 / 60;
    steps += 1;
  }
  render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
