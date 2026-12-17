import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Heart,
  Pause,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine.js';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INITIAL_FORT_HP,
  MAX_SOLDIERS,
  MAX_WAVES,
  RECRUIT_COST,
  SPECIAL_COOLDOWN,
} from '../game/constants.js';
import {
  createInitialGameState,
  triggerPlayerAttack,
  triggerPlayerDefend,
  triggerRecruitSoldier,
  triggerSpecialPower,
  updateGameState,
} from '../game/engine.js';
import { renderGameCanvas } from '../game/renderer.js';
import { t } from '../i18n/translations.js';
import EndScreen from './EndScreen.jsx';
import LanguageSelector from './LanguageSelector.jsx';

const TONE_CLASSES = {
  info: 'border-[#C69A62]/45 bg-[#101C2C]/92 text-[#E8D8B8]',
  success: 'border-[#247C69]/80 bg-[#253F3B]/95 text-[#E8D8B8]',
  warning: 'border-[#F29B38]/70 bg-[#19283B]/95 text-[#F29B38]',
  danger: 'border-[#B93D43]/85 bg-[#3B1820]/95 text-[#E8D8B8]',
  special: 'border-[#55C8E8]/85 bg-[#102A3C]/95 text-[#55C8E8]',
};

function snapshotHud(state) {
  return {
    status: state.status,
    fortHp: state.fortHp,
    maxFortHp: state.maxFortHp,
    score: state.score,
    bestScore: state.bestScore,
    isNewRecord: state.isNewRecord,
    wave: state.wave,
    wavesCompleted: state.wavesCompleted,
    enemiesDefeated: state.enemiesDefeated,
    enemiesRemaining: Math.max(0, state.waveTotalEnemies - state.defeatedInWave),
    soldiersCount: state.soldiers.length,
    specialCooldown: state.specialCooldown,
    defendActive: state.player.defendTimer > 0,
  };
}

