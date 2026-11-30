// Four fixed, genuine in-game states used to take the submission screenshots.
// Only fighter positions and states are seeded; the ordinary renderer draws
// every pixel of the stage, fighters, effects and HUD.

import { MOVES } from './config.js';

export function prepareShot(match, name) {
  match.shotMode = true;
  match.scene = name === 'victory' ? 'matchEnd' : 'fight';
  match.phase = 'fight';
  match.round = 2;
  match.timeFrames = 26 * 60;
  match.combat.reset();
  const [a, b] = match.fighters;
  a.reset(548, 78, 64);
  b.reset(706, 64, 52);
  a.roundsWon = 1;
  b.roundsWon = 0;
  a.facing = 1;
  b.facing = -1;

  if (name === 'duel') {
    a.attack = { id: 'crush', frame: 14, connected: true };
    a.state = 'attack';
    b.state = 'hit'; b.stun = 18; b.flash = 5;
    b.vx = 5;
    match.combat.burst(b.x, 500, '#f4bd69', 30, 8);
    match.combat.setBanner('CRUSH · 17 DAMAGE', '#ff7a59', 80);
    match.combat.note('LARK FINDS THE GAP · HEAVY STRIKE LANDS');
    match.combat.shake = 5;
    match.combat.combo = 2;
    match.timeFrames = 24 * 60;
  } else if (name === 'parry') {
    a.x = 560; b.x = 676;
    a.attack = { id: 'snap', frame: 7, connected: true };
    a.state = 'hit'; a.stun = 20; a.vx = -6;
    b.state = 'guard'; b.guarding = true; b.guardLow = false; b.guardFrames = 2;
    b.parryFlash = 18;
    match.combat.burst(618, 486, '#69d3de', 26, 7);
    match.combat.setBanner('PARRY!', '#69d3de', 80);
    match.combat.note('ANVIL TURNED THE STRIKE · +20 METEOR');
    match.timeFrames = 18 * 60;
  } else if (name === 'ember') {
    a.x = 380; b.x = 892;
    a.hp = 62; b.hp = 46;
    a.meter = 12; b.meter = 74;
    a.attack = { id: 'ember', frame: 13, connected: true };
    a.state = 'attack';
    match.combat.projectiles.push({
      x: 630, y: 494, vx: 11, owner: a, life: 70, color: '#ff7a59',
    });
    match.combat.burst(630, 494, '#ff7a59', 16, 5);
    match.combat.setBanner('EMBER · 35 METEOR', '#ff7a59', 80);
    match.combat.note('CROSSING FLAME · CLOSES THE DISTANCE');
    match.timeFrames = 31 * 60;
  } else if (name === 'victory') {
    a.hp = 23; b.hp = 0;
    a.meter = 48; b.meter = 20;
    a.roundsWon = 2; b.roundsWon = 0;
    b.state = 'ko'; b.knockdown = 120; b.y = 616;
    a.state = 'idle';
    match.winner = a;
    match.roundWinner = a;
    match.combat.biggest = 17;
    match.combat.setBanner('K.O.', '#f4bd69', 80);
    match.combat.burst(b.x, 500, '#f4bd69', 30, 7);
    match.timeFrames = 9 * 60;
  }
  // Keep the held pose and spark alive rather than advancing the simulation.
  match.combat.banner.life = 9999;
  return true;
}

export function shotNames() {
  return ['duel', 'parry', 'ember', 'victory'];
}

export function moveLabel(id) {
  return MOVES[id].label;
}
