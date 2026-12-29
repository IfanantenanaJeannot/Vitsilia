import React from 'react';
import { BookOpen, Music, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GameSnapshot, Language } from '../game/types';
import { getText } from '../game/i18n';

interface GameHudProps {
  snapshot: GameSnapshot;
  lang: Language;
  muted: boolean;
  musicEnabled: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenRules: () => void;
  onPause: () => void;
  onRestart: () => void;
  onLeaveOnline?: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  snapshot,
  lang,
  muted,
  musicEnabled,
  onToggleMute,
  onToggleMusic,
  onOpenRules,
  onPause,
  onRestart,
  onLeaveOnline,
}) => {
  const t = getText(lang);
  const secs = Math.ceil(snapshot.timeLeft);
  const lowTime = secs <= 10;
  const diffBadge =
    snapshot.difficulty === 'mora'
      ? { label: t.diffMora, cls: 'bg-[#4F9A3D] text-[#FFF8EB]' }
      : snapshot.difficulty === 'sarotra'
        ? { label: t.diffSarotra, cls: 'bg-[#D93829] text-[#FFF8EB]' }
        : { label: t.diffAntonony, cls: 'bg-[#F2C12E] text-[#241913]' };

  return (
    <div className="fixed inset-x-0 top-0 z-20 p-2.5 sm:p-3.5 pointer-events-none flex flex-col gap-1.5">
      <div className="flex items-start justify-between gap-2 w-full">
        {/* Left: Score, Timer, Safe / Case */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 px-3 py-1.5 rounded-xl bg-[#FFF8EB]/95 border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913]">
          <div className="leading-none">
            <span className="block text-[9px] sm:text-[10px] font-bold text-[#6E4F3A]">{t.scoreLabel}</span>
            <span className="block font-display font-extrabold text-base sm:text-xl text-[#241913] tabular-nums" data-testid="score-value">
              {snapshot.score}
            </span>
          </div>
          <span className="h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
          <div className="leading-none">
            <span className="block text-[9px] sm:text-[10px] font-bold text-[#6E4F3A]">{t.timeLabel}</span>
            <span className={`block font-display font-extrabold text-base sm:text-xl tabular-nums ${lowTime ? 'text-[#D93829]' : 'text-[#2B6EA6]'}`}>
              {secs}s
            </span>
          </div>
          <span className="h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
          <div className="leading-none">
            <span className="block text-[9px] sm:text-[10px] font-bold text-[#6E4F3A]">
              {snapshot.role === 'boka' ? t.caughtLabel : t.safeLabel}
            </span>
            <span className={`block font-display font-extrabold text-base sm:text-xl tabular-nums ${snapshot.role === 'boka' ? 'text-[#D93829]' : 'text-[#4F9A3D]'}`}>
              {snapshot.role === 'boka' ? snapshot.runnersCaught : snapshot.runnersSafe}/{snapshot.totalRunners}
            </span>
          </div>
          <span className="hidden sm:block h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
          <div className="hidden sm:block leading-none">
            <span className="block text-[10px] font-bold text-[#6E4F3A]">
              {snapshot.role === 'boka' ? t.safeLabel : t.caseLabel}
            </span>
            <span className="block font-display font-extrabold text-xl text-[#C8743B] tabular-nums">
              {snapshot.role === 'boka' ? `${snapshot.runnersSafe}/${snapshot.totalRunners}` : `${snapshot.currentCase}/${snapshot.cases}`}
            </span>
          </div>
          <span className="hidden sm:block h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
          <div className="hidden sm:block leading-none">
            <span className="block text-[10px] font-bold text-[#B91C1C]">{t.bokaLabel}</span>
            <span className="block font-display font-extrabold text-xl text-[#D93829] tabular-nums">
              {snapshot.totalBokas}
            </span>
          </div>
          <span className="hidden sm:block h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
          <span
            data-testid="hud-difficulty"
            className={`hidden sm:inline-flex items-center px-2 py-1 rounded-lg border-2 border-[#241913] font-display font-bold text-xs leading-none whitespace-nowrap ${diffBadge.cls}`}
          >
            {diffBadge.label}
          </span>
          {snapshot.roomCode && (
            <>
              <span className="h-6 w-[1.5px] bg-[#DFCBB0]" aria-hidden="true" />
              <span
                data-testid="hud-room-code"
                className="inline-flex items-center px-2 py-1 rounded-lg bg-[#241913] text-[#F2C12E] font-display font-extrabold text-[11px] sm:text-xs tracking-widest leading-none whitespace-nowrap"
              >
                {snapshot.roomCode}
              </span>
            </>
          )}
        </div>

        {/* Right: Rules + Music + Mute + Restart + Pause */}
        <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenRules();
            }}
            aria-label={t.rulesAria}
            className="h-8 sm:h-11 px-2 sm:px-3 rounded-xl bg-[#FFF8EB]/95 hover:bg-[#F5E7CF] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center gap-1.5 cursor-pointer font-display font-bold text-xs sm:text-sm"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">{t.rulesBtn}</span>
          </button>
          <button
            type="button"
            data-testid="hud-music-toggle"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusic();
            }}
            aria-label={musicEnabled ? t.musicOffAria : t.musicOnAria}
            aria-pressed={musicEnabled}
            className={`relative w-8 h-8 sm:w-11 sm:h-11 rounded-xl border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center justify-center cursor-pointer transition-colors ${
              musicEnabled && !muted ? 'bg-[#F2C12E] text-[#241913]' : 'bg-[#FFF8EB]/95 text-[#6E4F3A]'
            }`}
          >
            <Music className="w-4 h-4 sm:w-5 sm:h-5" />
            {!musicEnabled && (
              <span className="absolute w-5 sm:w-6 h-[2.5px] bg-[#D93829] rotate-45 rounded-full" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? t.unmuteAria : t.muteAria}
            className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-[#FFF8EB]/95 hover:bg-[#F5E7CF] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
          {snapshot.playMode === 'online' ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onLeaveOnline?.();
              }}
              aria-label={t.onlineLeaveBtn}
              className="h-8 sm:h-11 px-2.5 sm:px-3 rounded-xl bg-[#FDE8E4] hover:bg-[#FAD1C9] text-[#9B1C1C] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center justify-center cursor-pointer font-display font-bold text-xs sm:text-sm"
            >
              {t.onlineLeaveBtn}
            </button>
          ) : (
            <>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRestart();
                }}
                aria-label={t.restartAria}
                className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-[#FFF8EB]/95 hover:bg-[#F5E7CF] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPause();
                }}
                aria-label={t.pauseAria}
                className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-[#FFF8EB]/95 hover:bg-[#F5E7CF] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] flex items-center justify-center cursor-pointer"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {snapshot.eventBanner && (
        <div className="flex justify-center">
          <div className="px-3 py-1 rounded-lg bg-[#241913] text-[#F2C12E] font-display font-bold text-xs shadow-sm whitespace-nowrap">
            {snapshot.eventBanner}
          </div>
        </div>
      )}
    </div>
  );
};
