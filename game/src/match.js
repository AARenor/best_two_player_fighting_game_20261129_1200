// Match flow: local versus or sparring, best-of-three rounds, timer, winner,
// mouse menus, hit-stop and the stage → fighters → effects → HUD render order.

import { COLORS, FIGHTERS, ROUND_SECONDS, ROUNDS_TO_WIN, VIEW } from './config.js';
import { Input } from './input.js';
import { SparringBrain } from './ai.js';
import { Fighter } from './fighter.js';
import { CombatDirector } from './combat.js';
import { drawStage } from './stage.js';
import { drawCombatEffects, drawFighter, drawReachMarker } from './art.js';
import { drawBannerCentre, drawFightHud, drawTitleScreen, drawTrainingChart, drawVictoryScreen } from './hud.js';

export class Match {
  constructor(synth = null) {
    this.synth = synth;
    this.fighters = [new Fighter(FIGHTERS.sol, 0), new Fighter(FIGHTERS.nyx, 1)];
    this.combat = new CombatDirector(synth); this.brain = new SparringBrain();
    this.scene = 'title'; this.mode = 'versus'; this.round = 1;
    this.timeFrames = 0; this.transition = 0; this.winner = null;
    this.biggestHit = 0; this.chart = false; this.time = 0; this.lastInputs = [null, null];
  }

  start(mode = this.mode) {
    this.mode = mode; this.round = 1; this.winner = null; this.biggestHit = 0;
    this.fighters.forEach((fighter) => { fighter.roundsWon = 0; });
    this.combat = new CombatDirector(this.synth); this.brain = new SparringBrain();
    this.synth?.unlock(); this.synth?.ui(); this.setupRound();
  }

  setupRound() {
    this.fighters[0].reset(405, 100, 0); this.fighters[1].reset(875, 100, 0);
    this.timeFrames = 0; this.transition = 0; this.scene = 'fight';
    this.combat.announce(`ROUND ${this.round} · FIGHT!`, 78);
    this.combat.note(`ROUND ${this.round} BEGIN`);
  }

  onHit(defender, move, attacker, combo, armored) {
    this.biggestHit = Math.max(this.biggestHit, armored ? Math.ceil(move.damage * 0.55) : move.damage);
    this.combat.onHit(defender, move, attacker, combo, armored);
  }
  onBlock(defender, move) { this.combat.onBlock(defender, move); }
  onJump(fighter) { this.combat.onJump(fighter); }

  handleClicks() {
    for (const click of Input.consumeClicks()) {
      if (this.chart) { this.chart = false; continue; }
      if (this.scene === 'title') {
        if (click.x >= 422 && click.x <= 626 && click.y >= 478 && click.y <= 545) this.start('solo');
        else if (click.x >= 654 && click.x <= 858 && click.y >= 478 && click.y <= 545) this.start('versus');
      } else if (this.scene === 'matchEnd') {
        if (click.x >= 498 && click.x <= 782 && click.y >= 424 && click.y <= 491) this.start(this.mode);
      }
    }
  }

  step() {
    this.time += 1; this.handleClicks();
    if (Input.pressed('sound') && this.synth) { this.synth.enabled = !this.synth.enabled; this.synth.unlock(); this.synth.ui(); }
    if (Input.pressed('chart')) { this.chart = !this.chart; this.synth?.ui(); return; }
    if (this.chart) return;
    if (this.scene === 'title') { if (Input.pressed('confirm')) this.start(this.mode); return; }
    if (this.scene === 'matchEnd') { if (Input.pressed('confirm') || Input.pressed('rematch')) this.start(this.mode); return; }
    if (this.scene === 'roundEnd') {
      this.transition -= 1; this.combat.update();
      if (this.transition <= 0) {
        if (this.winner) this.scene = 'matchEnd';
        else { this.round += 1; this.setupRound(); }
      }
      return;
    }

    this.timeFrames += 1;
    if (this.combat.hitstop > 0) { this.combat.update(); return; }
    const p1 = Input.readFighterInput(0);
    const p2 = this.mode === 'solo' ? this.brain.decide(this.fighters[1], this.fighters[0]) : Input.readFighterInput(1);
    this.lastInputs = [p1, p2];
    this.fighters[0].update(p1, this.fighters[1], this);
    this.fighters[1].update(p2, this.fighters[0], this);
    this.combat.resolve(this.fighters); this.combat.update();
    this.fighters[0].separateFrom(this.fighters[1]);
    if (!this.fighters[0].alive || !this.fighters[1].alive || this.timeFrames >= ROUND_SECONDS * 60) this.finishRound();
  }

  finishRound() {
    let victor;
    if (!this.fighters[0].alive) victor = this.fighters[1];
    else if (!this.fighters[1].alive) victor = this.fighters[0];
    else victor = this.fighters[0].hp === this.fighters[1].hp ? this.fighters[0] : this.fighters[0].hp > this.fighters[1].hp ? this.fighters[0] : this.fighters[1];
    victor.roundsWon += 1;
    this.winner = victor.roundsWon >= ROUNDS_TO_WIN ? victor : null;
    this.scene = 'roundEnd'; this.transition = this.winner ? 180 : 135;
    this.combat.announce(this.timeFrames >= ROUND_SECONDS * 60 && this.fighters.every((f) => f.alive) ? 'TIME · ROUND WON' : 'K.O.', 150);
    this.combat.burst(victor.x, VIEW.ground - 90, victor.def.light, 42, 10);
    this.combat.note(`${victor.def.name} TAKES ROUND ${this.round}`);
    this.synth?.hit(true);
  }

  render(ctx) {
    ctx.save();
    const shake = this.combat.shake;
    if (shake > 0.4) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawStage(ctx, this.time);
    if (this.scene !== 'title') {
      for (const fighter of this.fighters) if (fighter.y < VIEW.ground - 4 && fighter.side === 1) drawFighter(ctx, fighter, this.time);
      for (const fighter of this.fighters) if (fighter.y >= VIEW.ground - 4 || fighter.side === 0) drawFighter(ctx, fighter, this.time);
      drawReachMarker(ctx, this.fighters[0]); drawReachMarker(ctx, this.fighters[1]);
      drawCombatEffects(ctx, this.combat); drawFightHud(ctx, this);
      if (this.scene === 'fight' && this.combat.bannerTimer > 0) drawBannerCentre(ctx, this.combat.banner, '', COLORS.gold);
      if (this.scene === 'roundEnd') drawBannerCentre(ctx, this.combat.banner, `SOL ${this.fighters[0].roundsWon}  —  ${this.fighters[1].roundsWon} NYX`, this.winner ? COLORS.gold : COLORS.cream);
      if (this.scene === 'matchEnd') drawVictoryScreen(ctx, this);
    } else {
      drawFighter(ctx, this.fighters[0], this.time); drawFighter(ctx, this.fighters[1], this.time);
      drawTitleScreen(ctx, this.time);
    }
    if (this.chart) drawTrainingChart(ctx);
    ctx.restore();
  }
}
