// Photo poses for the screenshots. Each pose is produced by calling the same
// combat and HUD functions the game uses while playing; only the starting
// frame is set, and nothing in a screenshot is painted or composited outside
// the game's own renderer.

import { MOVES, VIEW } from './config.js';

export function prepareShot(match, name) {
  match.time = 900;
  match.chart = false;
  match.scene = 'fight';
  match.combat.shake = 0;
  match.fighters[0].reset(548, 74, 68);
  match.fighters[1].reset(740, 51, 42);
  match.fighters[0].roundsWon = 1;
  match.fighters[1].roundsWon = 0;
  match.fighters[0].facing = 1;
  match.fighters[1].facing = -1;
  match.round = 2;
  match.timeFrames = 8 * 60;

  if (name === 'duel') {
    match.fighters[0].attack = { id: 'heavy', frame: 14, connected: true };
    match.fighters[0].state = 'attack';
    match.fighters[1].state = 'hit';
    match.fighters[1].stun = 16;
    match.fighters[1].flash = 5;
    match.fighters[1].knockdown = 20;
    match.combat.onHit(match.fighters[1], MOVES.heavy, match.fighters[0], false);
    match.combat.banner = 'COUNTER HIT · CHAIN x2';
    match.combat.comboCount = 2;
    match.combat.note('CINDER · PUNISH');
    match.combat.particles.forEach((p) => { p.life = 22; });
  } else if (name === 'guard') {
    match.fighters[0].x = 548;
    match.fighters[1].x = 650;
    match.fighters[0].attack = { id: 'jab', frame: 6, connected: true };
    match.fighters[0].state = 'attack';
    match.fighters[1].guarding = true;
    match.fighters[1].state = 'guard';
    match.fighters[0].hp = 88;
    match.timeFrames = 1 * 60;
    match.combat.onBlock(match.fighters[1], MOVES.jab, match.fighters[0]);
    match.combat.banner = 'GUARD READ';
    match.combat.note('CINDER · JAB CHECK');
  } else if (name === 'victory') {
    match.scene = 'matchEnd';
    match.winner = match.fighters[0];
    match.fighters[0].hp = 17;
    match.fighters[1].hp = 0;
    match.fighters[0].roundsWon = 2;
    match.fighters[1].roundsWon = 0;
    match.fighters[1].state = 'ko';
    match.fighters[1].y = VIEW.ground + 10;
    match.biggestHit = 19;
    match.timeFrames = 4 * 60;
    match.combat.banner = 'K.O.';
    match.combat.burst(match.fighters[1].x, VIEW.ground - 80, '#ffd08a', 36, 8);
    match.combat.shake = 0;
  } else if (name === 'chart') {
    match.chart = true;
    match.combat.banner = '';
    match.combat.bannerTimer = 0;
  }
  return true;
}
