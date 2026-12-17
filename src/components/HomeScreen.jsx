import { BookOpen, Flag, Play, Settings, Shield, Trophy, Volume2, VolumeX } from 'lucide-react';
import { t } from '../i18n/translations.js';
import LanguageSelector from './LanguageSelector.jsx';

export default function HomeScreen({
  lang,
  onChangeLang,
  bestScore,
  sfxEnabled,
  onToggleSfx,
  onStartGame,
  onOpenHowToPlay,
  onOpenSettings,
}) {
  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col justify-between px-3.5 py-4 sm:px-8 sm:py-7 max-w-6xl mx-auto">
      {/* Top Bar: Language + Quick Audio + Settings */}
      <header className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <LanguageSelector lang={lang} onChange={onChangeLang} />

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={sfxEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
            className="royal-card inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#E8D8B8] hover:border-[#C69A62]/65 hover:bg-[#253F3B]/60 transition cursor-pointer"
          >
            {sfxEnabled ? (
              <Volume2 className="w-5 h-5 text-[#55C8E8]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#E8D8B8]/50" />
            )}
            <span className="hidden md:inline">{sfxEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t(lang, 'settings')}
            className="royal-card inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#E8D8B8] hover:border-[#C69A62]/65 hover:bg-[#253F3B]/60 transition cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#C69A62]" />
            <span className="hidden md:inline">{t(lang, 'settings')}</span>
          </button>
        </div>
      </header>

      {/* Main Hero Centerpiece */}
      <main className="my-auto py-8 flex flex-col items-center text-center">
        {/* Animated Royal Emblem */}
        <div className="animate-float-slow mb-5 relative">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl royal-glass flex items-center justify-center border-2 border-[#C69A62]/60 shadow-[0_0_45px_rgba(36,124,105,0.45)] rotate-3">
            <div className="-rotate-3 flex flex-col items-center">
              <Flag className="w-8 h-8 min-[375px]:w-10 min-[375px]:h-10 sm:w-12 sm:h-12 text-[#F29B38] drop-shadow-[0_2px_10px_rgba(242,155,56,0.65)]" />
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-[#247C69] -mt-1.5 sm:-mt-2" />
            </div>
          </div>
          <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-3.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#C69A62] text-[#101C2C] shadow-md">
            {t(lang, 'fortName')}
          </span>
        </div>

        {/* Title & Subtitle */}
        <h1 className="font-display text-3xl min-[375px]:text-4xl sm:text-5xl lg:text-6xl font-black tracking-wide bg-gradient-to-b from-[#E8D8B8] via-[#C69A62] to-[#F29B38] bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)] leading-tight px-2">
          {t(lang, 'appTitle')}
        </h1>
        <p className="font-display text-sm sm:text-lg font-bold tracking-[0.26em] text-[#55C8E8] mt-1.5 uppercase">
          {t(lang, 'appSubtitle')}
        </p>

        <p className="max-w-xl text-sm sm:text-base text-[#E8D8B8]/85 mt-4 leading-relaxed px-2">
          {t(lang, 'homeTagline')}
        </p>

        {/* Best Score Display Card */}
        <div className="mt-5 sm:mt-6 inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl royal-glass border border-[#C69A62]/45">
          <Trophy className="w-5 h-5 text-[#F29B38] shrink-0" />
          <div className="text-left">
            <div className="text-xs uppercase tracking-wider text-[#E8D8B8]/75 font-semibold">
              {t(lang, 'bestScore')}
            </div>
            <div className="text-xl font-extrabold text-[#E8D8B8] leading-tight">{bestScore}</div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-md px-1">
          <button
            type="button"
            onClick={onStartGame}
            className="shimmer-btn animate-pulse-glow flex-1 inline-flex items-center justify-center gap-2.5 min-h-[52px] px-6 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] font-extrabold text-base sm:text-lg shadow-xl hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current shrink-0" />
            <span>{t(lang, 'startNewGame')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="royal-glass inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3.5 sm:py-4 rounded-2xl text-[#E8D8B8] font-bold text-sm sm:text-base border border-[#247C69]/60 hover:border-[#55C8E8]/60 hover:bg-[#253F3B]/70 active:scale-[0.98] transition cursor-pointer"
          >
            <BookOpen className="w-5 h-5 text-[#55C8E8] shrink-0" />
            <span>{t(lang, 'howToPlay')}</span>
          </button>
        </div>
      </main>

      {/* Subtle Footer Badges */}
      <footer className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs text-[#E8D8B8]/80 pt-2">
        <span className="px-3 py-1 rounded-full border border-[#247C69]/45 bg-[#253F3B]/55">
          {t(lang, 'waveGoalBadge')}
        </span>
        <span className="px-3 py-1 rounded-full border border-[#C69A62]/35 bg-[#101C2C]/70">
          {t(lang, 'offlineReadyBadge')}
        </span>
      </footer>
    </div>
  );
}
