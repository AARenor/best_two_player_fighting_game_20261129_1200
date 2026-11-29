// Vector fighter art and impact effects. Cinder is a narrow ember silhouette
// with a curved blade and trailing cloak; Tide is a broad rain-cloaked figure
// with a long polearm. No sprites, no external images, no borrowed designs.

import { MOVES, VIEW } from './config.js';

function polygon(ctx, points, fill, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = '#131827';
  ctx.lineWidth = width + 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function swingArc(ctx, reach, tint, progress) {
  const start = -1.0 + progress * 1.9;
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(16, -78);
  ctx.arc(16, -78, reach, start - 0.8, start + 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = tint;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(16, -78, reach, start - 0.5, start + 0.1); ctx.stroke();
  ctx.restore();
}

export function drawFighter(ctx, fighter, time) {
  const { def } = fighter;
  const attack = fighter.activeAttackId;
  const move = attack ? MOVES[attack] : null;
  const isEmber = def.id === 'ember';
  const bob = fighter.grounded ? Math.sin(fighter.animTime * 0.13) * 2.5 : 0;
  const walkPhase = Math.sin(fighter.animTime * 0.28);
  const hitLean = fighter.state === 'hit' ? -11 : 0;
  const koRotation = fighter.state === 'ko' ? -0.85 : 0;

  // Contact shadow stays on the deck while the body is enlarged for readability.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, VIEW.ground + 8, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(fighter.x, VIEW.ground + (fighter.y - VIEW.ground) * 0.62);
  ctx.scale(fighter.facing * 1.45, 1.45);

  ctx.translate(hitLean, bob);
  ctx.rotate(koRotation);
  const legSwing = fighter.state === 'walk' ? walkPhase * 9 : fighter.grounded ? 2 : 6;
  limb(ctx, -4, -50, -12 - legSwing, -4, 13, isEmber ? '#55242b' : '#1a485c');
  limb(ctx, 6, -50, 14 + legSwing, -4, 13, isEmber ? '#76313a' : '#226277');

  if (isEmber) {
    polygon(ctx, [[-4, -112], [20, -105], [26, -62], [10, -45], [-16, -52], [-20, -94]], def.main, '#35151f', 3);
    polygon(ctx, [[-12, -108], [-46 - Math.sin(fighter.animTime * 0.12) * 6, -80], [-36, -28], [-13, -46]], def.dark, '#481c25', 2);
    polygon(ctx, [[-4, -112], [10, -126], [22, -110], [8, -101]], '#ffcf94', '#35151f', 2);
  } else {
    polygon(ctx, [[-16, -112], [16, -112], [28, -60], [12, -44], [-18, -48], [-28, -70]], def.dark, '#0b3341', 3);
    polygon(ctx, [[-10, -110], [12, -110], [18, -68], [-8, -52], [-24, -70]], def.main, '#0b3341', 2);
    polygon(ctx, [[-18, -108], [-34, -66], [-24, -30], [-8, -52]], '#1b6172', '#0b3341', 2);
    polygon(ctx, [[-16, -110], [-2, -126], [16, -110], [6, -100]], '#a9f4e6', '#0b3341', 2);
  }

  // Visor: a single bright line so the head reads at contact-sheet size.
  ctx.fillStyle = '#121827';
  ctx.beginPath(); ctx.ellipse(3, -113, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = def.light;
  ctx.fillRect(1, -117, 14, 4);
  ctx.fillStyle = def.main;
  ctx.fillRect(-13, -105, 8, 5);

  // Weapon arm poses distinguish reach and recovery at a glance.
  const pose = fighter.guarding ? 'guard' : attack ?? 'idle';
  if (pose === 'jab') {
    limb(ctx, 12, -94, 78, -84, 8, def.light);
    ctx.fillStyle = move.tint;
    ctx.beginPath(); ctx.arc(80, -84, 9, 0, Math.PI * 2); ctx.fill();
  } else if (pose === 'heavy' || pose === 'air') {
    const progress = Math.min(1, fighter.attack.frame / (move.startup + move.active));
    swingArc(ctx, move.reach, move.tint, progress);
    limb(ctx, 12, -94, 64, -108, 8, def.light);
    ctx.save();
    ctx.translate(66, -106);
    ctx.rotate(-0.8 + progress * 1.5);
    polygon(ctx, [[0, -4], [38, -9], [70, -3], [38, 4], [0, 6]], def.light, '#241a26', 2);
    ctx.restore();
  } else if (pose === 'rush') {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(255,150,190,${0.5 - i * 0.13})`;
      ctx.lineWidth = 5 - i;
      ctx.beginPath(); ctx.moveTo(-70 - i * 22, -50 - i * 22); ctx.lineTo(-20, -60 - i * 18); ctx.stroke();
    }
    limb(ctx, 12, -94, 84, -80, 9, def.light);
    ctx.fillStyle = move.tint;
    ctx.beginPath(); ctx.ellipse(88, -80, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (pose === 'counter') {
    limb(ctx, 12, -94, 58, -86, 8, def.light);
  } else if (pose === 'guard') {
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = def.light;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(30, -78, 40, -1.05, 1.05); ctx.stroke();
    ctx.fillStyle = 'rgba(150,230,255,0.13)';
    ctx.beginPath(); ctx.arc(30, -78, 39, -1.05, 1.05); ctx.fill();
    ctx.restore();
  } else {
    limb(ctx, 12, -94, 30, -60, 7, def.light);
    limb(ctx, -8, -92, -22, -62, 7, def.main);
  }

  // Polearm carried by Tide in neutral states; blade carried by Cinder.
  if (!isEmber && pose === 'idle' || (!isEmber && fighter.state === 'walk')) {
    ctx.save();
    ctx.translate(18, -12);
    ctx.rotate(-0.24);
    ctx.strokeStyle = '#c7f8f0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-6, -132); ctx.stroke();
    polygon(ctx, [[-6, -132], [8, -148], [18, -126], [2, -118]], '#b6fffa', '#0b3341', 2);
    ctx.restore();
  }
  if (isEmber && pose === 'idle') {
    ctx.strokeStyle = '#ffcd86'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, -64); ctx.lineTo(54, -112); ctx.stroke();
  }

  if (fighter.flash > 0) {
    ctx.globalAlpha = fighter.flash / 9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -78, 28, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// A measuring line drawn on the deck during a strike: the reach is legible
// even in a small screenshot and shows why one move beats another.
export function drawReachMarker(ctx, fighter) {
  const id = fighter.activeAttackId;
  if (!id) return;
  const move = MOVES[id];
  const y = VIEW.ground + 14;
  const start = fighter.x;
  const end = fighter.x + fighter.facing * move.reach;
  ctx.save();
  ctx.strokeStyle = move.tint;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(start, y); ctx.lineTo(end, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(end - fighter.facing * 8, y - 6); ctx.lineTo(end, y); ctx.lineTo(end - fighter.facing * 8, y + 6); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.font = 'bold 16px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0a1120';
  ctx.fillRect((start + end) / 2 - 56, y - 14, 112, 20);
  ctx.fillStyle = move.tint;
  ctx.fillText(`${move.short} ${move.reach}px`, (start + end) / 2, y + 1);
  ctx.restore();
}

export function drawCombatEffects(ctx, combat) {
  if (combat.impact && combat.impact.life > 0) {
    const hit = combat.impact;
    const strength = hit.life / 14;
    ctx.save();
    ctx.translate(hit.x, hit.y);
    ctx.globalAlpha = strength;
    ctx.strokeStyle = hit.color;
    ctx.lineWidth = 6 * hit.size;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 12, Math.sin(angle) * 12);
      ctx.lineTo(Math.cos(angle) * 52 * hit.size, Math.sin(angle) * 52 * hit.size);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff6df';
    ctx.beginPath(); ctx.arc(0, 0, 11 * hit.size, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const ring of combat.rings) {
    ctx.globalAlpha = Math.min(1, ring.life / 18);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of combat.particles) {
    ctx.globalAlpha = Math.min(1, p.life / 12);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.width + 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 2.6, p.y - p.vy * 2.6);
    ctx.stroke();
  }
  for (const label of combat.labels) {
    ctx.globalAlpha = Math.min(1, label.life / 20);
    ctx.font = `900 ${label.size}px "Arial Black", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0a1020';
    ctx.strokeText(label.text, label.x, label.y);
    ctx.fillStyle = label.color;
    ctx.fillText(label.text, label.x, label.y);
  }
  ctx.globalAlpha = 1;
}