function HoldMoveButton({
  direction,
  label,
  icon: Icon,
  inputRef,
  keyHint,
  compact = false,
  iconFirst = true,
}) {
  const prop = direction < 0 ? 'left' : 'right';
  const startMove = () => {
    inputRef.current[prop] = true;
  };
  const stopMove = () => {
    inputRef.current[prop] = false;
  };

  return (
    <button
      type="button"
      onPointerDown={startMove}
      onPointerUp={stopMove}
      onPointerLeave={stopMove}
      onPointerCancel={stopMove}
      className={`royal-card relative flex items-center justify-center gap-2 rounded-xl font-bold text-[#E8D8B8] hover:border-[#C69A62]/65 active:scale-95 active:bg-[#253F3B]/85 transition select-none cursor-pointer ${
        compact
          ? 'min-h-[48px] px-2 py-2 text-xs'
          : 'min-h-[54px] px-3 py-2.5 text-sm md:text-sm'
      }`}
    >
      {iconFirst && <Icon className="w-5 h-5 text-[#C69A62] shrink-0" />}
      <span className="leading-tight text-center">{label}</span>
      {!iconFirst && <Icon className="w-5 h-5 text-[#C69A62] shrink-0" />}
      {keyHint && (
        <span className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-[#101C2C]/80 border border-[#C69A62]/30 text-[11px] font-mono text-[#E8D8B8]/75">
          {keyHint}
        </span>
      )}
    </button>
  );
}

export default function GameScreen({
  lang,
  onChangeLang,
  bestScore,
  onBestScoreChange,
  sfxEnabled,
  onToggleSfx,
  reducedMotion,
  isExternalPauseOpen,
  onTogglePauseModal,
  onMainMenu,
  restartToken,
}) {
  const canvasRef = useRef(null);
  const gameRef = useRef(createInitialGameState(bestScore));
  const inputRef = useRef({ left: false, right: false });
  const lastTimeRef = useRef(0);
  const langRef = useRef(lang);
  langRef.current = lang;

  const [hud, setHud] = useState(() => snapshotHud(gameRef.current));
  const [banner, setBanner] = useState({ key: 'msgGameStart', params: {}, tone: 'info' });

  const processEvents = useCallback(
    (events) => {
      for (const ev of events) {
        if (ev.type === 'sound') {
          if (ev.sound === 'attack') soundEngine.playAttack();
          else if (ev.sound === 'defend') soundEngine.playDefend();
          else if (ev.sound === 'parry') soundEngine.playParry();
          else if (ev.sound === 'hitEnemy') soundEngine.playHitEnemy();
          else if (ev.sound === 'fortHit') soundEngine.playFortHit();
          else if (ev.sound === 'recruit') soundEngine.playRecruit();
          else if (ev.sound === 'special') soundEngine.playSpecial();
          else if (ev.sound === 'unavailable') soundEngine.playUnavailable();
          else if (ev.sound === 'waveClear') soundEngine.playWaveClear();
          else if (ev.sound === 'victory') soundEngine.playVictory();
          else if (ev.sound === 'defeat') soundEngine.playDefeat();
        } else if (ev.type === 'notify') {
          setBanner({ key: ev.key, params: ev.params || {}, tone: ev.tone || 'info' });
        } else if (ev.type === 'bestScore') {
          onBestScoreChange(ev.score);
        }
      }
    },
    [onBestScoreChange]
  );

  const resetGame = useCallback(() => {
    const fresh = createInitialGameState(Math.max(bestScore, gameRef.current.bestScore));
    gameRef.current = fresh;
    inputRef.current = { left: false, right: false };
    lastTimeRef.current = performance.now();
    setHud(snapshotHud(fresh));
    setBanner({ key: 'msgGameStart', params: {}, tone: 'info' });
  }, [bestScore]);

  useEffect(() => {
    if (restartToken > 0) {
      resetGame();
    }
  }, [restartToken, resetGame]);

  useEffect(() => {
    const state = gameRef.current;
    if (state.status === 'won' || state.status === 'lost' || state.status === 'victory_cinematic') {
      return;
    }
    if (isExternalPauseOpen) {
      state.status = 'paused';
      inputRef.current = { left: false, right: false };
    } else {
      state.status = 'playing';
      lastTimeRef.current = performance.now();
    }
    setHud(snapshotHud(state));
  }, [isExternalPauseOpen]);

  const handleAttack = useCallback(() => {
    const events = [];
    triggerPlayerAttack(gameRef.current, events);
    processEvents(events);
    setHud(snapshotHud(gameRef.current));
  }, [processEvents]);

  const handleDefend = useCallback(() => {
    const events = [];
    triggerPlayerDefend(gameRef.current, events);
    processEvents(events);
    setHud(snapshotHud(gameRef.current));
  }, [processEvents]);

  const handleRecruit = useCallback(() => {
    const events = [];
    triggerRecruitSoldier(gameRef.current, events);
    processEvents(events);
    setHud(snapshotHud(gameRef.current));
  }, [processEvents]);

  const handleSpecial = useCallback(() => {
    const events = [];
    triggerSpecialPower(gameRef.current, events);
    processEvents(events);
    setHud(snapshotHud(gameRef.current));
  }, [processEvents]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (gameRef.current.status === 'playing' || gameRef.current.status === 'paused') {
          e.preventDefault();
          onTogglePauseModal();
        }
        return;
      }

      if (gameRef.current.status !== 'playing') return;

      const key = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || key === 'a') {
        e.preventDefault();
        inputRef.current.left = true;
      } else if (e.key === 'ArrowRight' || key === 'd') {
        e.preventDefault();
        inputRef.current.right = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) handleAttack();
      } else if (e.key === 'Shift' || key === 's') {
        e.preventDefault();
        if (!e.repeat) handleDefend();
      } else if (key === 'r') {
        e.preventDefault();
        if (!e.repeat) handleRecruit();
      } else if (key === 'e' || key === 'f') {
        e.preventDefault();
        if (!e.repeat) handleSpecial();
      }
    };

    const onKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || key === 'a') {
        inputRef.current.left = false;
      } else if (e.key === 'ArrowRight' || key === 'd') {
        inputRef.current.right = false;
      }
    };

    const onWindowBlur = () => {
      inputRef.current.left = false;
      inputRef.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [handleAttack, handleDefend, handleRecruit, handleSpecial, onTogglePauseModal]);

  useEffect(() => {
    let rafId = 0;
    let hudSyncAccum = 0;
    lastTimeRef.current = performance.now();

    const loop = (now) => {
      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const state = gameRef.current;
      const events = updateGameState(state, rawDt, inputRef.current, reducedMotion);
      if (events.length > 0) {
        processEvents(events);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const currentLang = langRef.current;
          const waveBannerText = state.waveBanner
            ? t(currentLang, state.waveBanner.key, state.waveBanner.params)
            : '';
          renderGameCanvas(
            ctx,
            state,
            {
              fortName: t(currentLang, 'fortName'),
              bossName: t(currentLang, 'enemyBoss'),
              waveBannerText,
            },
            reducedMotion
          );
        }
      }

      hudSyncAccum += rawDt;
      if (events.length > 0 || hudSyncAccum >= 0.1) {
        hudSyncAccum = 0;
        setHud(snapshotHud(state));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [processEvents, reducedMotion]);

  const hpPct = Math.max(0, Math.min(100, (hud.fortHp / (hud.maxFortHp || INITIAL_FORT_HP)) * 100));
  const hpBarColor =
    hpPct > 55 ? 'bg-[#247C69]' : hpPct > 28 ? 'bg-[#F29B38]' : 'bg-[#B93D43]';

  const specialReady = hud.specialCooldown <= 0.05;
  const specialCooldownSec = Math.ceil(hud.specialCooldown);
  const specialPct = Math.max(
    0,
    Math.min(100, ((SPECIAL_COOLDOWN - hud.specialCooldown) / SPECIAL_COOLDOWN) * 100)
  );
  const canRecruit = hud.score >= RECRUIT_COST && hud.soldiersCount < MAX_SOLDIERS;

  const renderAttackBtn = (compact = false) => (
    <button
      type="button"
      onClick={handleAttack}
      className={`shimmer-btn flex items-center justify-center gap-2 rounded-xl font-extrabold bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] shadow-lg hover:brightness-110 active:scale-95 transition select-none cursor-pointer ${
        compact ? 'min-h-[48px] px-2 py-2 text-xs' : 'min-h-[54px] px-3 py-2.5 text-sm'
      }`}
    >
      <Swords className="w-5 h-5 shrink-0" />
      <span className="leading-tight">{t(lang, 'attack')}</span>
      <span className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-[#101C2C]/20 border border-[#101C2C]/30 text-[11px] font-mono">
        Space
      </span>
    </button>
  );

  const renderDefendBtn = (compact = false) => (
    <button
      type="button"
      onClick={handleDefend}
      className={`flex items-center justify-center gap-2 rounded-xl font-bold border transition active:scale-95 select-none cursor-pointer ${
        compact ? 'min-h-[48px] px-2 py-2 text-xs' : 'min-h-[54px] px-3 py-2.5 text-sm'
      } ${
        hud.defendActive
          ? 'bg-[#55C8E8]/20 border-[#55C8E8] text-[#E8D8B8] shadow-[0_0_20px_rgba(85,200,232,0.4)]'
          : 'royal-card text-[#E8D8B8] hover:border-[#55C8E8]/60'
      }`}
    >
      <Shield className="w-5 h-5 text-[#55C8E8] shrink-0" />
      <span className="leading-tight">{t(lang, 'defend')}</span>
      <span className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-[#101C2C]/80 border border-[#55C8E8]/35 text-[11px] font-mono text-[#55C8E8]">
        S
      </span>
    </button>
  );

  const renderRecruitBtn = (compact = false) => (
    <button
      type="button"
      onClick={handleRecruit}
      className={`flex flex-col items-center justify-center rounded-xl font-bold border transition active:scale-95 select-none cursor-pointer ${
        compact ? 'min-h-[48px] px-2 py-1.5 text-xs' : 'min-h-[50px] md:min-h-[54px] px-2.5 py-1.5 text-xs min-[375px]:text-sm'
      } ${
        canRecruit
          ? 'bg-[#247C69]/80 border-[#247C69] text-[#E8D8B8] hover:bg-[#247C69]'
          : 'royal-card text-[#E8D8B8]/70 border-[#C69A62]/25 hover:border-[#247C69]/60'
      }`}
    >
      <div className="inline-flex items-center gap-1.5">
        <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#6fd3bc] shrink-0" />
        <span className="leading-tight">{t(lang, 'recruit')}</span>
        <span className="hidden lg:inline-flex items-center px-1 py-0.5 rounded bg-[#101C2C]/70 text-[10px] font-mono text-[#E8D8B8]/80">
          R
        </span>
      </div>
      <span className="text-[11px] font-semibold text-[#E8D8B8]/90 leading-tight">
        ({t(lang, 'recruitCost')})
      </span>
    </button>
  );

  const renderSpecialBtn = (compact = false) => (
    <button
      type="button"
      onClick={handleSpecial}
      className={`relative overflow-hidden flex flex-col items-center justify-center rounded-xl font-bold border transition active:scale-95 select-none cursor-pointer ${
        compact ? 'min-h-[48px] px-2 py-1.5 text-xs' : 'min-h-[50px] md:min-h-[54px] px-2.5 py-1.5 text-xs min-[375px]:text-sm'
      } ${
        specialReady
          ? 'bg-[#55C8E8]/20 border-[#55C8E8] text-[#E8D8B8] shadow-[0_0_22px_rgba(85,200,232,0.35)] hover:bg-[#55C8E8]/30'
          : 'royal-card text-[#E8D8B8]/70 border-[#C69A62]/25'
      }`}
    >
      {!specialReady && (
        <div
          className="absolute inset-y-0 left-0 bg-[#55C8E8]/20 transition-all duration-150"
          style={{ width: `${specialPct}%` }}
        />
      )}
      <div className="relative z-10 inline-flex items-center gap-1.5">
        <Flame
          className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
            specialReady ? 'text-[#55C8E8]' : 'text-[#E8D8B8]/50'
          }`}
        />
        <span className="leading-tight">{t(lang, 'specialPower')}</span>
        <span className="hidden lg:inline-flex items-center px-1 py-0.5 rounded bg-[#101C2C]/70 text-[10px] font-mono text-[#55C8E8]">
          E
        </span>
      </div>
      <span className="relative z-10 text-[11px] font-semibold text-[#55C8E8] leading-tight">
        {specialReady ? t(lang, 'specialReady') : t(lang, 'cooldownSec', { sec: specialCooldownSec })}
      </span>
    </button>
  );

  return (
    <div className="game-shell relative z-10 min-h-[100dvh] flex flex-col px-2.5 py-2.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 max-w-7xl mx-auto gap-2 sm:gap-2.5">
      {/* Desktop / Tablet Royal HUD (>= 768px) */}
      <header className="hidden md:flex royal-glass rounded-2xl px-4 py-3 items-center justify-between gap-3">
        <div className="flex items-center gap-4 flex-1">
          <div className="min-w-[200px] max-w-[240px] flex-1">
            <div className="flex items-center justify-between text-sm font-bold mb-1">
              <span className="inline-flex items-center gap-1.5 text-[#E8D8B8]">
                <Heart className="w-4 h-4 text-[#B93D43] fill-[#B93D43]" />
                {t(lang, 'fortHealth')}
              </span>
              <span className="text-[#E8D8B8]">
                {hud.fortHp}/{hud.maxFortHp}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#09111C] border border-[#C69A62]/40 overflow-hidden">
              <div
                className={`h-full rounded-full ${hpBarColor} transition-all duration-300`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          <div className="royal-card px-3 py-1.5 rounded-xl text-center">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold">
              {t(lang, 'wave')}
            </div>
            <div className="text-base font-extrabold text-[#F29B38] leading-tight">
              {hud.wave} <span className="text-xs text-[#E8D8B8]/65">{t(lang, 'ofWaves')} {MAX_WAVES}</span>
            </div>
          </div>

          <div className="royal-card px-3 py-1.5 rounded-xl text-center border-[#B93D43]/45">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold">
              {t(lang, 'enemiesLeft')}
            </div>
            <div className="text-base font-extrabold text-[#e87c81] leading-tight">
              {hud.enemiesRemaining}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="royal-card px-3.5 py-1.5 rounded-xl text-center">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold">
              {t(lang, 'score')}
            </div>
            <div className="text-base font-extrabold text-[#E8D8B8] leading-tight">{hud.score}</div>
          </div>

          <div className="royal-card px-3.5 py-1.5 rounded-xl text-center hidden lg:block">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#F29B38]" />
              {t(lang, 'bestScore')}
            </div>
            <div className="text-base font-extrabold text-[#C69A62] leading-tight">
              {hud.bestScore}
            </div>
          </div>

          <div className="royal-card px-3 py-1.5 rounded-xl text-center border-[#247C69]/50">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#247C69]" />
              {t(lang, 'soldiers')}
            </div>
            <div className="text-base font-extrabold text-[#6fd3bc] leading-tight">
              {hud.soldiersCount}/{MAX_SOLDIERS}
            </div>
          </div>

          <LanguageSelector lang={lang} onChange={onChangeLang} compact />

          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={sfxEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
            className="royal-card min-h-[42px] min-w-[42px] p-2.5 rounded-xl text-[#E8D8B8] hover:border-[#C69A62]/65 transition cursor-pointer flex items-center justify-center"
          >
            {sfxEnabled ? (
              <Volume2 className="w-5 h-5 text-[#55C8E8]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#E8D8B8]/45" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePauseModal}
            className="royal-card inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-bold text-[#E8D8B8] hover:border-[#C69A62]/65 hover:bg-[#253F3B]/65 transition cursor-pointer"
          >
            <Pause className="w-4 h-4 text-[#F29B38]" />
            <span>{t(lang, 'pause')}</span>
          </button>
        </div>
      </header>

      {/* Mobile High-Readability HUD (< 768px) */}
      <header className="flex md:hidden royal-glass rounded-2xl p-2.5 flex-col gap-2">
        {/* Top Row: Large Fort Health + Sound + Pause */}
        <div className="flex items-center gap-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs min-[375px]:text-sm font-bold mb-1">
              <span className="inline-flex items-center gap-1.5 text-[#E8D8B8]">
                <Heart className="w-4 h-4 text-[#B93D43] fill-[#B93D43] shrink-0" />
                <span className="truncate">{t(lang, 'fortHealth')}</span>
              </span>
              <span className="text-[#E8D8B8] font-extrabold shrink-0">
                {hud.fortHp}/{hud.maxFortHp}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#09111C] border border-[#C69A62]/45 overflow-hidden">
              <div
                className={`h-full rounded-full ${hpBarColor} transition-all duration-300`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={sfxEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
            className="royal-card min-h-[44px] min-w-[44px] rounded-xl text-[#E8D8B8] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {sfxEnabled ? (
              <Volume2 className="w-5 h-5 text-[#55C8E8]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#E8D8B8]/45" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePauseModal}
            aria-label={t(lang, 'pause')}
            className="royal-card min-h-[44px] px-3 rounded-xl text-xs min-[375px]:text-sm font-bold text-[#E8D8B8] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4 text-[#F29B38]" />
            <span className="hidden min-[375px]:inline">{t(lang, 'pause')}</span>
          </button>
        </div>

        {/* Second Row: 4 High-Contrast Readable Stat Tiles */}
        <div className="grid grid-cols-4 gap-1.5">
          <div className="royal-card px-1.5 py-1.5 rounded-xl text-center">
            <div className="text-[11px] font-semibold text-[#E8D8B8]/75 truncate">
              {t(lang, 'wave')}
            </div>
            <div className="text-sm min-[375px]:text-base font-extrabold text-[#F29B38] leading-tight mt-0.5">
              {hud.wave}/{MAX_WAVES}
            </div>
          </div>

          <div className="royal-card px-1.5 py-1.5 rounded-xl text-center border-[#B93D43]/40">
            <div className="text-[11px] font-semibold text-[#E8D8B8]/75 truncate">
              {t(lang, 'enemiesLeft')}
            </div>
            <div className="text-sm min-[375px]:text-base font-extrabold text-[#e87c81] leading-tight mt-0.5">
              {hud.enemiesRemaining}
            </div>
          </div>

          <div className="royal-card px-1.5 py-1.5 rounded-xl text-center">
            <div className="text-[11px] font-semibold text-[#E8D8B8]/75 truncate">
              {t(lang, 'score')}
            </div>
            <div className="text-sm min-[375px]:text-base font-extrabold text-[#E8D8B8] leading-tight mt-0.5">
              {hud.score}
            </div>
          </div>

          <div className="royal-card px-1.5 py-1.5 rounded-xl text-center border-[#247C69]/50">
            <div className="text-[11px] font-semibold text-[#E8D8B8]/75 truncate">
              {t(lang, 'soldiers')}
            </div>
            <div className="text-sm min-[375px]:text-base font-extrabold text-[#6fd3bc] leading-tight mt-0.5">
              {hud.soldiersCount}/{MAX_SOLDIERS}
            </div>
          </div>
        </div>

        {/* Third Row: Best Score + Language Selector */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C69A62]">
            <Trophy className="w-4 h-4 text-[#F29B38] shrink-0" />
            <span>{hud.bestScore}</span>
          </div>
          <LanguageSelector lang={lang} onChange={onChangeLang} compact />
        </div>
      </header>

      {/* Live Battle Notification Banner */}
      <div
        className={`game-hud-banner rounded-xl border px-3 py-2 text-xs min-[375px]:text-sm font-semibold text-center transition-colors duration-200 ${
          TONE_CLASSES[banner.tone] || TONE_CLASSES.info
        }`}
        role="status"
        aria-live="polite"
      >
        {hud.status === 'paused' ? t(lang, 'msgPaused') : t(lang, banner.key, banner.params)}
      </div>

      {/* Adaptive Battlefield Stage (Fills space cleanly with zero distortion) */}
      <div className="game-stage-grid w-full flex-1 min-h-0 flex items-center justify-center">
        {/* Mobile Landscape Left Thumb Rail */}
        <div className="landscape-left-rail">
          <HoldMoveButton
            direction={-1}
            label={t(lang, 'moveLeft')}
            icon={ArrowLeft}
            inputRef={inputRef}
            compact
            iconFirst
          />
          <HoldMoveButton
            direction={1}
            label={t(lang, 'moveRight')}
            icon={ArrowRight}
            inputRef={inputRef}
            compact
            iconFirst={false}
          />
          {renderRecruitBtn(true)}
        </div>

        {/* Proportional Canvas Frame (No distortion, scales cleanly to desktop & mobile) */}
        <div className="game-canvas-frame relative w-full md:max-w-[min(920px,calc((100dvh-250px)*1.4285))] mx-auto rounded-2xl overflow-hidden border-2 border-[#C69A62]/60 shadow-[0_20px_60px_rgba(4,9,16,0.85)] bg-[#101C2C]">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="game-canvas-el block w-full h-auto aspect-[800/560] select-none"
          />
        </div>

        {/* Mobile Landscape Right Thumb Rail */}
        <div className="landscape-right-rail">
          {renderAttackBtn(true)}
          {renderDefendBtn(true)}
          {renderSpecialBtn(true)}
        </div>
      </div>

      {/* Portrait Mobile + Tablet + Desktop Control Deck */}
      <section className="portrait-bottom-deck royal-glass rounded-2xl p-2.5 sm:p-3.5 md:max-w-[min(920px,calc((100dvh-250px)*1.4285))] lg:max-w-[920px] w-full mx-auto">
        {/* Mobile Portrait (< 768px): 3 spacious 2-column rows -> large buttons, zero truncation */}
        <div className="flex flex-col gap-2 md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {renderRecruitBtn(false)}
            {renderSpecialBtn(false)}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {renderAttackBtn(false)}
            {renderDefendBtn(false)}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <HoldMoveButton
              direction={-1}
              label={t(lang, 'moveLeft')}
              icon={ArrowLeft}
              inputRef={inputRef}
              iconFirst
            />
            <HoldMoveButton
              direction={1}
              label={t(lang, 'moveRight')}
              icon={ArrowRight}
              inputRef={inputRef}
              iconFirst={false}
            />
          </div>
        </div>

        {/* Tablet & Desktop Layout (>= 768px): Full 6-column command deck */}
        <div className="hidden md:grid md:grid-cols-6 gap-2.5">
          <HoldMoveButton
            direction={-1}
            label={t(lang, 'moveLeft')}
            icon={ArrowLeft}
            inputRef={inputRef}
            keyHint="←/A"
            iconFirst
          />
          {renderAttackBtn(false)}
          <HoldMoveButton
            direction={1}
            label={t(lang, 'moveRight')}
            icon={ArrowRight}
            inputRef={inputRef}
            keyHint="→/D"
            iconFirst={false}
          />
          {renderDefendBtn(false)}
          {renderRecruitBtn(false)}
          {renderSpecialBtn(false)}
        </div>

        {/* Desktop Keyboard Legend + Quick Restart */}
        <div className="mt-2 hidden md:flex items-center justify-between text-xs text-[#E8D8B8]/75 px-1">
          <span>{t(lang, 'keyboardHint')}</span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              resetGame();
            }}
            className="inline-flex items-center gap-1.5 text-[#F29B38] hover:text-[#E8D8B8] font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t(lang, 'restart')}</span>
          </button>
        </div>
      </section>

      {/* Victory or Defeat End Screen */}
      {(hud.status === 'won' || hud.status === 'lost') && (
        <EndScreen
          lang={lang}
          outcome={hud.status}
          score={hud.score}
          bestScore={hud.bestScore}
          isNewRecord={hud.isNewRecord}
          wavesCompleted={hud.wavesCompleted}
          enemiesDefeated={hud.enemiesDefeated}
          reducedMotion={reducedMotion}
          onPlayAgain={() => {
            soundEngine.playClick();
            resetGame();
          }}
          onMainMenu={() => {
            soundEngine.playClick();
            onMainMenu();
          }}
        />
      )}
    </div>
  );
}
