import React from 'react';
import { Clock, Home, Play, RefreshCw, ShieldAlert, Trophy } from 'lucide-react';
import { GameSnapshot, Language } from '../game/types';
import { getText } from '../game/i18n';

interface PauseModalProps {
  lang: Language;
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({ lang, onResume, onRestart, onMenu }) => {
  const t = getText(lang);
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#241913]/55" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div className="w-full max-w-[360px] rounded-2xl bg-[#FFF8EB] border-[3.5px] border-[#241913] shadow-[0_7px_0_#241913] overflow-hidden">
        <div className="h-2.5 w-full lamba-stripe" />
        <div className="p-5 flex flex-col gap-3">
          <h2 id="pause-title" className="font-display font-extrabold text-2xl text-[#241913] text-center mb-1">
            {t.pauseTitle}
          </h2>
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[48px] rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] font-display font-extrabold text-base text-[#241913] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-[#241913]" />
            <span>{t.resumeBtn}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[46px] rounded-xl bg-[#F5E7CF] hover:bg-[#EBD5B1] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] font-display font-bold text-base text-[#241913] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t.restartBtn}</span>
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="w-full min-h-[46px] rounded-xl bg-[#FFF8EB] hover:bg-[#F5E7CF] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] font-display font-bold text-base text-[#241913] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{t.menuBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  snapshot: GameSnapshot;
  lang: Language;
  onPlayAgain: () => void;
  onMenu: () => void;
}

const CONFETTI_BURST: Array<{ tx: string; ty: string; rot: string; color: string; delay: string; w: string }> = [
  { tx: '-88px', ty: '-46px', rot: '-210deg', color: '#D93829', delay: '0.05s', w: '10px' },
  { tx: '86px', ty: '-52px', rot: '240deg', color: '#4F9A3D', delay: '0.08s', w: '10px' },
  { tx: '-64px', ty: '-74px', rot: '180deg', color: '#F2C12E', delay: '0.12s', w: '9px' },
  { tx: '62px', ty: '-78px', rot: '-190deg', color: '#2B6EA6', delay: '0.14s', w: '9px' },
  { tx: '-112px', ty: '-14px', rot: '-300deg', color: '#F2C12E', delay: '0.06s', w: '8px' },
  { tx: '110px', ty: '-18px', rot: '275deg', color: '#D93829', delay: '0.1s', w: '8px' },
  { tx: '-34px', ty: '-88px', rot: '150deg', color: '#4F9A3D', delay: '0.16s', w: '9px' },
  { tx: '30px', ty: '-84px', rot: '-160deg', color: '#F2C12E', delay: '0.18s', w: '9px' },
];

export const GameOverModal: React.FC<GameOverModalProps> = ({ snapshot, lang, onPlayAgain, onMenu }) => {
  const t = getText(lang);
  const headline =
    snapshot.playMode === 'local'
      ? snapshot.winnerSide === 'boka'
        ? t.localWinBoka
        : t.localWinEnjehana
      : snapshot.role === 'boka'
        ? snapshot.outcome === 'win'
          ? t.bokaWinTitle
          : t.bokaLoseTitle
        : snapshot.outcome === 'win'
          ? t.winTitle
          : snapshot.outcome === 'caught'
            ? t.caughtTitle
            : t.timeoutTitle;

  const isWin = snapshot.outcome === 'win';
  const isTimeout = snapshot.outcome === 'timeout';

  return (
    <div
      className={`fixed inset-0 z-30 flex items-center justify-center p-4 animate-backdrop-fade ${
        isWin ? 'bg-[#241913]/42' : 'bg-[#2E1310]/62'
      }`}
      data-outcome={isWin ? 'win' : 'fail'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div
        className={`w-full max-w-[420px] rounded-2xl bg-[#FFF8EB] border-[3.5px] border-[#241913] overflow-hidden ${
          isWin
            ? 'animate-victory-pop shadow-[0_0_32px_rgba(242,193,46,0.55),0_7px_0_#241913]'
            : 'animate-fail-shake shadow-[0_0_26px_rgba(217,56,41,0.38),0_7px_0_#241913]'
        }`}
      >
        <div
          className={`h-3 w-full ${
            isWin ? 'lamba-stripe animate-lamba-shimmer' : 'bg-gradient-to-r from-[#8F2018] via-[#D93829] to-[#8F2018]'
          }`}
        />
        <div className="p-5 flex flex-col gap-4 text-center">
          <div className="relative flex flex-col items-center gap-1.5 pt-1">
            {isWin && (
              <div className="pointer-events-none absolute inset-x-0 top-6 flex items-center justify-center" aria-hidden="true">
                {CONFETTI_BURST.map((piece, idx) => (
                  <span
                    key={idx}
                    className="absolute h-2 rounded-[2px] animate-confetti-piece"
                    style={
                      {
                        width: piece.w,
                        backgroundColor: piece.color,
                        animationDelay: piece.delay,
                        '--tx': piece.tx,
                        '--ty': piece.ty,
                        '--rot': piece.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            <div className="relative flex items-center justify-center">
              {isWin && (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 text-[#F2C12E] absolute -top-2 -left-8 animate-sparkle"
                    aria-hidden="true"
                  >
                    <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4z" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-[#D93829] absolute -top-1 -right-8 animate-sparkle"
                    style={{ animationDelay: '0.35s' }}
                    aria-hidden="true"
                  >
                    <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4z" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-[#4F9A3D] absolute bottom-0 -right-11 animate-sparkle"
                    style={{ animationDelay: '0.65s' }}
                    aria-hidden="true"
                  >
                    <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4z" />
                  </svg>
                </>
              )}

              <div
                className={`w-16 h-16 rounded-2xl border-[2.5px] border-[#241913] shadow-[0_4px_0_#241913] flex items-center justify-center ${
                  isWin ? 'bg-[#F2C12E] animate-trophy-bounce' : 'bg-[#FDE8E4] animate-fail-droop'
                }`}
              >
                {isWin ? (
                  <Trophy className="w-8 h-8 text-[#241913]" />
                ) : isTimeout ? (
                  <Clock className="w-8 h-8 text-[#B91C1C]" />
                ) : (
                  <ShieldAlert className="w-8 h-8 text-[#B91C1C]" />
                )}
              </div>
            </div>

            <h2
              id="gameover-title"
              className={`font-display font-extrabold text-2xl mt-1.5 ${
                isWin ? 'text-[#241913]' : 'text-[#9B1C1C]'
              }`}
            >
              {headline}
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="min-w-0 rounded-xl bg-[#F5E7CF] border-2 border-[#241913] py-2.5 px-1.5">
              <span className="block text-[10.5px] sm:text-[11px] font-bold text-[#6B4E3B] truncate">{t.scoreLabel}</span>
              <span className="block font-display font-extrabold text-xl sm:text-2xl text-[#241913] tabular-nums">{snapshot.score}</span>
            </div>
            <div className="min-w-0 rounded-xl bg-[#F5E7CF] border-2 border-[#241913] py-2.5 px-1.5">
              <span className="block text-[10.5px] sm:text-[11px] font-bold text-[#6B4E3B] truncate">
                {snapshot.role === 'boka' ? t.caughtLabel : t.safeLabel}
              </span>
              <span className={`block font-display font-extrabold text-xl sm:text-2xl tabular-nums ${snapshot.role === 'boka' ? 'text-[#D93829]' : 'text-[#2B6EA6]'}`}>
                {snapshot.role === 'boka' ? snapshot.runnersCaught : snapshot.runnersSafe}/{snapshot.totalRunners}
              </span>
            </div>
            <div className="min-w-0 rounded-xl bg-[#F5E7CF] border-2 border-[#241913] py-2.5 px-1.5">
              <span className="block text-[10.5px] sm:text-[11px] font-bold text-[#6B4E3B] truncate">{t.bestLabel}</span>
              <span className="block font-display font-extrabold text-xl sm:text-2xl text-[#4F9A3D] tabular-nums">{snapshot.bestScore}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-2.5 w-full">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="w-full sm:flex-1 min-w-0 min-h-[48px] px-3 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] active:shadow-[0_2px_0_#241913] font-display font-extrabold text-[15px] sm:text-base flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="truncate">
                {snapshot.playMode === 'online' ? t.onlineLobbyBtn : t.playAgainBtn}
              </span>
            </button>
            <button
              type="button"
              onClick={onMenu}
              className="w-full sm:w-auto min-w-0 min-h-[48px] px-4 rounded-xl bg-[#FFF8EB] hover:bg-[#F5E7CF] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] active:shadow-[0_2px_0_#241913] font-display font-bold text-[15px] sm:text-base flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span className="truncate">{t.menuBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
