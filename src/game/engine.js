import {
  BEST_SCORE_STORAGE_KEY,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  ENEMY_TYPES,
  FORT_GATE_Y,
  INITIAL_FORT_HP,
  MAX_SOLDIERS,
  MAX_WAVES,
  PLAYER_ATTACK_COOLDOWN,
  PLAYER_ATTACK_RANGE,
  PLAYER_DEFEND_DURATION,
  PLAYER_DEFEND_RANGE,
  PLAYER_MAX_X,
  PLAYER_MIN_X,
  PLAYER_SPEED,
  PLAYER_Y,
  RECRUIT_COST,
  SPECIAL_COOLDOWN,
  VICTORY_CINEMATIC_DURATION,
  WAVE_TRANSITION_DURATION,
  getWaveConfig,
  pickEnemyTypeForWave,
} from './constants.js';

export function loadBestScore() {
  try {
    const raw = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = Number.parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  try {
    localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function createInitialClouds() {
  return [
    { x: 90, y: 54, scale: 1.0, speed: 10 },
    { x: 340, y: 38, scale: 0.8, speed: 7 },
    { x: 640, y: 68, scale: 1.15, speed: 12 },
    { x: 820, y: 46, scale: 0.72, speed: 8 },
  ];
}

function createInitialEmbers() {
  const embers = [];
  for (let i = 0; i < 28; i++) {
    embers.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      vx: (Math.random() - 0.35) * 18,
      vy: -(16 + Math.random() * 28),
      size: 1.5 + Math.random() * 2.5,
      alpha: 0.25 + Math.random() * 0.6,
    });
  }
  return embers;
}

export function createInitialGameState(bestScore = loadBestScore()) {
  const waveCfg = getWaveConfig(1);
  return {
    status: 'playing', // 'playing' | 'paused' | 'victory_cinematic' | 'won' | 'lost'
    time: 0,
    fortHp: INITIAL_FORT_HP,
    maxFortHp: INITIAL_FORT_HP,
    score: 0,
    bestScore,
    isNewRecord: false,
    wave: 1,
    wavesCompleted: 0,
    enemiesDefeated: 0,

    // Wave spawning & progression
    wavePhase: 'spawning', // 'spawning' | 'between_waves'
    waveTotalEnemies: waveCfg.totalEnemies,
    spawnedInWave: 0,
    defeatedInWave: 0,
    spawnTimer: 0.45,
    waveTransitionTimer: 1.4,
    lastWaveBonus: 0,
    victoryCinematicTimer: 0,
    victoryFireworkTimer: 0,
    waveBanner: { key: 'msgWaveIncoming', params: { wave: 1 }, timer: 2.2 },

    // Player state
    player: {
      x: CANVAS_WIDTH / 2,
      y: PLAYER_Y,
      facing: 1,
      walkCycle: 0,
      isMoving: false,
      attackTimer: 0,
      attackCooldown: 0,
      defendTimer: 0,
      hitFlash: 0,
    },

    // Active recruited Mavale soldiers
    soldiers: [
      {
        id: 1,
        x: CANVAS_WIDTH / 2 - 115,
        y: FORT_GATE_Y + 26,
        homeX: CANVAS_WIDTH / 2 - 115,
        attackCooldown: 0,
        attackAnim: 0,
        walkCycle: 0,
      },
    ],
    nextSoldierId: 2,

    specialCooldown: 0,
    shockwaves: [],
    enemies: [],
    nextEnemyId: 1,
    particles: [],
    floatingTexts: [],
    confetti: [],
    clouds: createInitialClouds(),
    embers: createInitialEmbers(),
    screenShake: 0,
    fortFlash: 0,
  };
}

function addParticles(state, x, y, color, count = 10, speed = 130) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const mag = (0.35 + Math.random() * 0.65) * speed;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 24,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
}

function addFloatingText(state, x, y, text, color = '#fde68a') {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 1.0,
    maxLife: 1.0,
  });
}

