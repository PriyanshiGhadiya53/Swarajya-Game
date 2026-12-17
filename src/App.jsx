import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine.js';
import EmberBackground from './components/EmberBackground.jsx';
import GameScreen from './components/GameScreen.jsx';
import HomeScreen from './components/HomeScreen.jsx';
import { HowToPlayModal, PauseModal, SettingsModal } from './components/Modals.jsx';
import { SETTINGS_STORAGE_KEY } from './game/constants.js';
import { loadBestScore } from './game/engine.js';

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const initial = loadSavedSettings();

  const [screen, setScreen] = useState('home'); // 'home' | 'game'
  const [lang, setLang] = useState(initial?.lang || 'en');
  const [sfxEnabled, setSfxEnabled] = useState(initial?.sfxEnabled ?? true);
  const [musicEnabled, setMusicEnabled] = useState(initial?.musicEnabled ?? true);
  const [reducedMotion, setReducedMotion] = useState(initial?.reducedMotion ?? false);
  const [bestScore, setBestScore] = useState(() => loadBestScore());

  const [isPaused, setIsPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [restartToken, setRestartToken] = useState(0);

  // Sync audio engine & persist settings
  useEffect(() => {
    soundEngine.setSfxEnabled(sfxEnabled);
    soundEngine.setMusicEnabled(musicEnabled);
    saveSettings({ lang, sfxEnabled, musicEnabled, reducedMotion });
  }, [lang, sfxEnabled, musicEnabled, reducedMotion]);

  // Manage battle music lifecycle
  useEffect(() => {
    if (screen === 'game' && musicEnabled && !isPaused && !showSettings && !showHowToPlay) {
      soundEngine.startMusic();
    } else {
      soundEngine.stopMusic();
    }
    return () => {
      soundEngine.stopMusic();
    };
  }, [screen, musicEnabled, isPaused, showSettings, showHowToPlay]);

  const handleChangeLang = useCallback((nextLang) => {
    soundEngine.playClick();
    setLang(nextLang);
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      soundEngine.setSfxEnabled(next);
      if (next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundEngine.playClick();
    setMusicEnabled((prev) => !prev);
  }, []);

  const handleToggleReducedMotion = useCallback(() => {
    soundEngine.playClick();
    setReducedMotion((prev) => !prev);
  }, []);

  const handleStartGame = useCallback(() => {
    soundEngine.playClick();
    setIsPaused(false);
    setShowSettings(false);
    setShowHowToPlay(false);
    setScreen('game');
    setRestartToken((n) => n + 1);
  }, []);

  const handleMainMenu = useCallback(() => {
    soundEngine.playClick();
    setIsPaused(false);
    setShowSettings(false);
    setShowHowToPlay(false);
    setScreen('home');
  }, []);

  const handleTogglePauseModal = useCallback(() => {
    soundEngine.playClick();
    if (showSettings) {
      setShowSettings(false);
      return;
    }
    if (showHowToPlay) {
      setShowHowToPlay(false);
      return;
    }
    setIsPaused((prev) => !prev);
  }, [showSettings, showHowToPlay]);

  const isGameFrozen = isPaused || showSettings || showHowToPlay;

  return (
    <div className={`min-h-screen relative text-[#E8D8B8] ${reducedMotion ? 'reduce-motion' : ''}`}>
      <EmberBackground reducedMotion={reducedMotion} />

      {screen === 'home' ? (
        <HomeScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          bestScore={bestScore}
          sfxEnabled={sfxEnabled}
          onToggleSfx={handleToggleSfx}
          onStartGame={handleStartGame}
          onOpenHowToPlay={() => {
            soundEngine.playClick();
            setShowHowToPlay(true);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
        />
      ) : (
        <GameScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          bestScore={bestScore}
          onBestScoreChange={setBestScore}
          sfxEnabled={sfxEnabled}
          onToggleSfx={handleToggleSfx}
          reducedMotion={reducedMotion}
          isExternalPauseOpen={isGameFrozen}
          onTogglePauseModal={handleTogglePauseModal}
          onMainMenu={handleMainMenu}
          restartToken={restartToken}
        />
      )}

      {/* Pause Modal */}
      {screen === 'game' && isPaused && !showSettings && !showHowToPlay && (
        <PauseModal
          lang={lang}
          onResume={() => {
            soundEngine.playClick();
            setIsPaused(false);
          }}
          onRestart={() => {
            soundEngine.playClick();
            setIsPaused(false);
            setRestartToken((n) => n + 1);
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setShowSettings(true);
          }}
          onOpenHowToPlay={() => {
            soundEngine.playClick();
            setShowHowToPlay(true);
          }}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          lang={lang}
          onChangeLang={handleChangeLang}
          sfxEnabled={sfxEnabled}
          onToggleSfx={handleToggleSfx}
          musicEnabled={musicEnabled}
          onToggleMusic={handleToggleMusic}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={handleToggleReducedMotion}
          onClose={() => {
            soundEngine.playClick();
            setShowSettings(false);
          }}
        />
      )}

      {/* How to Play Modal */}
      {showHowToPlay && (
        <HowToPlayModal
          lang={lang}
          onClose={() => {
            soundEngine.playClick();
            setShowHowToPlay(false);
          }}
        />
      )}
    </div>
  );
}
