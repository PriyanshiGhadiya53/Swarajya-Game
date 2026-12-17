import { CANVAS_HEIGHT, CANVAS_WIDTH, FORT_GATE_Y } from './constants.js';

const STAR_SEEDS = Array.from({ length: 30 }, (_, i) => ({
  x: ((i * 137) % (CANVAS_WIDTH - 40)) + 20,
  y: ((i * 59) % 108) + 12,
  r: i % 3 === 0 ? 1.8 : 1.2,
  phase: i * 0.9,
}));

function drawStarsAndMoon(ctx, time) {
  for (const s of STAR_SEEDS) {
    const twinkle = 0.38 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.1 + s.phase));
    ctx.fillStyle = `rgba(232, 216, 184, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const moonX = CANVAS_WIDTH * 0.84;
  const moonY = 52;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 115);
  halo.addColorStop(0, 'rgba(232, 216, 184, 0.34)');
  halo.addColorStop(0.42, 'rgba(85, 200, 232, 0.09)');
  halo.addColorStop(1, 'rgba(16, 28, 44, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 115, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E8D8B8';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#122134';
  ctx.beginPath();
  ctx.arc(moonX - 6, moonY - 3, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(232, 216, 184, 0.08)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.arc(22, -5, 20, 0, Math.PI * 2);
  ctx.arc(44, 2, 17, 0, Math.PI * 2);
  ctx.arc(-20, 3, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTreeCluster(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#162926';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.arc(-12, 6, 11, 0, Math.PI * 2);
  ctx.arc(12, 6, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E3632';
  ctx.beginPath();
  ctx.arc(-2, -3, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTorch(ctx, x, y, time) {
  ctx.fillStyle = '#1c2530';
  ctx.fillRect(x - 3.5, y, 7, 24);
  ctx.fillStyle = '#8F6A3B';
  ctx.fillRect(x - 7, y - 2, 14, 5);

  const flicker = Math.sin(time * 16 + x) * 2.5;
  const glowRadius = 36 + Math.sin(time * 11 + x) * 4;

  const glow = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, glowRadius);
  glow.addColorStop(0, 'rgba(242, 155, 56, 0.65)');
  glow.addColorStop(0.55, 'rgba(242, 155, 56, 0.2)');
  glow.addColorStop(1, 'rgba(242, 155, 56, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 10, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F29B38';
  ctx.beginPath();
  ctx.moveTo(x - 6.5, y - 2);
  ctx.quadraticCurveTo(x - 7.5, y - 15, x + flicker * 0.5, y - 24 - Math.abs(flicker));
  ctx.quadraticCurveTo(x + 7.5, y - 15, x + 6.5, y - 2);
  ctx.fill();

  ctx.fillStyle = '#E8D8B8';
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 2);
  ctx.quadraticCurveTo(x - 3.2, y - 10, x + flicker * 0.25, y - 15);
  ctx.quadraticCurveTo(x + 3.2, y - 10, x + 3, y - 2);
  ctx.fill();
}

function drawBhagwaFlag(ctx, mastX, mastTopY, time) {
  ctx.fillStyle = '#73532F';
  ctx.fillRect(mastX - 3, mastTopY, 6, 98);
  ctx.fillStyle = '#C69A62';
  ctx.fillRect(mastX - 1.5, mastTopY, 2.5, 98);
  ctx.fillStyle = '#F29B38';
  ctx.beginPath();
  ctx.arc(mastX, mastTopY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  const wave1 = Math.sin(time * 5.2) * 5;
  const wave2 = Math.cos(time * 6.4) * 6;

  const grad = ctx.createLinearGradient(mastX, mastTopY, mastX + 94, mastTopY + 42);
  grad.addColorStop(0, '#F29B38');
  grad.addColorStop(0.65, '#E28422');
  grad.addColorStop(1, '#C96D18');

  ctx.fillStyle = 'rgba(16, 28, 44, 0.35)';
  ctx.beginPath();
  ctx.moveTo(mastX + 3, mastTopY + 8);
  ctx.quadraticCurveTo(mastX + 46, mastTopY + 6 + wave1, mastX + 92, mastTopY + 14 + wave2);
  ctx.lineTo(mastX + 66, mastTopY + 28 + wave1 * 0.6);
  ctx.lineTo(mastX + 86, mastTopY + 42 - wave2 * 0.6);
  ctx.quadraticCurveTo(mastX + 42, mastTopY + 40 - wave1, mastX + 3, mastTopY + 44);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(mastX + 3, mastTopY + 4);
  ctx.quadraticCurveTo(mastX + 46, mastTopY + 2 + wave1, mastX + 92, mastTopY + 10 + wave2);
  ctx.lineTo(mastX + 66, mastTopY + 24 + wave1 * 0.6);
  ctx.lineTo(mastX + 86, mastTopY + 38 - wave2 * 0.6);
  ctx.quadraticCurveTo(mastX + 42, mastTopY + 36 - wave1, mastX + 3, mastTopY + 40);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(232, 216, 184, 0.58)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawRaigadFort(ctx, state, fortName) {
  const { time, fortFlash } = state;
  const leftX = 24;
  const rightX = CANVAS_WIDTH - 24;
  const bastionW = 116;
  const wallTopY = 264;
  const bastionTopY = 230;

  // Ground shadow beneath fort wall
  ctx.fillStyle = 'rgba(10, 18, 29, 0.48)';
  ctx.fillRect(leftX - 8, FORT_GATE_Y + 2, rightX - leftX + 16, 16);

  // Flanking Sandstone Bastions spanning full battlefield width
  const bastionGradLeft = ctx.createLinearGradient(leftX, bastionTopY, leftX + bastionW, bastionTopY);
  bastionGradLeft.addColorStop(0, '#8D683D');
  bastionGradLeft.addColorStop(0.55, '#C69A62');
  bastionGradLeft.addColorStop(1, '#9E7647');
  ctx.fillStyle = bastionGradLeft;
  ctx.fillRect(leftX, bastionTopY, bastionW, FORT_GATE_Y + 2 - bastionTopY);

  const bastionGradRight = ctx.createLinearGradient(rightX - bastionW, bastionTopY, rightX, bastionTopY);
  bastionGradRight.addColorStop(0, '#9E7647');
  bastionGradRight.addColorStop(0.45, '#C69A62');
  bastionGradRight.addColorStop(1, '#8D683D');
  ctx.fillStyle = bastionGradRight;
  ctx.fillRect(rightX - bastionW, bastionTopY, bastionW, FORT_GATE_Y + 2 - bastionTopY);

  // Main Sandstone Curtain Wall
  const wallLeft = leftX + bastionW - 6;
  const wallWidth = rightX - bastionW + 6 - wallLeft;
  const wallGrad = ctx.createLinearGradient(0, wallTopY, 0, FORT_GATE_Y + 8);
  wallGrad.addColorStop(0, '#D4AB76');
  wallGrad.addColorStop(0.25, '#C69A62');
  wallGrad.addColorStop(0.85, '#9F7747');
  wallGrad.addColorStop(1, '#795933');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(wallLeft, wallTopY, wallWidth, FORT_GATE_Y + 2 - wallTopY);

  // Staggered Sandstone Ashlar Masonry
  ctx.strokeStyle = 'rgba(62, 42, 21, 0.36)';
  ctx.lineWidth = 1.3;
  for (let row = 0; row < 6; row++) {
    const ry = 280 + row * 22;
    ctx.beginPath();
    ctx.moveTo(leftX + 4, ry);
    ctx.lineTo(rightX - 4, ry);
    ctx.stroke();

    const offset = row % 2 === 0 ? 0 : 22;
    for (let cx = leftX + 20 + offset; cx < rightX - 18; cx += 44) {
      ctx.beginPath();
      ctx.moveTo(cx, ry);
      ctx.lineTo(cx, Math.min(FORT_GATE_Y + 2, ry + 22));
      ctx.stroke();
    }
  }

  // Sunlit rim highlight along top cornices
  ctx.fillStyle = '#DFBC8B';
  ctx.fillRect(wallLeft, wallTopY - 2, wallWidth, 4);
  ctx.fillRect(leftX, bastionTopY - 2, bastionW, 4);
  ctx.fillRect(rightX - bastionW, bastionTopY - 2, bastionW, 4);

  // Arrow-slit embrasures
  ctx.fillStyle = '#101C2C';
  for (const ax of [leftX + 38, leftX + 78, rightX - 78, rightX - 38]) {
    ctx.fillRect(ax - 2.5, 274, 5, 26);
    ctx.fillRect(ax - 2.5, 332, 5, 26);
  }

  // Sandstone Merlons (Battlements)
  for (let bx = leftX + 2; bx < leftX + bastionW - 14; bx += 28) {
    ctx.fillStyle = '#C69A62';
    ctx.fillRect(bx, 206, 18, 24);
    ctx.fillStyle = '#E0BE8E';
    ctx.fillRect(bx, 206, 18, 3);
  }
  for (let bx = rightX - bastionW + 4; bx < rightX - 14; bx += 28) {
    ctx.fillStyle = '#C69A62';
    ctx.fillRect(bx, 206, 18, 24);
    ctx.fillStyle = '#E0BE8E';
    ctx.fillRect(bx, 206, 18, 3);
  }
  for (let bx = wallLeft + 14; bx < wallLeft + wallWidth - 20; bx += 34) {
    ctx.fillStyle = '#C69A62';
    ctx.fillRect(bx, 240, 22, 24);
    ctx.fillStyle = '#E0BE8E';
    ctx.fillRect(bx, 240, 22, 3);
  }

  // Grand Pointed Maratha Stone Archway Gate
  const gateX = CANVAS_WIDTH / 2;
  ctx.fillStyle = '#9D7444';
  ctx.beginPath();
  ctx.arc(gateX, 348, 68, Math.PI, 0);
  ctx.lineTo(gateX + 68, FORT_GATE_Y + 2);
  ctx.lineTo(gateX - 68, FORT_GATE_Y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#182433';
  ctx.beginPath();
  ctx.arc(gateX, 350, 56, Math.PI, 0);
  ctx.lineTo(gateX + 56, FORT_GATE_Y + 2);
  ctx.lineTo(gateX - 56, FORT_GATE_Y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#4A3321';
  ctx.beginPath();
  ctx.arc(gateX, 354, 46, Math.PI, 0);
  ctx.lineTo(gateX + 46, FORT_GATE_Y + 2);
  ctx.lineTo(gateX - 46, FORT_GATE_Y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#101C2C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gateX, 308);
  ctx.lineTo(gateX, FORT_GATE_Y + 2);
  ctx.stroke();

  ctx.fillStyle = '#C69A62';
  for (let sx = -28; sx <= 28; sx += 18) {
    for (let sy = 362; sy <= 402; sy += 18) {
      ctx.beginPath();
      ctx.arc(gateX + sx, sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Royal Navy & Sandstone Fort Name Plaque
  ctx.fillStyle = 'rgba(16, 28, 44, 0.94)';
  ctx.strokeStyle = '#C69A62';
  ctx.lineWidth = 2;
  ctx.fillRect(gateX - 92, 272, 184, 30);
  ctx.strokeRect(gateX - 92, 272, 184, 30);

  ctx.fillStyle = '#E8D8B8';
  ctx.font = 'bold 15px "Cinzel", "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(fortName, gateX, 292);

  if (fortFlash > 0) {
    ctx.fillStyle = `rgba(185, 61, 67, ${fortFlash * 0.65})`;
    ctx.fillRect(leftX, 206, rightX - leftX, FORT_GATE_Y - 202);
  }

  // Waving Saffron Bhagwa Flags on both bastions
  drawBhagwaFlag(ctx, leftX + 54, 118, time);
  drawBhagwaFlag(ctx, rightX - 58, 118, time + 1.4);

  // Flickering Fire Torches
  drawTorch(ctx, leftX + 86, 294, time);
  drawTorch(ctx, rightX - 86, 294, time + 0.8);
  drawTorch(ctx, gateX - 80, 348, time + 2.1);
  drawTorch(ctx, gateX + 80, 348, time + 3.0);
}

function drawDefenderUnit(ctx, x, y, options) {
  const {
    isPlayer = false,
    walkCycle = 0,
    facing = 1,
    attackTimer = 0,
    defendTimer = 0,
    time = 0,
  } = options;

  const bob = Math.sin(walkCycle) * 2.5;
  const scale = isPlayer ? 1.32 : 1.08;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 18, 29, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isPlayer) {
    ctx.strokeStyle = 'rgba(242, 155, 56, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 14, 21, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shield Energy Dome (#55C8E8)
  if (defendTimer > 0) {
    const pulse = 0.6 + Math.sin(time * 14) * 0.22;
    ctx.strokeStyle = `rgba(85, 200, 232, ${pulse})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -14, 30, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.fillStyle = 'rgba(85, 200, 232, 0.16)';
    ctx.beginPath();
    ctx.arc(0, -14, 29, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing Saffron Royal Cape (#F29B38) for Player Hero
  if (isPlayer) {
    ctx.fillStyle = '#F29B38';
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.lineTo(8, -22);
    ctx.lineTo(14 * -facing + 5, 11);
    ctx.lineTo(14 * -facing - 10, 11);
    ctx.closePath();
    ctx.fill();
  }

  // Emerald-Jade Player Warrior Tunic (#247C69)
  ctx.fillStyle = isPlayer ? '#247C69' : '#1E6858';
  ctx.beginPath();
  ctx.roundRect(-10.5, -22, 21, 24, 5);
  ctx.fill();

  // Sandstone Armor Pauldrons (#C69A62)
  ctx.fillStyle = '#C69A62';
  ctx.fillRect(-11.5, -22, 23, 5);

  ctx.fillStyle = isPlayer ? '#F29B38' : '#E8D8B8';
  ctx.fillRect(-10.5, -6, 21, 4);

  ctx.fillStyle = '#CFA07A';
  ctx.beginPath();
  ctx.arc(0, -30, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isPlayer ? '#F29B38' : '#247C69';
  ctx.beginPath();
  ctx.ellipse(0, -36, 11.5, 5.5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C69A62';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = isPlayer ? '#E8D8B8' : '#F29B38';
  ctx.beginPath();
  ctx.arc(isPlayer ? 4 : 3, -39, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = defendTimer > 0 ? '#55C8E8' : '#C69A62';
  ctx.strokeStyle = '#101C2C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-11.5 * facing, -12, defendTimer > 0 ? 11.5 : 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (attackTimer > 0) {
    const progress = 1 - attackTimer / 0.24;
    ctx.strokeStyle = '#E8D8B8';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, -18, 38, Math.PI * (1.1 + progress * 0.4), Math.PI * (1.9 + progress * 0.2));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(85, 200, 232, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -18, 44, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#E8D8B8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(11 * facing, -12);
    ctx.lineTo(20 * facing, -28);
    ctx.stroke();
  }

  ctx.restore();
}

function drawEnemyUnit(ctx, e, time = 0) {
  const bob = Math.sin(e.walkCycle) * 2;
  const isBoss = e.type === 'boss';
  const scale = isBoss ? 1.6 : e.type === 'commander' ? 1.38 : e.type === 'siege' ? 1.2 : 1.1;

  ctx.save();
  ctx.translate(e.x, e.y + bob);
  ctx.scale(scale, scale);

  if (isBoss) {
    const pulse = 0.45 + Math.sin(time * 6) * 0.2;
    ctx.strokeStyle = `rgba(185, 61, 67, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 12, 22, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#7D1921';
    ctx.beginPath();
    ctx.moveTo(-10, -21);
    ctx.lineTo(10, -21);
    ctx.lineTo(16, 10);
    ctx.lineTo(-16, 10);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(10, 18, 29, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 13, 13.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.stunTimer > 0) {
    ctx.strokeStyle = '#55C8E8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -35, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = e.hitFlash > 0 ? '#E8D8B8' : e.primaryColor;
  ctx.beginPath();
  ctx.roundRect(-9.5, -20, 19, 22, 4);
  ctx.fill();

  ctx.fillStyle = e.accentColor;
  ctx.fillRect(-9.5, -18, 19, 4);

  ctx.fillStyle = '#BA8665';
  ctx.beginPath();
  ctx.arc(0, -27, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isBoss || e.type === 'commander' ? '#F29B38' : '#1E293B';
  ctx.beginPath();
  ctx.arc(0, -29.5, 8.2, Math.PI, 0);
  ctx.fill();
  if (isBoss) {
    ctx.fillStyle = '#C69A62';
    ctx.beginPath();
    ctx.moveTo(-7, -32);
    ctx.lineTo(-13, -44);
    ctx.lineTo(-4, -36);
    ctx.moveTo(7, -32);
    ctx.lineTo(13, -44);
    ctx.lineTo(4, -36);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-3, -36);
    ctx.lineTo(0, -43);
    ctx.lineTo(3, -36);
    ctx.closePath();
    ctx.fill();
  }

  if (e.type === 'shield' || e.type === 'commander' || isBoss) {
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = e.accentColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-10.5, -10, isBoss ? 10 : 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = '#E8D8B8';
  ctx.lineWidth = isBoss ? 3.4 : 2.6;
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(isBoss ? 19 : 15, isBoss ? 6 : 3);
  ctx.stroke();

  ctx.restore();

  if (e.hp < e.maxHp || e.type === 'commander' || e.type === 'siege' || isBoss) {
    const barW = isBoss ? 68 : e.type === 'commander' ? 52 : 36;
    const barH = isBoss ? 6 : 5;
    const ratio = Math.max(0, e.hp / e.maxHp);
    const bx = e.x - barW / 2;
    const by = e.y - 45 * scale;

    ctx.fillStyle = 'rgba(16, 28, 44, 0.9)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.fillStyle = ratio > 0.5 ? '#F29B38' : '#B93D43';
    ctx.fillRect(bx, by, barW * ratio, barH);
  }
}

export function renderGameCanvas(ctx, state, labels, reducedMotion = false) {
  ctx.save();

  if (!reducedMotion && state.screenShake > 0) {
    const mag = state.screenShake * 18;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // 1. Compact Royal Navy Twilight Sky (#101C2C)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 220);
  skyGrad.addColorStop(0, '#09111C');
  skyGrad.addColorStop(0.55, '#101C2C');
  skyGrad.addColorStop(1, '#1A3044');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawStarsAndMoon(ctx, state.time);

  const horizonGlow = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    150,
    20,
    CANVAS_WIDTH * 0.5,
    150,
    320
  );
  horizonGlow.addColorStop(0, 'rgba(242, 155, 56, 0.16)');
  horizonGlow.addColorStop(0.5, 'rgba(37, 63, 59, 0.2)');
  horizonGlow.addColorStop(1, 'rgba(16, 28, 44, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 25, CANVAS_WIDTH, 220);

  for (const cl of state.clouds) {
    drawCloud(ctx, cl.x, cl.y, cl.scale);
  }

  // 2. Layered Sahyadri Mountain Ridges
  ctx.fillStyle = '#16272B';
  ctx.beginPath();
  ctx.moveTo(0, 178);
  ctx.lineTo(95, 88);
  ctx.lineTo(215, 156);
  ctx.lineTo(360, 74);
  ctx.lineTo(500, 152);
  ctx.lineTo(650, 86);
  ctx.lineTo(CANVAS_WIDTH, 162);
  ctx.lineTo(CANVAS_WIDTH, 270);
  ctx.lineTo(0, 270);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1D3332';
  ctx.beginPath();
  ctx.moveTo(0, 192);
  ctx.lineTo(150, 120);
  ctx.lineTo(295, 172);
  ctx.lineTo(445, 112);
  ctx.lineTo(605, 172);
  ctx.lineTo(745, 124);
  ctx.lineTo(CANVAS_WIDTH, 182);
  ctx.lineTo(CANVAS_WIDTH, 280);
  ctx.lineTo(0, 280);
  ctx.closePath();
  ctx.fill();

  const mistGrad = ctx.createLinearGradient(0, 132, 0, 185);
  mistGrad.addColorStop(0, 'rgba(85, 200, 232, 0)');
  mistGrad.addColorStop(0.5, 'rgba(232, 216, 184, 0.08)');
  mistGrad.addColorStop(1, 'rgba(37, 63, 59, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 132, CANVAS_WIDTH, 55);

  // 3. Detailed Battlefield Landscape (#253F3B)
  const fieldGrad = ctx.createLinearGradient(0, 145, 0, FORT_GATE_Y);
  fieldGrad.addColorStop(0, '#1E3432');
  fieldGrad.addColorStop(0.55, '#253F3B');
  fieldGrad.addColorStop(1, '#2D4D47');
  ctx.fillStyle = fieldGrad;
  ctx.fillRect(0, 145, CANVAS_WIDTH, FORT_GATE_Y - 140);

  ctx.fillStyle = 'rgba(16, 28, 44, 0.24)';
  ctx.beginPath();
  ctx.ellipse(150, 215, 120, 18, -0.06, 0, Math.PI * 2);
  ctx.ellipse(650, 230, 125, 20, 0.05, 0, Math.PI * 2);
  ctx.fill();

  drawTreeCluster(ctx, 26, 175, 1.15);
  drawTreeCluster(ctx, 68, 190, 0.85);
  drawTreeCluster(ctx, CANVAS_WIDTH - 26, 175, 1.15);
  drawTreeCluster(ctx, CANVAS_WIDTH - 68, 190, 0.85);

  // Carved Sandstone Approach Road leading to Raigad Gate
  const roadGrad = ctx.createLinearGradient(0, 145, 0, FORT_GATE_Y);
  roadGrad.addColorStop(0, 'rgba(198, 154, 98, 0.18)');
  roadGrad.addColorStop(1, 'rgba(198, 154, 98, 0.38)');
  ctx.fillStyle = roadGrad;
  ctx.beginPath();
  ctx.moveTo(CANVAS_WIDTH / 2 - 68, 145);
  ctx.lineTo(CANVAS_WIDTH / 2 + 68, 145);
  ctx.lineTo(CANVAS_WIDTH / 2 + 225, FORT_GATE_Y);
  ctx.lineTo(CANVAS_WIDTH / 2 - 225, FORT_GATE_Y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(198, 154, 98, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CANVAS_WIDTH / 2 - 68, 145);
  ctx.lineTo(CANVAS_WIDTH / 2 - 225, FORT_GATE_Y);
  ctx.moveTo(CANVAS_WIDTH / 2 + 68, 145);
  ctx.lineTo(CANVAS_WIDTH / 2 + 225, FORT_GATE_Y);
  ctx.stroke();

  // 4. Sandstone Raigad Fort (#C69A62)
  drawRaigadFort(ctx, state, labels.fortName);

  // 5. Shaded Fort Courtyard Floor
  const floorGrad = ctx.createLinearGradient(0, FORT_GATE_Y, 0, CANVAS_HEIGHT);
  floorGrad.addColorStop(0, '#443B32');
  floorGrad.addColorStop(0.45, '#2B323A');
  floorGrad.addColorStop(1, '#101C2C');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FORT_GATE_Y + 2, CANVAS_WIDTH, CANVAS_HEIGHT - FORT_GATE_Y);

  ctx.strokeStyle = 'rgba(198, 154, 98, 0.16)';
  ctx.lineWidth = 1.2;
  for (let fy = FORT_GATE_Y + 28; fy < CANVAS_HEIGHT; fy += 34) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(CANVAS_WIDTH, fy);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(242, 155, 56, 0.4)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, FORT_GATE_Y + 6);
  ctx.lineTo(CANVAS_WIDTH - 32, FORT_GATE_Y + 6);
  ctx.stroke();
  ctx.setLineDash([]);

  // 6. Special Power Cyan Shockwaves (#55C8E8)
  for (const sw of state.shockwaves) {
    ctx.strokeStyle = `rgba(85, 200, 232, ${sw.alpha})`;
    ctx.lineWidth = 6 * sw.alpha + 2.5;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(232, 216, 184, ${sw.alpha * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, Math.max(4, sw.radius * 0.85), 0, Math.PI * 2);
    ctx.stroke();
  }

  // 7. Crimson Enemy Soldiers
  const sortedEnemies = [...state.enemies].sort((a, b) => a.y - b.y);
  for (const e of sortedEnemies) {
    drawEnemyUnit(ctx, e, state.time);
  }

  // 8. Recruited Mavale Warriors (#247C69)
  for (const s of state.soldiers) {
    drawDefenderUnit(ctx, s.x, s.y, {
      isPlayer: false,
      walkCycle: s.walkCycle,
      facing: 1,
      attackTimer: s.attackAnim,
      defendTimer: 0,
      time: state.time,
    });
  }

  // 9. Primary Player Hero Warrior (#247C69 + #F29B38 cape)
  drawDefenderUnit(ctx, state.player.x, state.player.y, {
    isPlayer: true,
    walkCycle: state.player.walkCycle,
    facing: state.player.facing,
    attackTimer: state.player.attackTimer,
    defendTimer: state.player.defendTimer,
    time: state.time,
  });

  // 10. Particles & Ambient Embers
  if (!reducedMotion) {
    for (const em of state.embers) {
      ctx.fillStyle = `rgba(242, 155, 56, ${em.alpha * 0.72})`;
      ctx.beginPath();
      ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 11. Floating Combat Text
  for (const ft of state.floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#101C2C';
    ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  // 12. Wave 10 Boss Health Bar on Canvas
  const activeBoss = state.enemies.find((e) => e.type === 'boss');
  if (activeBoss && state.status === 'playing') {
    const bw = 370;
    const bh = 40;
    const bx = (CANVAS_WIDTH - bw) / 2;
    const by = 12;
    const bossRatio = Math.max(0, activeBoss.hp / activeBoss.maxHp);

    ctx.save();
    ctx.fillStyle = 'rgba(16, 28, 44, 0.92)';
    ctx.strokeStyle = '#B93D43';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E8D8B8';
    ctx.font = 'bold 13px "Cinzel", "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(labels.bossName || 'FINAL BOSS', bx + 14, by + 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F29B38';
    ctx.fillText(`${Math.max(0, activeBoss.hp)} / ${activeBoss.maxHp}`, bx + bw - 14, by + 17);

    ctx.fillStyle = '#09111C';
    ctx.fillRect(bx + 14, by + 24, bw - 28, 9);
    ctx.fillStyle = '#B93D43';
    ctx.fillRect(bx + 14, by + 24, (bw - 28) * bossRatio, 9);
    ctx.restore();
  }

  // 13. Wave Start / Completion Transition Banner inside Canvas
  if (state.waveBanner && (state.status === 'playing' || state.status === 'victory_cinematic')) {
    const alpha = Math.min(1, state.waveBanner.timer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle =
      state.status === 'victory_cinematic' ? 'rgba(16, 28, 44, 0.95)' : 'rgba(16, 28, 44, 0.92)';
    ctx.strokeStyle = state.status === 'victory_cinematic' ? '#F29B38' : '#C69A62';
    ctx.lineWidth = 2.2;
    const bw = 540;
    const bh = 60;
    const bx = (CANVAS_WIDTH - bw) / 2;
    const by = state.status === 'victory_cinematic' ? 145 : 68;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.status === 'victory_cinematic' ? '#F29B38' : '#E8D8B8';
    ctx.font = 'bold 19px "Cinzel", "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels.waveBannerText, CANVAS_WIDTH / 2, by + 37);
    ctx.restore();
  }

  // 14. Cinematic Victory Light Rays & Confetti
  if (state.status === 'victory_cinematic') {
    const progress = 1 - state.victoryCinematicTimer / 2.6;
    ctx.save();
    const beamGrad = ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      210,
      20,
      CANVAS_WIDTH / 2,
      210,
      340 + progress * 140
    );
    beamGrad.addColorStop(0, 'rgba(242, 155, 56, 0.36)');
    beamGrad.addColorStop(0.5, 'rgba(85, 200, 232, 0.14)');
    beamGrad.addColorStop(1, 'rgba(16, 28, 44, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }

  if (state.status === 'won' || state.status === 'victory_cinematic') {
    for (const c of state.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
  }

  ctx.restore();
}