function spawnConfetti(state) {
  const colors = ['#F29B38', '#55C8E8', '#C69A62', '#247C69', '#E8D8B8', '#B93D43'];
  for (let i = 0; i < 95; i++) {
    state.confetti.push({
      x: Math.random() * CANVAS_WIDTH,
      y: -20 - Math.random() * 240,
      vx: (Math.random() - 0.5) * 90,
      vy: 75 + Math.random() * 120,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 8,
      color: colors[i % colors.length],
    });
  }
}

function awardScore(state, amount, events) {
  state.score += amount;
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    state.isNewRecord = true;
    saveBestScore(state.bestScore);
    events.push({ type: 'bestScore', score: state.bestScore });
  }
}

function spawnEnemyForCurrentWave(state, events) {
  const cfg = getWaveConfig(state.wave);
  const typeId = pickEnemyTypeForWave(state.wave, state.spawnedInWave, state.waveTotalEnemies);
  const base = ENEMY_TYPES[typeId];

  const laneMargin = 64;
  const x = laneMargin + Math.random() * (CANVAS_WIDTH - laneMargin * 2);
  const maxHp = Math.round(base.baseHp * cfg.hpScale);
  const speed = base.baseSpeed * cfg.speedScale * (0.94 + Math.random() * 0.14);

  state.enemies.push({
    id: state.nextEnemyId++,
    type: typeId,
    x,
    y: 42,
    hp: maxHp,
    maxHp,
    speed,
    fortDamage: base.fortDamage,
    scoreValue: base.scoreValue,
    radius: base.radius,
    primaryColor: base.primaryColor,
    accentColor: base.accentColor,
    walkCycle: Math.random() * Math.PI * 2,
    hitFlash: 0,
    stunTimer: 0,
  });

  state.spawnedInWave++;

  if (typeId === 'commander') {
    events.push({
      type: 'notify',
      tone: 'warning',
      key: 'msgCommanderIncoming',
      params: { wave: state.wave },
    });
    events.push({ type: 'sound', sound: 'special' });
  } else if (typeId === 'boss') {
    state.screenShake = 0.35;
    state.waveBanner = {
      key: 'msgBossIncoming',
      params: {},
      timer: 2.6,
    };
    events.push({
      type: 'notify',
      tone: 'danger',
      key: 'msgBossIncoming',
      params: {},
    });
    events.push({ type: 'sound', sound: 'special' });
  }
}

function damageEnemy(state, enemy, dmg, knockbackY, events, bonusText = null) {
  enemy.hp -= dmg;
  enemy.hitFlash = 0.2;
  if (knockbackY > 0) {
    enemy.y = Math.max(40, enemy.y - knockbackY);
  }
  addParticles(state, enemy.x, enemy.y - 14, '#F29B38', 8, 120);

  if (enemy.hp <= 0) {
    const idx = state.enemies.indexOf(enemy);
    if (idx !== -1) {
      state.enemies.splice(idx, 1);
    }
    state.enemiesDefeated++;
    state.defeatedInWave++;
    awardScore(state, enemy.scoreValue, events);
    addParticles(state, enemy.x, enemy.y - 16, '#F29B38', 16, 175);
    addFloatingText(
      state,
      enemy.x,
      enemy.y - 36,
      bonusText ? `${bonusText} +${enemy.scoreValue}` : `+${enemy.scoreValue}`,
      '#F29B38'
    );
    events.push({
      type: 'notify',
      tone: 'success',
      key: bonusText ? 'msgParrySuccess' : 'msgEnemyStopped',
      params: { pts: enemy.scoreValue },
    });
    return true;
  }

  addFloatingText(state, enemy.x, enemy.y - 34, `-${dmg}`, '#E8D8B8');
  return false;
}

