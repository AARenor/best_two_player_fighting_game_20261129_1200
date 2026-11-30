// Original vector art for the two duellists and their effects. Everything is
// drawn from paths and gradients in canvas, so no image asset is needed.

import { MOVES, PALETTE, VIEW } from './config.js';

function shape(ctx, points, fill, stroke = '#0a0c18', width = 4) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = '#0a0c18';
  ctx.lineWidth = width + 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function poseOf(fighter) {
  const state = fighter.state;
  const phase = fighter.anim;
  if (state === 'ko') return { lean: -1.15, crouch: 20, arm: 0.2, leg: 0.6 };
  if (state === 'hit') return { lean: -0.28, crouch: 6, arm: -0.6, leg: 0.25 };
  if (state === 'guard') return { lean: 0.08, crouch: 14, arm: 0.95, leg: 0.1 };
  if (state === 'block') return { lean: -0.12, crouch: 10, arm: 1.05, leg: 0.1 };
  if (state === 'jump') return { lean: 0.05, crouch: -6, arm: 0.45, leg: 0.8 };
  if (state === 'walk') {
    const swing = Math.sin(phase * 0.22) * 0.5;
    return { lean: 0.07, crouch: 0, arm: -swing, leg: swing };
  }
  if (state === 'attack') {
    const move = MOVES[fighter.attack.id];
    const progress = Math.min(1, fighter.attack.frame / Math.max(1, move.startup));
    const striking = fighter.attack.frame >= move.startup - 2
      && fighter.attack.frame < move.startup + move.active + 3;
    return {
      lean: striking ? 0.24 : -0.16 * progress,
      crouch: move.low ? 26 : 0,
      arm: striking ? 1.35 : -0.55 * progress,
      leg: move.low ? 0.85 : striking ? -0.3 : 0.1,
      move,
      striking,
    };
  }
  return { lean: Math.sin(phase * 0.07) * 0.015, crouch: 0, arm: 0.05, leg: 0 };
}

function drawLark(ctx, fighter, pose) {
  const c = fighter.info.color;
  const a = fighter.info.accent;
  const hop = fighter.grounded ? Math.sin(fighter.anim * 0.09) * 1.5 : 0;
  ctx.save();
  ctx.translate(0, -pose.crouch + hop);
  ctx.rotate(pose.lean);

  // Trailing ribbon: motion and attack both throw it behind the dancer.
  const ribbon = Math.max(-34, Math.min(38, fighter.vx * 5 + (pose.striking ? 30 : 0)));
  shape(ctx, [[-12, -150], [-54 - ribbon, -158 + Math.sin(fighter.anim * 0.1) * 8],
    [-46 - ribbon, -139], [-8, -131]], a, null);
  shape(ctx, [[-8, -136], [-40 - ribbon * 0.6, -122], [-32 - ribbon * 0.5, -108], [2, -122]], c, null);

  // Back leg, front leg and light greaves.
  limb(ctx, -6, -78, -12 + pose.leg * 22, -32, 12, '#4b2c39');
  limb(ctx, -12 + pose.leg * 22, -32, -16 + pose.leg * 30, -3, 10, '#2b1b2a');
  limb(ctx, 8, -78, 14 - pose.leg * 18, -34, 13, '#633b43');
  limb(ctx, 14 - pose.leg * 18, -34, 20 - pose.leg * 20, -3, 10, '#2b1b2a');

  // Slim torso with crossing chest strap.
  shape(ctx, [[-20, -148], [18, -151], [24, -92], [10, -72], [-16, -76], [-24, -104]], c);
  shape(ctx, [[-19, -140], [16, -132], [18, -121], [-18, -128]], '#ffd7a1', null);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -144); ctx.lineTo(18, -104); ctx.stroke();

  // Rear arm and the forward striking arm with its hook-blade.
  const shoulderX = 14;
  const handX = 20 + pose.arm * 54;
  const handY = -122 + (pose.striking ? -18 : 0) + (pose.move?.low ? 52 : 0);
  limb(ctx, -12, -139, -25 - pose.arm * 22, -112, 10, '#dc624d');
  limb(ctx, shoulderX, -139, handX, handY, 11, '#ff9b70');
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(pose.striking ? -0.7 : 0.25);
  shape(ctx, [[0, -7], [32, -13], [46, -3], [33, 6], [2, 8]], PALETTE.amber, PALETTE.ink, 3);
  shape(ctx, [[36, -10], [59, -26], [51, -3], [60, 12], [38, 4]], '#ffe1a9', PALETTE.ink, 2);
  ctx.restore();

  // Bird mask: long beak, one bright eye, short crest.
  shape(ctx, [[-4, -184], [22, -188], [30, -172], [13, -157], [-10, -162]], '#f6e8cf');
  shape(ctx, [[24, -177], [56, -170], [27, -164]], PALETTE.amber, PALETTE.ink, 3);
  shape(ctx, [[-4, -185], [4, -207], [11, -185]], '#e05b4c', PALETTE.ink, 3);
  glow(ctx, 17, -174, 9, '#ffd28a');
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(17, -174, 3.2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawAnvil(ctx, fighter, pose) {
  const c = fighter.info.color;
  const a = fighter.info.accent;
  const hop = fighter.grounded ? Math.sin(fighter.anim * 0.07) * 1 : 0;
  ctx.save();
  ctx.translate(0, -pose.crouch + hop);
  ctx.rotate(pose.lean);

  // Heavy legs with broad plates.
  limb(ctx, -22, -92, -28 + pose.leg * 16, -34, 22, '#37515d');
  limb(ctx, -28 + pose.leg * 16, -34, -32 + pose.leg * 20, -2, 20, '#1d3540');
  limb(ctx, 20, -92, 25 - pose.leg * 12, -34, 22, '#456674');
  limb(ctx, 25 - pose.leg * 12, -34, 30 - pose.leg * 16, -2, 20, '#203d49');

  // Wide armoured torso and belt of chain links.
  shape(ctx, [[-52, -176], [50, -176], [62, -104], [42, -84], [-44, -84], [-64, -108]], c);
  shape(ctx, [[-48, -166], [46, -166], [50, -138], [-50, -138]], '#7d99a5', PALETTE.ink, 3);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -166); ctx.lineTo(0, -90); ctx.stroke();
  shape(ctx, [[-48, -102], [48, -102], [45, -88], [-45, -88]], '#b58b52', PALETTE.ink, 3);
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 13, -95, 2.6, 0, 7);
    ctx.fillStyle = '#e5bd7a'; ctx.fill();
  }

  // Shoulder plates and the enormous gauntlet that lands Crush.
  shape(ctx, [[-66, -180], [-32, -190], [-22, -156], [-58, -146]], a, PALETTE.ink, 4);
  shape(ctx, [[30, -190], [66, -178], [60, -146], [24, -156]], '#b7d4d9', PALETTE.ink, 4);
  const handX = 42 + pose.arm * 52;
  const handY = -143 + (pose.striking ? -12 : 0) + (pose.move?.low ? 46 : 0);
  limb(ctx, 42, -154, handX, handY, 20, '#5b8792');
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(pose.striking ? 0.45 : -0.1);
  shape(ctx, [[-16, -24], [22, -28], [38, -6], [24, 24], [-18, 20]], '#88b6c0', PALETTE.ink, 4);
  shape(ctx, [[20, -20], [46, -12], [46, 12], [20, 18]], '#d8ecee', PALETTE.ink, 3);
  ctx.restore();
  limb(ctx, -42, -156, -58 - pose.arm * 18, -116, 16, '#4d7480');

  // Squared helm, one slit of light.
  shape(ctx, [[-34, -218], [34, -218], [42, -186], [24, -172], [-24, -172], [-42, -186]], '#84a6b0');
  shape(ctx, [[-30, -203], [30, -203], [30, -190], [-30, -190]], PALETTE.ink, null);
  glow(ctx, 12, -196, 16, '#8de7f1');
  ctx.fillStyle = '#c9fbff';
  ctx.fillRect(4, -199, 18, 5);
  shape(ctx, [[-6, -218], [6, -218], [10, -238], [-10, -238]], '#b58b52', PALETTE.ink, 3);
  ctx.restore();
}

