import {
  BookOpen,
  Flame,
  Home,
  Music,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { t } from '../i18n/translations.js';
import LanguageSelector from './LanguageSelector.jsx';

function ModalBackdrop({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070E17]/80 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="royal-glass w-full max-w-lg rounded-2xl sm:rounded-3xl p-4 sm:p-7 animate-banner-pop max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function PauseModal({
  lang,
  onResume,
  onRestart,
  onOpenSettings,
  onOpenHowToPlay,
  onMainMenu,
}) {
  return (
    <ModalBackdrop onClose={onResume}>
      <div className="flex flex-col items-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#253F3B]/80 border border-[#C69A62]/50 flex items-center justify-center mb-3">
          <Pause className="w-7 h-7 text-[#F29B38]" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#E8D8B8]">
          {t(lang, 'pauseTitle')}
        </h2>
        <p className="text-sm text-[#E8D8B8]/75 mt-1">{t(lang, 'pauseSubtitle')}</p>

        <div className="w-full mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="shimmer-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] font-extrabold text-base hover:brightness-110 active:scale-[0.99] transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{t(lang, 'resumeGame')}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="royal-card w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-[#E8D8B8] font-bold hover:border-[#C69A62]/65 hover:bg-[#253F3B]/65 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#F29B38]" />
            <span>{t(lang, 'restartGame')}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className="royal-card inline-flex items-center justify-center gap-2 py-3 rounded-xl text-[#E8D8B8] font-semibold text-sm hover:border-[#C69A62]/65 hover:bg-[#253F3B]/65 transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#C69A62]" />
              <span>{t(lang, 'settings')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="royal-card inline-flex items-center justify-center gap-2 py-3 rounded-xl text-[#E8D8B8] font-semibold text-sm hover:border-[#55C8E8]/60 hover:bg-[#253F3B]/65 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#55C8E8]" />
              <span>{t(lang, 'howToPlay')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onMainMenu}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-[#C69A62]/25 bg-[#101C2C]/80 text-[#E8D8B8]/80 font-semibold text-sm hover:text-[#E8D8B8] hover:border-[#C69A62]/50 transition cursor-pointer mt-1"
          >
            <Home className="w-4 h-4" />
            <span>{t(lang, 'mainMenu')}</span>
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}

function SettingToggle({ icon: Icon, title, description, enabled, onToggle }) {
  return (
    <div className="royal-card rounded-2xl p-4 flex items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#253F3B]/80 border border-[#C69A62]/35 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#55C8E8]" />
        </div>
        <div>
          <div className="font-bold text-[#E8D8B8] text-sm sm:text-base">{title}</div>
          <div className="text-xs text-[#E8D8B8]/70 mt-0.5">{description}</div>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
          enabled ? 'bg-[#247C69]' : 'bg-[#1a2a3d]'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-[#E8D8B8] shadow transition-transform ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  lang,
  onChangeLang,
  sfxEnabled,
  onToggleSfx,
  musicEnabled,
  onToggleMusic,
  reducedMotion,
  onToggleReducedMotion,
  onClose,
}) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-[#C69A62]" />
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#E8D8B8]">
            {t(lang, 'settingsTitle')}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="p-2 rounded-xl text-[#E8D8B8]/75 hover:text-[#E8D8B8] hover:bg-[#253F3B]/70 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        <SettingToggle
          icon={Volume2}
          title={t(lang, 'sfxLabel')}
          description={t(lang, 'sfxDesc')}
          enabled={sfxEnabled}
          onToggle={onToggleSfx}
        />
        <SettingToggle
          icon={Music}
          title={t(lang, 'musicLabel')}
          description={t(lang, 'musicDesc')}
          enabled={musicEnabled}
          onToggle={onToggleMusic}
        />
        <SettingToggle
          icon={Sparkles}
          title={t(lang, 'reducedMotionLabel')}
          description={t(lang, 'reducedMotionDesc')}
          enabled={reducedMotion}
          onToggle={onToggleReducedMotion}
        />

        <div className="royal-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-bold text-[#E8D8B8] text-sm sm:text-base">
            {t(lang, 'languageLabel')}
          </span>
          <LanguageSelector lang={lang} onChange={onChangeLang} compact />
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] font-extrabold hover:brightness-110 transition cursor-pointer"
      >
        {t(lang, 'close')}
      </button>
    </ModalBackdrop>
  );
}

export function HowToPlayModal({ lang, onClose }) {
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-[#55C8E8]" />
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#E8D8B8]">
            {t(lang, 'howToPlayTitle')}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'close')}
          className="p-2 rounded-xl text-[#E8D8B8]/75 hover:text-[#E8D8B8] hover:bg-[#253F3B]/70 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <p className="text-sm text-[#E8D8B8]/85 leading-relaxed mb-4">{t(lang, 'howToPlayIntro')}</p>

      <div className="space-y-4 text-sm">
        <section className="royal-card rounded-2xl p-4 space-y-2">
          <h3 className="font-bold text-[#C69A62] uppercase tracking-wider text-xs">
            {t(lang, 'controlsHeading')}
          </h3>
          <ul className="space-y-1.5 text-[#E8D8B8]/90 text-xs sm:text-sm">
            <li className="flex items-start gap-2">
              <Swords className="w-4 h-4 text-[#C69A62] shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlMoveDesc')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Swords className="w-4 h-4 text-[#F29B38] shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlAttackDesc')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-[#55C8E8] shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlDefendDesc')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Users className="w-4 h-4 text-[#247C69] shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlRecruitDesc')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Flame className="w-4 h-4 text-[#55C8E8] shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlSpecialDesc')}</span>
            </li>
            <li className="flex items-start gap-2">
              <Pause className="w-4 h-4 text-[#E8D8B8]/70 shrink-0 mt-0.5" />
              <span>{t(lang, 'ctrlPauseDesc')}</span>
            </li>
          </ul>
        </section>

        <section className="royal-card rounded-2xl p-4 space-y-2">
          <h3 className="font-bold text-[#C69A62] uppercase tracking-wider text-xs">
            {t(lang, 'mechanicsHeading')}
          </h3>
          <ul className="list-disc list-inside space-y-1 text-[#E8D8B8]/85 text-xs sm:text-sm">
            <li>{t(lang, 'mech1')}</li>
            <li>{t(lang, 'mech2')}</li>
            <li>{t(lang, 'mech3')}</li>
          </ul>
        </section>

        <section className="royal-card rounded-2xl p-4 space-y-2">
          <h3 className="font-bold text-[#C69A62] uppercase tracking-wider text-xs">
            {t(lang, 'enemyRosterHeading')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-[#101C2C]/85 border border-[#B93D43]/40">
              <div className="font-bold text-[#e87c81]">{t(lang, 'enemySkirmisher')}</div>
              <div className="text-[#E8D8B8]/75 mt-0.5">{t(lang, 'enemySkirmisherDesc')}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#101C2C]/85 border border-[#B93D43]/40">
              <div className="font-bold text-[#C69A62]">{t(lang, 'enemyShield')}</div>
              <div className="text-[#E8D8B8]/75 mt-0.5">{t(lang, 'enemyShieldDesc')}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#101C2C]/85 border border-[#B93D43]/40">
              <div className="font-bold text-[#F29B38]">{t(lang, 'enemySiege')}</div>
              <div className="text-[#E8D8B8]/75 mt-0.5">{t(lang, 'enemySiegeDesc')}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#101C2C]/85 border border-[#B93D43]/40">
              <div className="font-bold text-[#55C8E8]">{t(lang, 'enemyCommander')}</div>
              <div className="text-[#E8D8B8]/75 mt-0.5">{t(lang, 'enemyCommanderDesc')}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#101C2C]/85 border border-[#F29B38]/60 sm:col-span-2">
              <div className="font-bold text-[#F29B38]">{t(lang, 'enemyBoss')}</div>
              <div className="text-[#E8D8B8]/75 mt-0.5">{t(lang, 'enemyBossDesc')}</div>
            </div>
          </div>
        </section>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-[#F29B38] to-[#C69A62] text-[#101C2C] font-extrabold hover:brightness-110 transition cursor-pointer"
      >
        {t(lang, 'close')}
      </button>
    </ModalBackdrop>
  );
}