export function triggerPlayerStepMove(state, dir) {
  if (state.status !== 'playing') return;
  const step = 36 * dir;
  state.player.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, state.player.x + step));
  state.player.facing = dir >= 0 ? 1 : -1;
  state.player.isMoving = true;
}

export function triggerPlayerAttack(state, events) {
  if (state.status !== 'playing') return;
  if (state.player.attackCooldown > 0) return;

  state.player.attackCooldown = PLAYER_ATTACK_COOLDOWN;
  state.player.attackTimer = 0.24;
  events.push({ type: 'sound', sound: 'attack' });

  let hitAny = false;
  const px = state.player.x;
  const py = state.player.y;

  // Iterate backward since enemies can be removed on defeat
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    const dx = Math.abs(e.x - px);
    const dy = py - e.y;
    if (dx <= PLAYER_ATTACK_RANGE && dy >= -36 && dy <= 108) {
      hitAny = true;
      const dmg = state.player.defendTimer > 0 ? 36 : 28;
      damageEnemy(state, e, dmg, 22, events);
    }
  }

  if (hitAny) {
    events.push({ type: 'sound', sound: 'hitEnemy' });
  }
}

export function triggerPlayerDefend(state, events) {
  if (state.status !== 'playing') return;
  state.player.defendTimer = PLAYER_DEFEND_DURATION;
  events.push({ type: 'sound', sound: 'defend' });
  events.push({
    type: 'notify',
    tone: 'info',
    key: 'msgDefendActive',
    params: {},
  });
}

export function triggerRecruitSoldier(state, events) {
  if (state.status !== 'playing') return;
  if (state.soldiers.length >= MAX_SOLDIERS) {
    events.push({ type: 'sound', sound: 'unavailable' });
    events.push({
      type: 'notify',
      tone: 'warning',
      key: 'msgMaxSoldiers',
      params: { max: MAX_SOLDIERS },
    });
    return;
  }
  if (state.score < RECRUIT_COST) {
    events.push({ type: 'sound', sound: 'unavailable' });
    events.push({
      type: 'notify',
      tone: 'warning',
      key: 'msgNeedScore',
      params: { cost: RECRUIT_COST },
    });
    return;
  }

  state.score -= RECRUIT_COST;
  const idx = state.soldiers.length;
  const spreadSlots = [135, 665, 245, 555, 345, 455];
  const homeX = spreadSlots[idx % spreadSlots.length];

  state.soldiers.push({
    id: state.nextSoldierId++,
    x: state.player.x,
    y: FORT_GATE_Y + 24 + (idx % 2) * 14,
    homeX,
    attackCooldown: 0.2,
    attackAnim: 0,
    walkCycle: 0,
  });

  addParticles(state, state.player.x, FORT_GATE_Y + 18, '#247C69', 14, 110);
  events.push({ type: 'sound', sound: 'recruit' });
  events.push({
    type: 'notify',
    tone: 'success',
    key: 'msgRecruited',
    params: {},
  });
}

export function triggerSpecialPower(state, events) {
  if (state.status !== 'playing') return;
  if (state.specialCooldown > 0) {
    const sec = Math.ceil(state.specialCooldown);
    events.push({ type: 'sound', sound: 'unavailable' });
    events.push({
      type: 'notify',
      tone: 'warning',
      key: 'msgSpecialCooldown',
      params: { sec },
    });
    return;
  }

  state.specialCooldown = SPECIAL_COOLDOWN;
  state.player.defendTimer = 2.0;
  state.screenShake = 0.35;
  state.shockwaves.push({
    x: state.player.x,
    y: state.player.y - 16,
    radius: 20,
    maxRadius: 560,
    alpha: 1,
  });

  addParticles(state, state.player.x, state.player.y - 20, '#55C8E8', 32, 240);

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    e.stunTimer = Math.max(e.stunTimer, 1.25);
    damageEnemy(state, e, 45, 76, events);
  }

  events.push({ type: 'sound', sound: 'special' });
  events.push({
    type: 'notify',
    tone: 'special',
    key: 'msgSpecialUnleashed',
    params: {},
  });
}

