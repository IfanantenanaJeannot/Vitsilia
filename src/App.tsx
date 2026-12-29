import { useCallback, useEffect, useRef, useState } from 'react';
import { GameConfig, GameSnapshot, Language, PlayMode } from './game/types';
import { VitsiliaEngine } from './game/engine';
import { SoundEngine } from './game/audio';
import { OnlineRoomClient } from './game/onlineClient';
import { normalizeRoomCode, RoomStatePayload } from './game/multiplayer';
import { getText } from './game/i18n';
import { TitleScreen } from './components/TitleScreen';
import { GameHud } from './components/GameHud';
import { TouchControls } from './components/TouchControls';
import { RulesModal } from './components/RulesModal';
import { OnlineLobbyModal } from './components/OnlineLobbyModal';
import { GameSetupModal } from './components/GameSetupModal';
import { GameOverModal, PauseModal } from './components/StatusModals';

const PREFS_KEY = 'vitsilia_gasy_prefs';
const MUSIC_KEY = 'vitsilia_gasy_music';

function loadMusicEnabled(): boolean {
  try {
    const saved = localStorage.getItem(MUSIC_KEY);
    if (saved === '0' || saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function loadPrefs(): { config: GameConfig; lang: Language } {
  const defaults: { config: GameConfig; lang: Language } = {
    config: {
      terrain: 'antsaha',
      role: 'enjehana',
      playMode: 'solo',
      difficulty: 'antonony',
      cases: 4,
      teamSize: 3,
    },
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
    const playMode: PlayMode =
      parsed.config?.playMode === 'local' || parsed.config?.playMode === 'online'
        ? parsed.config.playMode
        : 'solo';
    return {
      config: {
        terrain: parsed.config?.terrain === 'antanana' ? 'antanana' : 'antsaha',
        role: parsed.config?.role === 'boka' ? 'boka' : 'enjehana',
        playMode,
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
  const initialUrlRoom = normalizeRoomCode(new URLSearchParams(window.location.search).get('room') || '');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<VitsiliaEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const onlineRef = useRef<OnlineRoomClient | null>(null);
  const roomRef = useRef<RoomStatePayload | null>(null);
  const langRef = useRef<Language>(initial.lang);

  const [config, setConfig] = useState<GameConfig>(
    initialUrlRoom ? { ...initial.config, playMode: 'online' } : initial.config
  );
  const [lang, setLang] = useState<Language>(initial.lang);
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(loadMusicEnabled);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);

  // Online multiplayer lobby state
  const [lobbyOpen, setLobbyOpen] = useState(Boolean(initialUrlRoom));
  const [onlineStatus, setOnlineStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [onlineClientId, setOnlineClientId] = useState<string | null>(null);
  const [onlineRoom, setOnlineRoom] = useState<RoomStatePayload | null>(null);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  const [snapshot, setSnapshot] = useState<GameSnapshot>({
    screen: 'title',
    playMode: initial.config.playMode,
    role: initial.config.role,
    difficulty: initial.config.difficulty,
    terrain: initial.config.terrain,
    cases: initial.config.cases,
    teamSize: initial.config.teamSize,
    score: 0,
    scoreBoka: 0,
    bestScore: 0,
    timeLeft: 75,
    runnersSafe: 0,
    runnersAlive: initial.config.teamSize,
    runnersCaught: 0,
    totalRunners: initial.config.teamSize,
    totalBokas: initial.config.teamSize,
    currentCase: 0,
    dashReadyRatio: 1,
    dashReadyRatioP2: 1,
    outcome: null,
    winnerSide: null,
    eventBanner: null,
    roomCode: null,
    onlinePlayerCount: 0,
  });

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    roomRef.current = onlineRoom;
  }, [onlineRoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    document.body.dataset.state = 'title';
    const sound = new SoundEngine(false, loadMusicEnabled());
    sound.setMusicMood('title');
    soundRef.current = sound;
    setMuted(sound.isMuted());
    setMusicEnabled(sound.isMusicEnabled());

    const unlockOnce = () => {
      sound.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    const engine = new VitsiliaEngine(canvas, initial.config, initial.lang, sound, (snap) => {
      setSnapshot(snap);
    });
    engineRef.current = engine;

    const onlineClient = new OnlineRoomClient({
      onStatusChange: (st) => setOnlineStatus(st),
      onRoomJoined: (cid, room) => {
        setOnlineClientId(cid);
        setOnlineRoom(room);
        setOnlineError(null);
      },
      onRoomState: (room) => {
        setOnlineRoom(room);
        if (room.status === 'lobby' && document.body.dataset.state !== 'title') {
          engineRef.current?.leaveOnlineMatch();
          setLobbyOpen(true);
        }
      },
      onError: (code) => {
        const tr = getText(langRef.current);
        if (code === 'not_found') setOnlineError(tr.onlineErrNotFound);
        else if (code === 'full') setOnlineError(tr.onlineErrFull);
        else if (code === 'invalid_code') setOnlineError(tr.onlineErrInvalidCode);
        else if (code === 'in_game') setOnlineError(tr.onlineErrInGame);
        else setOnlineError(tr.onlineErrGeneric);
      },
      onGameFrame: (frame) => {
        const r = roomRef.current;
        const cid = onlineClient.getClientId();
        if (!cid) return;
        if (document.body.dataset.state === 'title') {
          setLobbyOpen(false);
          engineRef.current?.startOnlineMatch(frame.code, cid, frame, r?.players.length ?? 0);
        } else {
          engineRef.current?.applyOnlineFrame(frame, r?.players.length ?? 0);
        }
      },
      onGameEvent: (evt) => {
        engineRef.current?.applyOnlineEvent(evt);
      },
    });
    onlineRef.current = onlineClient;
    engine.setOnlineHooks(
      (dx, dy) => onlineClient.sendInput(dx, dy),
      () => onlineClient.sendDash()
    );

    if (new URLSearchParams(window.location.search).get('autostart') === '1') {
      engine.startNewGame();
    }

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      onlineClient.disconnect();
      onlineRef.current = null;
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

  const handleToggleMusic = useCallback(() => {
    const next = soundRef.current?.toggleMusic() ?? true;
    setMusicEnabled(next);
    try {
      localStorage.setItem(MUSIC_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleStart = useCallback(() => {
    setRulesOpen(false);
    soundRef.current?.unlock();
    soundRef.current?.playClick();
    if (config.playMode === 'online') {
      setSetupOpen(false);
      setOnlineError(null);
      setLobbyOpen(true);
      onlineRef.current?.connect();
      return;
    }
    setSetupOpen(true);
  }, [config.playMode]);

  const handleConfirmStart = useCallback(() => {
    setSetupOpen(false);
    setRulesOpen(false);
    soundRef.current?.unlock();
    engineRef.current?.startNewGame();
  }, []);

  const handleRestartMatch = useCallback(() => {
    setRulesOpen(false);
    soundRef.current?.unlock();
    engineRef.current?.startNewGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleLeaveOnline = useCallback(() => {
    onlineRef.current?.leaveRoom();
    setOnlineRoom(null);
    setOnlineError(null);
    setLobbyOpen(false);
    engineRef.current?.leaveOnlineMatch();
  }, []);

  const handleMenu = useCallback(() => {
    setRulesOpen(false);
    setSetupOpen(false);
    if (snapshot.playMode === 'online') {
      handleLeaveOnline();
      return;
    }
    engineRef.current?.returnToTitle();
  }, [snapshot.playMode, handleLeaveOnline]);

  const handlePlayAgain = useCallback(() => {
    if (snapshot.playMode === 'online') {
      if (onlineRoom && onlineClientId && onlineRoom.hostId === onlineClientId) {
        onlineRef.current?.returnToLobby();
      } else {
        engineRef.current?.leaveOnlineMatch();
        setLobbyOpen(true);
      }
      return;
    }
    engineRef.current?.startNewGame();
  }, [snapshot.playMode, onlineRoom, onlineClientId]);

  const handleMove = useCallback((dx: number, dy: number) => {
    engineRef.current?.setTouchInput(dx, dy);
  }, []);

  const handleDash = useCallback(() => {
    engineRef.current?.triggerDash();
  }, []);

  const handleMoveP2 = useCallback((dx: number, dy: number) => {
    engineRef.current?.setTouchInputP2(dx, dy);
  }, []);

  const handleDashP2 = useCallback(() => {
    engineRef.current?.triggerDashP2();
  }, []);

  const handleOpenRules = useCallback(() => {
    soundRef.current?.playClick();
    if (engineRef.current && snapshot.screen === 'playing' && snapshot.playMode !== 'online') {
      engineRef.current.pauseGame();
    }
    setRulesOpen(true);
  }, [snapshot.screen, snapshot.playMode]);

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
          musicEnabled={musicEnabled}
          onChangeConfig={setConfig}
          onStart={handleStart}
          onOpenRules={handleOpenRules}
          onToggleLang={handleToggleLang}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {(snapshot.screen === 'playing' || snapshot.screen === 'paused') && (
        <GameHud
          snapshot={snapshot}
          lang={lang}
          muted={muted}
          musicEnabled={musicEnabled}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onOpenRules={handleOpenRules}
          onPause={handlePause}
          onRestart={handleRestartMatch}
          onLeaveOnline={handleLeaveOnline}
        />
      )}

      {snapshot.screen === 'playing' && (
        <TouchControls
          lang={lang}
          role={snapshot.role}
          playMode={snapshot.playMode}
          dashReadyRatio={snapshot.dashReadyRatio}
          dashReadyRatioP2={snapshot.dashReadyRatioP2}
          onMove={handleMove}
          onDash={handleDash}
          onMoveP2={handleMoveP2}
          onDashP2={handleDashP2}
        />
      )}

      {snapshot.screen === 'paused' && !rulesOpen && (
        <PauseModal lang={lang} onResume={handleResume} onRestart={handleRestartMatch} onMenu={handleMenu} />
      )}

      {snapshot.screen === 'gameover' && (
        <GameOverModal snapshot={snapshot} lang={lang} onPlayAgain={handlePlayAgain} onMenu={handleMenu} />
      )}

      <GameSetupModal
        open={setupOpen && isTitle}
        config={config}
        lang={lang}
        onChangeConfig={setConfig}
        onConfirmStart={handleConfirmStart}
        onClose={() => {
          soundRef.current?.playClick();
          setSetupOpen(false);
        }}
      />

      <OnlineLobbyModal
        open={lobbyOpen && isTitle}
        lang={lang}
        status={onlineStatus}
        clientId={onlineClientId}
        room={onlineRoom}
        errorMsg={onlineError}
        initialJoinCode={initialUrlRoom}
        defaultTerrain={config.terrain}
        defaultDifficulty={config.difficulty}
        defaultCases={config.cases}
        defaultRole={config.role}
        onClose={() => {
          setLobbyOpen(false);
          setOnlineError(null);
        }}
        onCreateRoom={(params) => {
          setOnlineError(null);
          onlineRef.current?.createRoom(params);
        }}
        onJoinRoom={(params) => {
          setOnlineError(null);
          onlineRef.current?.joinRoom(params);
        }}
        onLeaveRoom={() => {
          onlineRef.current?.leaveRoom();
          setOnlineRoom(null);
          setOnlineError(null);
        }}
        onSetRole={(role) => onlineRef.current?.setRole(role)}
        onUpdateSettings={(s) => onlineRef.current?.updateSettings(s)}
        onStartMatch={() => onlineRef.current?.startMatch()}
      />

      <RulesModal open={rulesOpen} lang={lang} onClose={handleCloseRules} />
    </main>
  );
}
