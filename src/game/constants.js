export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 560;

export const MAX_WAVES = 10;
export const WAVE_TRANSITION_DURATION = 3.0; // seconds between cleared wave and next wave
export const VICTORY_CINEMATIC_DURATION = 2.6; // seconds for cinematic celebration after final boss
export const INITIAL_FORT_HP = 100;
export const RECRUIT_COST = 20;
export const MAX_SOLDIERS = 6;
export const SPECIAL_COOLDOWN = 12; // seconds

export const FORT_GATE_Y = 415; // y-line where fort wall/gate stands
export const PLAYER_Y = 456;
export const PLAYER_MIN_X = 56;
export const PLAYER_MAX_X = CANVAS_WIDTH - 56;
export const PLAYER_SPEED = 450; // px/sec for smooth continuous & step movement
export const PLAYER_ATTACK_RANGE = 84;
export const PLAYER_DEFEND_RANGE = 76;
export const PLAYER_ATTACK_COOLDOWN = 0.28;
export const PLAYER_DEFEND_DURATION = 1.15;

export const BEST_SCORE_STORAGE_KEY = 'swarajya_fort_defender_best_score_v1';
export const SETTINGS_STORAGE_KEY = 'swarajya_fort_defender_settings_v1';

export const ENEMY_TYPES = {
  skirmisher: {
    id: 'skirmisher',
    nameKey: 'enemySkirmisher',
    baseHp: 22,
    baseSpeed: 54,
    fortDamage: 8,
    scoreValue: 10,
    radius: 16,
    primaryColor: '#B93D43',
    accentColor: '#E8D8B8',
  },
  shield: {
    id: 'shield',
    nameKey: 'enemyShield',
    baseHp: 46,
    baseSpeed: 40,
    fortDamage: 12,
    scoreValue: 18,
    radius: 19,
    primaryColor: '#972E34',
    accentColor: '#C69A62',
  },
  siege: {
    id: 'siege',
    nameKey: 'enemySiege',
    baseHp: 68,
    baseSpeed: 34,
    fortDamage: 18,
    scoreValue: 26,
    radius: 22,
    primaryColor: '#7D2228',
    accentColor: '#F29B38',
  },
  commander: {
    id: 'commander',
    nameKey: 'enemyCommander',
    baseHp: 135,
    baseSpeed: 30,
    fortDamage: 24,
    scoreValue: 65,
    radius: 26,
    primaryColor: '#62171D',
    accentColor: '#F29B38',
  },
  boss: {
    id: 'boss',
    nameKey: 'enemyBoss',
    baseHp: 220,
    baseSpeed: 24,
    fortDamage: 40,
    scoreValue: 160,
    radius: 32,
    primaryColor: '#56131A',
    accentColor: '#F29B38',
  },
};

export function getWaveConfig(wave) {
  // Balanced, smooth progressive difficulty across Waves 1 to 10
  const totalEnemies = wave === 10 ? 20 : 5 + wave * 2;
  const spawnInterval = Math.max(0.85, 2.2 - wave * 0.135);
  const speedScale = 1 + (wave - 1) * 0.075;
  const hpScale = 1 + (wave - 1) * 0.12;
  const waveBonus = 25 + wave * 15;
  const hasCommander = wave === 5;
  const hasBoss = wave === 10;

  return {
    wave,
    totalEnemies,
    spawnInterval,
    speedScale,
    hpScale,
    waveBonus,
    hasCommander,
    hasBoss,
  };
}

export function pickEnemyTypeForWave(wave, spawnedIndex, totalEnemies) {
  if (wave === 5 && spawnedIndex === totalEnemies - 1) {
    return 'commander';
  }
  if (wave === 10 && spawnedIndex === totalEnemies - 3) {
    return 'boss';
  }
  const roll = Math.random();
  if (wave === 1) return 'skirmisher';
  if (wave === 2) return roll < 0.72 ? 'skirmisher' : 'shield';
  if (wave <= 4) {
    if (roll < 0.55) return 'skirmisher';
    if (roll < 0.85) return 'shield';
    return 'siege';
  }
  if (wave <= 7) {
    if (roll < 0.4) return 'skirmisher';
    if (roll < 0.75) return 'shield';
    return 'siege';
  }
  if (roll < 0.3) return 'skirmisher';
  if (roll < 0.65) return 'shield';
  return 'siege';
}
