import { Award, Crown, Home, RotateCcw, ShieldAlert, Skull, Star, Trophy } from 'lucide-react';
import { t } from '../i18n/translations.js';
import { MAX_WAVES } from '../game/constants.js';

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + 2) % 97}%`,
  delay: `${(i % 7) * 0.25}s`,
  duration: `${3.2 + (i % 4) * 0.7}s`,
  color: ['#F29B38', '#55C8E8', '#C69A62', '#247C69', '#E8D8B8'][i % 5],
}));

export default function EndScreen({
  lang,
  outcome, // 'won' | 'lost'
  score,
  bestScore,
  isNewRecord,
  wavesCompleted,
  enemiesDefeated,
  reducedMotion,
  onPlayAgain,
  onMainMenu,
}) {
  const isVictory = outcome === 'won';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#08101A]/82 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      {/* Victory Confetti */}
      {isVictory && !reducedMotion && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className="absolute -top-4 w-2.5 h-4 rounded-sm"
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animation: `victoryConfetti ${piece.duration} linear ${piece.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      <div
        className={`relative w-full max-w-lg rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-center animate-banner-pop royal-glass max-h-[94dvh] overflow-y-auto ${
          isVictory
            ? 'border-2 border-[#C69A62]/75 shadow-[0_0_70px_rgba(242,155,56,0.32)]'
            : 'border-2 border-[#B93D43]/70 shadow-[0_0_60px_rgba(185,61,67,0.32)]'
        }`}
      >
        {/* Emblem */}
        <div className="flex justify-center mb-4">
          {isVictory ? (
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#E8D8B8] via-[#C69A62] to-[#F29B38] flex items-center justify-center shadow-[0_0_35px_rgba(242,155,56,0.55)] animate-float-slow">
              <Crown className="w-11 h-11 text-[#101C2C]" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#B93D43]/40 to-[#101C2C] border border-[#B93D43]/70 flex items-center justify-center shadow-[0_0_30px_rgba(185,61,67,0.4)]">
              <ShieldAlert className="w-11 h-11 text-[#e87c81]" />
            </div>
          )}
        </div>

        {/* New Record Badge */}
        {isNewRecord && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#55C8E8]/15 border border-[#55C8E8]/60 text-[#55C8E8] text-xs font-extrabold tracking-wider uppercase mb-3">
            <Star className="w-3.5 h-3.5 fill-[#55C8E8] text-[#55C8E8]" />
            <span>{t(lang, 'newRecord')}</span>
          </div>
        )}

        <h2
          className={`font-display text-2xl sm:text-4xl font-black tracking-wide ${
            isVictory
              ? 'bg-gradient-to-b from-[#E8D8B8] via-[#C69A62] to-[#F29B38] bg-clip-text text-transparent'
              : 'text-[#e87c81]'
          }`}
        >
          {t(lang, isVictory ? 'victoryTitle' : 'defeatTitle')}
        </h2>

        <p className="mt-2.5 text-sm sm:text-base text-[#E8D8B8]/85 leading-relaxed">
          {t(lang, isVictory ? 'victoryGreeting' : 'defeatMessage')}
        </p>

        {/* Battle Statistics Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="royal-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#E8D8B8]/70 font-semibold">
              <Award className="w-3.5 h-3.5 text-[#F29B38]" />
              <span>{t(lang, 'finalScore')}</span>
            </div>
            <div className="text-2xl font-extrabold text-[#E8D8B8] mt-1">{score}</div>
          </div>

          <div className="royal-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#E8D8B8]/70 font-semibold">
              <Trophy className="w-3.5 h-3.5 text-[#C69A62]" />
              <span>{t(lang, 'bestScore')}</span>
            </div>
            <div className="text-2xl font-extrabold text-[#C69A62] mt-1">{bestScore}</div>
          </div>

          <div className="royal-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#E8D8B8]/70 font-semibold">
              <Crown className="w-3.5 h-3.5 text-[#247C69]" />
              <span>{t(lang, 'wavesCompleted')}</span>
            </div>
            <div className="text-xl font-extrabold text-[#6fd3bc] mt-1">
              {wavesCompleted} / {MAX_WAVES}
            </div>
          </div>

          <div className="royal-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#E8D8B8]/70 font-semibold">
              <Skull className="w-3.5 h-3.5 text-[#B93D43]" />
              <span>{t(lang, 'enemiesDefeated')}</span>
            </div>
            <div className="text-xl font-extrabold text-[#E8D8B8] mt-1">{enemiesDefeated}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="shimmer-btn flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] font-extrabold text-base shadow-lg hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{t(lang, isVictory ? 'playAgain' : 'tryAgain')}</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="royal-card inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl text-[#E8D8B8] font-bold text-base border border-[#247C69]/60 hover:border-[#55C8E8]/60 hover:bg-[#253F3B]/70 active:scale-[0.98] transition cursor-pointer"
          >
            <Home className="w-5 h-5 text-[#55C8E8]" />
            <span>{t(lang, 'mainMenu')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
