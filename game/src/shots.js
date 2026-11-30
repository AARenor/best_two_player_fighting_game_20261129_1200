// Four genuine in-game poses for browser screenshots. Only initial state is set;
// the ordinary stage, fighter, combat and HUD renderers draw every pixel.

import { MOVES, VIEW } from './config.js';

export function prepareShot(match, name) {
  match.time = 900; match.chart = false; match.scene = 'fight'; match.combat.shake = 0;
  match.fighters[0].reset(552, 74, 100); match.fighters[1].reset(736, 51, 72);
  match.fighters[0].roundsWon = 1; match.fighters[1].roundsWon = 0;
  match.fighters[0].facing = 1; match.fighters[1].facing = -1;
  match.round = 2; match.timeFrames = 14 * 60;

  if (name === 'duel') {
    match.fighters[0].attack = { id: 'heavy', frame: 14, connected: true };
    match.fighters[0].state = 'attack';
    match.fighters[1].state = 'hit'; match.fighters[1].stun = 16; match.fighters[1].flash = 5;
    match.fighters[1].knockdown = 20;
    match.combat.onHit(match.fighters[1], MOVES.heavy, match.fighters[0], false);
    match.combat.banner = 'CLEAVER COUNTER'; match.combat.comboCount = 2;
    match.combat.note('SOL · 148px PUNISH'); match.combat.particles.forEach((p) => { p.life = 22; });
  } else if (name === 'guard') {
    match.fighters[0].x = 552; match.fighters[1].x = 642;
    match.fighters[0].attack = { id: 'jab', frame: 6, connected: true }; match.fighters[0].state = 'attack';
    match.fighters[1].guarding = true; match.fighters[1].state = 'guard';
    match.fighters[0].hp = 88; match.timeFrames = 7 * 60;
    match.combat.onBlock(match.fighters[1], MOVES.jab, match.fighters[0]);
    match.combat.banner = 'GUARD READ'; match.combat.note('NYX · GUARD + BLADE = PARRY');
  } else if (name === 'burst') {
    match.fighters[0].x = 516; match.fighters[1].x = 764;
    match.fighters[0].hp = 62; match.fighters[1].hp = 38;
    match.fighters[0].meter = 0; match.fighters[1].meter = 86;
    match.fighters[0].attack = { id: 'rush', frame: 18, connected: true }; match.fighters[0].state = 'attack';
    match.fighters[1].state = 'hit'; match.fighters[1].stun = 24; match.fighters[1].flash = 6;
    match.combat.onHit(match.fighters[1], MOVES.rush, match.fighters[0], false);
    match.combat.banner = 'RIFT BREAK!'; match.combat.note('SOL · 100 FLUX · RIFT ARMOR');
    match.combat.particles.forEach((p) => { p.life = 25; });
  } else if (name === 'victory') {
    match.scene = 'matchEnd'; match.winner = match.fighters[0];
    match.fighters[0].hp = 17; match.fighters[1].hp = 0;
    match.fighters[0].roundsWon = 2; match.fighters[1].roundsWon = 0;
    match.fighters[1].state = 'ko'; match.fighters[1].y = VIEW.ground + 12;
    match.biggestHit = 29; match.timeFrames = 21 * 60; match.combat.banner = 'K.O.';
    match.combat.burst(match.fighters[1].x, VIEW.ground - 80, '#ffc96b', 36, 8);
  }
  return true;
}