export function drawFighter(ctx, fighter) {
  const pose = poseOf(fighter);
  const hurt = fighter.flash > 0 && fighter.flash % 2 === 0;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing, 1);

  // Ground shadow and a soft rim light keep the silhouette separate.
  ctx.fillStyle = 'rgba(4,6,14,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, -2, fighter.index === 0 ? 42 : 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (fighter.parryFlash > 0) glow(ctx, 0, -110, 100, 'rgba(105,211,222,0.45)');
  if (pose.striking) glow(ctx, 54, -120, 70, `${fighter.info.color}55`);

  ctx.globalAlpha = hurt ? 0.65 : 1;
  if (fighter.index === 0) drawLark(ctx, fighter, pose);
  else drawAnvil(ctx, fighter, pose);
  ctx.globalAlpha = 1;
  ctx.restore();
}

// A ground ruler that makes each attack's reach explicit during play.
export function drawReachRuler(ctx, fighter, move, alpha = 1) {
  if (!move) return;
  const origin = fighter.x + fighter.facing * 28;
  const end = fighter.x + fighter.facing * move.reach;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = move.projectile ? PALETTE.teal : PALETTE.amber;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(origin, VIEW.ground + 10);
  ctx.lineTo(end, VIEW.ground + 10);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i <= 4; i += 1) {
    const x = origin + ((end - origin) * i) / 4;
    ctx.fillRect(x - 1, VIEW.ground + 5, 2, 10);
  }
  ctx.font = 'bold 15px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${move.label} ${move.reach}px`, (origin + end) / 2, VIEW.ground + 39);
  ctx.restore();
}

export function drawProjectiles(ctx, projectiles) {
  for (const shot of projectiles) {
    glow(ctx, shot.x, shot.y, 48, shot.color);
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.scale(Math.sign(shot.vx), 1);
    shape(ctx, [[-30, -8], [-8, -22], [24, -12], [38, 0], [20, 14], [-12, 20]], shot.color, PALETTE.ink, 3);
    shape(ctx, [[-4, -7], [18, -5], [26, 0], [14, 6], [-6, 6]], '#fff1c9', null);
    ctx.restore();
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.min(1, p.life / 10);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawImpactStar(ctx, x, y, color, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 10 * scale, Math.sin(angle) * 10 * scale);
    ctx.lineTo(Math.cos(angle) * 32 * scale, Math.sin(angle) * 32 * scale);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff6e5';
  ctx.beginPath(); ctx.arc(0, 0, 9 * scale, 0, 7); ctx.fill();
  ctx.restore();
}
