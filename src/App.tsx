import { useCallback, useEffect, useRef, useState } from 'react';
import { GameConfig, GameSnapshot, Language } from './game/types';
import { VitsiliaEngine } from './game/engine';
import { SoundEngine } from './game/audio';
import { TitleScreen } from './components/TitleScreen';
import { GameHud } from './components/GameHud';
import { TouchControls } from './components/TouchControls';
import { RulesModal } from './components/RulesModal';
import { GameOverModal, PauseModal } from './components/StatusModals';

const PREFS_KEY = 'vitsilia_gasy_prefs';

function loadPrefs(): { config: GameConfig; lang: Language } {
  const defaults: { config: GameConfig; lang: Language } = {
    config: { terrain: 'antsaha', role: 'enjehana', difficulty: 'antonony', cases: 4, teamSize: 3 },
    lang: 'mg',
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const diff =
      parsed.config?.difficulty === 'mora' || parsed.config?.difficulty === 'sarotra'
        ? parsed.config.difficulty
        : 'antonony';
    return {
      config: {
        terrain: parsed.config?.terrain === 'antanana' ? 'antanana' : 'antsaha',
        role: parsed.config?.role === 'boka' ? 'boka' : 'enjehana',
        difficulty: diff,
        cases: parsed.config?.cases === 6 ? 6 : 4,
        teamSize: [2, 3, 4, 5].includes(parsed.config?.teamSize) ? parsed.config.teamSize : 3,
      },
      lang: parsed.lang === 'fr' ? 'fr' : 'mg',
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const initial = loadPrefs();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<VitsiliaEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);

  const [config, setConfig] = useState<GameConfig>(initial.config);
  const [lang, setLang] = useState<Language>(initial.lang);
  const [muted, setMuted] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<GameSnapshot>({
    screen: 'title',
    role: initial.config.role,
    difficulty: initial.config.difficulty,
    terrain: initial.config.terrain,
    cases: initial.config.cases,
    teamSize: initial.config.teamSize,
    score: 0,
    bestScore: 0,
    timeLeft: 75,
    runnersSafe: 0,
    runnersAlive: initial.config.teamSize,
    runnersCaught: 0,
    totalRunners: initial.config.teamSize,
    totalBokas: initial.config.teamSize,
    currentCase: 0,
    dashReadyRatio: 1,
    outcome: null,
    eventBanner: null,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    document.body.dataset.state = 'title';
    const sound = new SoundEngine();
    soundRef.current = sound;
    setMuted(sound.isMuted());

    const engine = new VitsiliaEngine(canvas, initial.config, initial.lang, sound, (snap) => {
      setSnapshot(snap);
    });
    engineRef.current = engine;

    if (new URLSearchParams(window.location.search).get('autostart') === '1') {
      engine.startNewGame();
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ config, lang }));
    } catch {
      // Ignore quota errors
    }
    engineRef.current?.updateConfig(config);
  }, [config]);

  useEffect(() => {
    document.documentElement.lang = lang;
    engineRef.current?.setLanguage(lang);
  }, [lang]);

  const handleToggleLang = useCallback(() => {
    soundRef.current?.playClick();
    setLang((prev) => (prev === 'mg' ? 'fr' : 'mg'));
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = soundRef.current?.toggleMute() ?? false;
    setMuted(next);
  }, []);

  const handleStart = useCallback(() => {
    setRulesOpen(false);
    engineRef.current?.startNewGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleMenu = useCallback(() => {
    setRulesOpen(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleMove = useCallback((dx: number, dy: number) => {
    engineRef.current?.setTouchInput(dx, dy);
  }, []);

  const handleDash = useCallback(() => {
    engineRef.current?.triggerDash();
  }, []);

  const handleOpenRules = useCallback(() => {
    soundRef.current?.playClick();
    if (engineRef.current && snapshot.screen === 'playing') {
      engineRef.current.pauseGame();
    }
    setRulesOpen(true);
  }, [snapshot.screen]);

  const handleCloseRules = useCallback(() => {
    soundRef.current?.playClick();
    setRulesOpen(false);
  }, []);

  const isTitle = snapshot.screen === 'title';

  return (
    <main className="relative h-dvh w-screen overflow-hidden select-none bg-[#D9A773]">
      <canvas
        ref={canvasRef}
        className={`block w-full h-full touch-none transition-opacity duration-300 ${
          isTitle ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-label="Vitsilia Gasy"
        aria-hidden={isTitle}
      />

      {isTitle && (
        <TitleScreen
          config={config}
          lang={lang}
          muted={muted}
          onChangeConfig={setConfig}
          onStart={handleStart}
          onOpenRules={handleOpenRules}
          onToggleLang={handleToggleLang}
          onToggleMute={handleToggleMute}
        />
      )}

      {(snapshot.screen === 'playing' || snapshot.screen === 'paused') && (
        <GameHud
          snapshot={snapshot}
          lang={lang}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenRules={handleOpenRules}
          onPause={handlePause}
          onRestart={handleStart}
        />
      )}

      {snapshot.screen === 'playing' && (
        <TouchControls
          lang={lang}
          role={snapshot.role}
          dashReadyRatio={snapshot.dashReadyRatio}
          onMove={handleMove}
          onDash={handleDash}
        />
      )}

      {snapshot.screen === 'paused' && !rulesOpen && (
        <PauseModal lang={lang} onResume={handleResume} onRestart={handleStart} onMenu={handleMenu} />
      )}

      {snapshot.screen === 'gameover' && (
        <GameOverModal snapshot={snapshot} lang={lang} onPlayAgain={handleStart} onMenu={handleMenu} />
      )}

      <RulesModal open={rulesOpen} lang={lang} onClose={handleCloseRules} />
    </main>
  );
}
