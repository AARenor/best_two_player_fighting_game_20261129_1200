// Original cel-shaded vector fighters and impact effects. SOL is broad, angular
// and coral; NYX is tall, teal and crescent-crowned. Everything is drawn here.

import { COLORS, MOVES, VIEW } from './config.js';

const OUTLINE = '#0a1020';
const FONT = '"Arial Black", "Helvetica Neue", system-ui, sans-serif';

function polygon(ctx, points, fill, stroke = OUTLINE, width = 3) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = width + 5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function slashArc(ctx, fighter, move, progress, color) {
  const active = fighter.activeAttackId === move.id;
  ctx.save();
  ctx.globalAlpha = active ? 0.5 : 0.2;
  ctx.strokeStyle = color;
  ctx.lineWidth = active ? 17 : 5;
  ctx.beginPath();
  ctx.arc(18, -83, move.reach * 0.74, -1.2 + progress * 0.5, 0.5 + progress * 1.3);
  ctx.stroke();
  ctx.globalAlpha = active ? 0.18 : 0.06;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(18, -83);
  ctx.arc(18, -83, move.reach * 0.82, -1.2 + progress * 0.5, 0.5 + progress * 1.3);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawFighter(ctx, fighter, time) {
  const { def } = fighter;
  const sol = def.id === 'sol';
  const attack = fighter.activeAttackId;
  const attacking = fighter.attack?.id;
  const move = attacking ? MOVES[attacking] : null;
  const bob = fighter.grounded && !fighter.attack ? Math.sin(fighter.animTime * 0.14) * 2 : 0;
  const walk = fighter.state === 'walk' ? Math.sin(fighter.animTime * 0.3) * 10 : 2;
  const attackProgress = move ? fighter.attack.frame / (move.startup + move.active + move.recovery) : 0;
  const lean = fighter.state === 'hit' ? -0.12 : attacking === 'rush' ? 0.18 : 0;
  const scale = sol ? 1.58 : 1.62;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath(); ctx.ellipse(fighter.x, VIEW.ground + 10, sol ? 57 : 43, 12, 0, 0, Math.PI * 2); ctx.fill();
  if (fighter.meter >= 100 && fighter.alive) {
    glow(ctx, fighter.x, fighter.y - 90, 94, sol ? 'rgba(255,155,95,0.18)' : 'rgba(102,224,204,0.18)');
  }
  ctx.restore();

  ctx.save();
  ctx.translate(fighter.x, fighter.y + bob);
  ctx.scale(fighter.facing * scale, scale);
  ctx.rotate(lean + (fighter.state === 'ko' ? -0.92 : 0));

  // NYX's split streamers are a readable rear silhouette in every pose.
  if (!sol) {
    const sway = Math.sin(fighter.animTime * 0.09) * 7;
    polygon(ctx, [[-12,-112],[-34,-94],[-53-sway,-48],[-37,-55],[-27,-35],[-12,-68]], '#347781', OUTLINE, 3);
    polygon(ctx, [[-8,-103],[-31,-82],[-38-sway,-20],[-24,-31],[-15,-65]], def.main, OUTLINE, 2);
  }

  limb(ctx, -7, -51, -17 - walk, -5, sol ? 15 : 12, sol ? '#92374a' : '#285a70');
  limb(ctx, 8, -51, 18 + walk, -5, sol ? 15 : 12, sol ? '#bc4853' : '#347b82');
  polygon(ctx, [[-24-walk,-9],[-8-walk,-9],[-4,-2],[-28,-2]], def.dark, OUTLINE, 3);
  polygon(ctx, [[8+walk,-9],[27+walk,-9],[31,-2],[5,-2]], def.dark, OUTLINE, 3);

  if (sol) {
    // Wide solar pauldrons and a blunt armoured torso.
    polygon(ctx, [[-17,-111],[18,-111],[31,-69],[18,-43],[-20,-47],[-31,-75]], def.dark, OUTLINE, 4);
    polygon(ctx, [[-10,-107],[15,-104],[21,-64],[7,-47],[-12,-61]], def.main, OUTLINE, 3);
    polygon(ctx, [[-17,-111],[-45,-101],[-53,-82],[-27,-82],[-8,-97]], '#ff9771', OUTLINE, 4);
    polygon(ctx, [[12,-110],[39,-106],[53,-86],[28,-80],[7,-96]], '#d44d58', OUTLINE, 4);
    polygon(ctx, [[-18,-96],[-45,-76],[-39,-25],[-13,-43],[-4,-67]], '#9e3147', OUTLINE, 3);
    polygon(ctx, [[-18,-99],[-39,-77],[-34,-38],[-21,-44]], '#d45358', null);
    polygon(ctx, [[-10,-115],[1,-133],[18,-117],[12,-104]], def.light, OUTLINE, 3);
    polygon(ctx, [[-2,-132],[17,-124],[8,-111],[-7,-119]], '#fff0c9', OUTLINE, 2);
  } else {
    // Narrow dusk armour, long head fins and a crescent diadem.
    polygon(ctx, [[-15,-113],[15,-113],[24,-70],[13,-43],[-16,-46],[-25,-73]], def.dark, OUTLINE, 4);
    polygon(ctx, [[-9,-108],[10,-104],[14,-64],[3,-46],[-12,-64]], '#3c9c94', OUTLINE, 3);
    polygon(ctx, [[-13,-110],[-30,-94],[-22,-63],[-8,-79]], '#275e74', OUTLINE, 3);
    polygon(ctx, [[-13,-113],[-25,-145],[-8,-132],[2,-145],[14,-119]], def.main, OUTLINE, 3);
    polygon(ctx, [[-18,-126],[-33,-151],[-12,-145]], def.light, OUTLINE, 2);
    polygon(ctx, [[6,-132],[27,-151],[22,-126]], def.light, OUTLINE, 2);
    polygon(ctx, [[-4,-125],[11,-125],[16,-110],[-8,-108]], '#163549', OUTLINE, 2);
  }

  // Bright visor survives contact-sheet downscaling.
  ctx.fillStyle = '#111a2d';
  ctx.beginPath(); ctx.ellipse(3, -112, sol ? 13 : 11, sol ? 10 : 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = def.light; ctx.fillRect(1, -115, sol ? 17 : 15, 4);
  ctx.fillStyle = def.main; ctx.fillRect(-11, -105, 7, 4);

  const pose = fighter.guarding ? 'guard' : attacking ?? 'idle';
  if (pose === 'jab') {
    slashArc(ctx, fighter, move, attackProgress, move.tint);
    limb(ctx, 16, -91, 72, -83, sol ? 9 : 7, def.light);
    polygon(ctx, [[70,-89],[91,-84],[99,-78],[74,-77]], def.light, OUTLINE, 2);
  } else if (pose === 'heavy' || pose === 'air') {
    slashArc(ctx, fighter, move, attackProgress, move.tint);
    limb(ctx, 15, -94, 49, -113, sol ? 10 : 8, def.light);
    ctx.save();
    ctx.translate(48, -112);
    ctx.rotate(-1.1 + attackProgress * 2.1);
    if (sol) polygon(ctx, [[0,-8],[37,-15],[80,-6],[86,7],[39,13],[0,8]], '#ffdda6', OUTLINE, 4);
    else polygon(ctx, [[0,-6],[31,-12],[67,-3],[73,8],[30,11],[0,6]], def.light, OUTLINE, 3);
    ctx.restore();
  } else if (pose === 'rush') {
    slashArc(ctx, fighter, move, attackProgress, move.tint);
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(216,184,255,${0.6 - i * 0.12})`;
      ctx.lineWidth = 7 - i;
      ctx.beginPath(); ctx.moveTo(-84 - i * 19, -34 - i * 17); ctx.lineTo(-20, -57 - i * 10); ctx.stroke();
    }
    limb(ctx, 16, -93, 87, -79, 10, def.light);
    glow(ctx, 94, -79, 38, 'rgba(216,184,255,0.8)');
    polygon(ctx, [[80,-94],[112,-81],[96,-61],[73,-69]], move.tint, '#fff5df', 3);
  } else if (pose === 'counter') {
    limb(ctx, 14, -92, 63, -78, 8, def.light);
    glow(ctx, 68, -78, 26, 'rgba(198,255,240,0.5)');
  } else if (pose === 'guard') {
    limb(ctx, 12, -91, 39, -98, 8, def.light);
    ctx.save();
    ctx.globalAlpha = 0.9;
    const shield = ctx.createLinearGradient(25, -124, 70, -30);
    shield.addColorStop(0, '#d8fff5'); shield.addColorStop(0.5, '#64dfd1'); shield.addColorStop(1, '#397f9a');
    polygon(ctx, [[27,-126],[59,-110],[70,-78],[49,-39],[28,-58],[22,-94]], shield, '#c6fff0', 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30,-117); ctx.lineTo(52,-100); ctx.lineTo(58,-77); ctx.lineTo(45,-48); ctx.stroke();
    ctx.restore();
  } else {
    limb(ctx, 14, -92, sol ? 37 : 30, -62, sol ? 9 : 7, def.light);
    limb(ctx, -10, -92, -24, -61, 8, def.main);
    ctx.save();
    ctx.translate(sol ? 29 : 24, -56);
    ctx.rotate(sol ? -0.42 : -0.18);
    if (sol) {
      ctx.strokeStyle = '#ffe2ad'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, -65); ctx.stroke();
      polygon(ctx, [[4,-65],[24,-81],[42,-67],[32,-46],[7,-48]], def.light, OUTLINE, 3);
    } else {
      ctx.strokeStyle = '#9de8db'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -128); ctx.stroke();
      ctx.strokeStyle = def.light; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, -129, 23, -1.3, 1.5); ctx.stroke();
      polygon(ctx, [[-2,-127],[-17,-147],[-25,-128],[-8,-119]], def.light, OUTLINE, 2);
    }
    ctx.restore();
  }

  if (fighter.flash > 0) {
    ctx.globalAlpha = fighter.flash / 7;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -79, sol ? 37 : 28, 65, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // State badge stays attached to the fighter, making startup/recovery readable.
  if (fighter.attack && fighter.alive) {
    const f = fighter.attack.frame;
    const active = f >= move.startup && f < move.startup + move.active;
    const phase = f < move.startup ? `STARTUP ${f + 1}/${move.startup}` : active ? 'ACTIVE HITBOX' : `RECOVERY ${f - move.startup - move.active + 1}/${move.recovery}`;
    ctx.save();
    ctx.font = `700 12px ${FONT}`;
    ctx.textAlign = 'center';
    const w = ctx.measureText(phase).width + 22;
    ctx.fillStyle = active ? move.tint : 'rgba(8,13,28,0.88)';
    ctx.fillRect(fighter.x - w / 2, fighter.y - 246, w, 23);
    ctx.fillStyle = active ? OUTLINE : move.tint;
    ctx.fillText(phase, fighter.x, fighter.y - 230);
    ctx.restore();
  }
}

// The game itself shows the selected move's exact reach and frame economy.
export function drawReachMarker(ctx, fighter) {
  const id = fighter.activeAttackId || fighter.attack?.id;
  if (!id) return;
  const move = MOVES[id];
  const y = VIEW.ground + 25;
  const end = fighter.x + fighter.facing * move.reach;
  const middle = (fighter.x + end) / 2;
  ctx.save();
  ctx.strokeStyle = move.tint;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.moveTo(fighter.x, y); ctx.lineTo(end, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(end - fighter.facing * 9, y - 6); ctx.lineTo(end, y); ctx.lineTo(end - fighter.facing * 9, y + 6); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'center';
  const text = `${move.short} · ${move.reach}px · ${move.startup}f START / ${move.recovery}f REC`;
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = 'rgba(8,13,28,0.94)';
  ctx.fillRect(middle - w / 2, y - 13, w, 23);
  ctx.fillStyle = move.tint;
  ctx.fillText(text, middle, y + 3);
  ctx.restore();
}

export function drawCombatEffects(ctx, combat) {
  if (combat.impact?.life > 0) {
    const hit = combat.impact;
    const strength = hit.life / 14;
    ctx.save();
    ctx.translate(hit.x, hit.y);
    glow(ctx, 0, 0, 105 * hit.size, hit.color + '88');
    ctx.globalAlpha = strength;
    ctx.strokeStyle = hit.color;
    ctx.lineWidth = 8 * hit.size;
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + 0.13;
      ctx.beginPath(); ctx.moveTo(Math.cos(angle) * 14, Math.sin(angle) * 14);
      ctx.lineTo(Math.cos(angle) * 64 * hit.size, Math.sin(angle) * 64 * hit.size); ctx.stroke();
    }
    polygon(ctx, [[0,-25],[12,-9],[27,0],[12,10],[0,27],[-10,10],[-27,0],[-10,-10]], '#fff8e6', null);
    ctx.restore();
  }
  for (const ring of combat.rings) {
    ctx.globalAlpha = Math.min(1, ring.life / 18);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width || 5;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of combat.particles) {
    ctx.globalAlpha = Math.min(1, p.life / 12);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.width + 2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.stroke();
  }
  for (const label of combat.labels) {
    ctx.globalAlpha = Math.min(1, label.life / 20);
    ctx.font = `900 ${label.size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.strokeText(label.text, label.x, label.y);
    ctx.fillStyle = label.color; ctx.fillText(label.text, label.x, label.y);
  }
  ctx.globalAlpha = 1;
}