export function updateGameState(state, rawDt, input, reducedMotion = false) {
  const events = [];
  const dt = Math.min(rawDt, 0.05);

  if (state.status === 'victory_cinematic') {
    state.time += dt;
    state.victoryCinematicTimer = Math.max(0, state.victoryCinematicTimer - dt);
    state.victoryFireworkTimer -= dt;

    if (state.victoryFireworkTimer <= 0) {
      state.victoryFireworkTimer = 0.42;
      const fx = 140 + Math.random() * (CANVAS_WIDTH - 280);
      const fy = 80 + Math.random() * 190;
      addParticles(state, fx, fy, Math.random() > 0.45 ? '#F29B38' : '#55C8E8', 22, 210);
      state.shockwaves.push({
        x: fx,
        y: fy,
        radius: 10,
        maxRadius: 210,
        alpha: 1,
      });
    }

    for (const sw of state.shockwaves) {
      sw.radius += 340 * dt;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
    }
    state.shockwaves = state.shockwaves.filter((sw) => sw.radius < sw.maxRadius);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (const c of state.confetti) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.rotSpeed * dt;
      if (c.y > CANVAS_HEIGHT + 20) {
        c.y = -15;
        c.x = Math.random() * CANVAS_WIDTH;
      }
    }

    if (state.victoryCinematicTimer <= 0) {
      state.status = 'won';
      events.push({ type: 'ended', outcome: 'won' });
    }
    return events;
  }

  if (state.status === 'won') {
    state.time += dt;
    for (const c of state.confetti) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.rotSpeed * dt;
      if (c.y > CANVAS_HEIGHT + 20) {
        c.y = -15;
        c.x = Math.random() * CANVAS_WIDTH;
      }
    }
    return events;
  }

  if (state.status !== 'playing') {
    return events;
  }

  // Immediate defeat safety check at any point
  if (state.fortHp <= 0) {
    state.fortHp = 0;
    state.status = 'lost';
    events.push({ type: 'sound', sound: 'defeat' });
    events.push({ type: 'ended', outcome: 'lost' });
    return events;
  }

  state.time += dt;

  // Ambient clouds & embers
  if (!reducedMotion) {
    for (const cl of state.clouds) {
      cl.x += cl.speed * dt;
      if (cl.x > CANVAS_WIDTH + 120) cl.x = -120;
    }
    for (const em of state.embers) {
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.y < -10) {
        em.y = CANVAS_HEIGHT + 8;
        em.x = Math.random() * CANVAS_WIDTH;
      }
    }
  }

  // Cooldowns & timers
  if (state.player.attackTimer > 0) state.player.attackTimer = Math.max(0, state.player.attackTimer - dt);
  if (state.player.attackCooldown > 0) state.player.attackCooldown = Math.max(0, state.player.attackCooldown - dt);
  if (state.player.defendTimer > 0) state.player.defendTimer = Math.max(0, state.player.defendTimer - dt);
  if (state.player.hitFlash > 0) state.player.hitFlash = Math.max(0, state.player.hitFlash - dt);
  if (state.specialCooldown > 0) state.specialCooldown = Math.max(0, state.specialCooldown - dt);
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt);
  if (state.fortFlash > 0) state.fortFlash = Math.max(0, state.fortFlash - dt);
  if (state.waveBanner && state.waveBanner.timer > 0) {
    state.waveBanner.timer = Math.max(0, state.waveBanner.timer - dt);
    if (state.waveBanner.timer === 0) state.waveBanner = null;
  }

  // Continuous movement input
  let moveDir = 0;
  if (input.left) moveDir -= 1;
  if (input.right) moveDir += 1;

  if (moveDir !== 0) {
    state.player.x = Math.max(
      PLAYER_MIN_X,
      Math.min(PLAYER_MAX_X, state.player.x + moveDir * PLAYER_SPEED * dt)
    );
    state.player.facing = moveDir;
    state.player.walkCycle += dt * 13;
    state.player.isMoving = true;
  } else {
    state.player.isMoving = false;
  }

  // Wave transition & enemy spawning
  if (state.wavePhase === 'between_waves') {
    state.waveTransitionTimer = Math.max(0, state.waveTransitionTimer - dt);
    const secLeft = Math.max(1, Math.ceil(state.waveTransitionTimer));
    state.waveBanner = {
      key: 'msgWaveCleared',
      params: { wave: state.wave, bonus: state.lastWaveBonus, sec: secLeft },
      timer: 0.4,
    };

    if (state.waveTransitionTimer <= 0) {
      // Advance to the next wave cleanly after the 3-second transition
      state.wave += 1;
      const nextCfg = getWaveConfig(state.wave);
      state.wavePhase = 'spawning';
      state.waveTotalEnemies = nextCfg.totalEnemies;
      state.spawnedInWave = 0;
      state.defeatedInWave = 0;
      state.spawnTimer = 0.4;
      state.waveTransitionTimer = 0.9;
      state.waveBanner = {
        key: 'msgWaveIncoming',
        params: { wave: state.wave },
        timer: 2.3,
      };
      events.push({
        type: 'notify',
        tone: 'info',
        key: 'msgWaveIncoming',
        params: { wave: state.wave },
      });
    }
  } else if (state.waveTransitionTimer > 0) {
    state.waveTransitionTimer = Math.max(0, state.waveTransitionTimer - dt);
  } else if (state.spawnedInWave < state.waveTotalEnemies) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnEnemyForCurrentWave(state, events);
      const cfg = getWaveConfig(state.wave);
      state.spawnTimer = cfg.spawnInterval * (0.82 + Math.random() * 0.36);
    }
  }

  // Active Mavale soldiers AI
  for (const s of state.soldiers) {
    if (s.attackCooldown > 0) s.attackCooldown = Math.max(0, s.attackCooldown - dt);
    if (s.attackAnim > 0) s.attackAnim = Math.max(0, s.attackAnim - dt);

    // Find closest advancing enemy near or approaching the fort
    let target = null;
    let bestDist = Infinity;
    for (const e of state.enemies) {
      if (e.y < 210) continue;
      const dist = Math.hypot(e.x - s.x, e.y - s.y);
      if (dist < bestDist) {
        bestDist = dist;
        target = e;
      }
    }

    const desiredX = target ? target.x : s.homeX;
    const dx = desiredX - s.x;
    if (Math.abs(dx) > 6) {
      const step = Math.sign(dx) * 145 * dt;
      s.x = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, s.x + step));
      s.walkCycle += dt * 10;
    }

    if (target && Math.abs(target.x - s.x) < 46 && target.y >= FORT_GATE_Y - 78 && s.attackCooldown <= 0) {
      s.attackCooldown = 0.95;
      s.attackAnim = 0.22;
      damageEnemy(state, target, 16, 16, events);
      events.push({ type: 'sound', sound: 'hitEnemy' });
    }
  }

  // Update enemies & collision checks
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

    if (e.stunTimer > 0) {
      e.stunTimer = Math.max(0, e.stunTimer - dt);
    } else {
      e.y += e.speed * dt;
      e.walkCycle += dt * (e.speed * 0.16);
    }

    // Check Shield Parry / Block collision with Player
    const distToPlayerX = Math.abs(e.x - state.player.x);
    if (
      state.player.defendTimer > 0 &&
      distToPlayerX <= PLAYER_DEFEND_RANGE &&
      e.y >= FORT_GATE_Y - 52 &&
      e.y <= PLAYER_Y + 20 &&
      e.stunTimer <= 0
    ) {
      e.stunTimer = 1.05;
      events.push({ type: 'sound', sound: 'parry' });
      addParticles(state, e.x, e.y - 10, '#55C8E8', 14, 160);
      const defeated = damageEnemy(state, e, 24, 48, events, 'PARRY');
      if (!defeated) {
        addFloatingText(state, e.x, e.y - 42, 'PARRY!', '#55C8E8');
      }
      continue;
    }

    // Check if enemy breached the fort gate
    if (e.y >= FORT_GATE_Y + 6) {
      state.enemies.splice(i, 1);
      state.defeatedInWave++;
      state.fortHp = Math.max(0, state.fortHp - e.fortDamage);
      state.fortFlash = 0.35;
      state.screenShake = 0.25;

      addParticles(state, e.x, FORT_GATE_Y, '#B93D43', 18, 170);
      addFloatingText(state, e.x, FORT_GATE_Y - 22, `-${e.fortDamage} HP`, '#f3a3a7');
      events.push({ type: 'sound', sound: 'fortHit' });
      events.push({
        type: 'notify',
        tone: 'danger',
        key: 'msgFortHit',
        params: { dmg: e.fortDamage },
      });

      if (state.fortHp <= 0) {
        state.status = 'lost';
        events.push({ type: 'sound', sound: 'defeat' });
        events.push({ type: 'ended', outcome: 'lost' });
        return events;
      }
    }
  }

  // Update shockwaves
  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.radius += 720 * dt;
    sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
    if (sw.radius >= sw.maxRadius) {
      state.shockwaves.splice(i, 1);
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }

  // Update floating combat texts
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.y -= 34 * dt;
    ft.life -= dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
    }
  }

  // Check Wave Completion (strictly waits for ALL enemies in wave, including Boss in Wave 10)
  if (
    state.wavePhase === 'spawning' &&
    state.spawnedInWave >= state.waveTotalEnemies &&
    state.enemies.length === 0
  ) {
    const completedCfg = getWaveConfig(state.wave);
    state.wavesCompleted = state.wave;
    state.lastWaveBonus = completedCfg.waveBonus;
    awardScore(state, completedCfg.waveBonus, events);
    events.push({ type: 'sound', sound: 'waveClear' });

    if (state.wave >= MAX_WAVES) {
      // Trigger special cinematic victory animation after defeating Wave 10 & Final Boss
      state.status = 'victory_cinematic';
      state.victoryCinematicTimer = VICTORY_CINEMATIC_DURATION;
      state.victoryFireworkTimer = 0.05;
      state.waveBanner = {
        key: 'cinematicVictoryTitle',
        params: {},
        timer: VICTORY_CINEMATIC_DURATION,
      };
      spawnConfetti(state);
      state.shockwaves.push({
        x: CANVAS_WIDTH / 2,
        y: FORT_GATE_Y - 40,
        radius: 20,
        maxRadius: 620,
        alpha: 1,
      });
      addParticles(state, CANVAS_WIDTH / 2, FORT_GATE_Y - 60, '#F29B38', 36, 260);
      addParticles(state, CANVAS_WIDTH / 2, FORT_GATE_Y - 60, '#55C8E8', 28, 220);
      events.push({ type: 'sound', sound: 'victory' });
      events.push({
        type: 'notify',
        tone: 'special',
        key: 'cinematicVictoryTitle',
        params: {},
      });
      return events;
    }

    // Enter 3-second wave completion transition before next wave starts
    state.wavePhase = 'between_waves';
    state.waveTransitionTimer = WAVE_TRANSITION_DURATION;
    state.waveBanner = {
      key: 'msgWaveCleared',
      params: { wave: state.wave, bonus: completedCfg.waveBonus, sec: 3 },
      timer: 1.0,
    };
    events.push({
      type: 'notify',
      tone: 'success',
      key: 'msgWaveCleared',
      params: { wave: state.wave, bonus: completedCfg.waveBonus, sec: 3 },
    });
  }

  return events;
}
