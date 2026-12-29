import React from 'react';
import { ArrowLeft, Play, SlidersHorizontal, X } from 'lucide-react';
import { CaseCount, Difficulty, GameConfig, Language, TeamSize } from '../game/types';
import { getText } from '../game/i18n';

interface GameSetupModalProps {
  open: boolean;
  config: GameConfig;
  lang: Language;
  onChangeConfig: (next: GameConfig) => void;
  onConfirmStart: () => void;
  onClose: () => void;
}

export const GameSetupModal: React.FC<GameSetupModalProps> = ({
  open,
  config,
  lang,
  onChangeConfig,
  onConfirmStart,
  onClose,
}) => {
  if (!open) return null;
  const t = getText(lang);

  const setCases = (cases: CaseCount) => onChangeConfig({ ...config, cases });
  const setTeamSize = (teamSize: TeamSize) => onChangeConfig({ ...config, teamSize });
  const setDifficulty = (difficulty: Difficulty) => onChangeConfig({ ...config, difficulty });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#241913]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-setup-title"
      data-testid="game-setup-modal"
    >
      <div className="w-full max-w-[460px] rounded-2xl bg-[#FFF8EB] border-[3.5px] border-[#241913] shadow-[0_7px_0_#241913] overflow-hidden">
        <div className="h-2.5 w-full lamba-stripe" aria-hidden="true" />

        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between border-b-2 border-[#E6D4B8]">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-5 h-5 text-[#C8743B] shrink-0" />
            <h2 id="game-setup-title" className="font-display font-extrabold text-lg sm:text-xl text-[#241913] truncate">
              {t.setupTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-xl bg-[#F5E7CF] hover:bg-[#EBD5B1] border-2 border-[#241913] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#241913]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-4">
          {/* Cases (Efajoro) */}
          <div className="flex flex-col gap-1.5">
            <span className="font-display font-bold text-sm text-[#3D2B1F]">{t.casesLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              {([4, 6] as CaseCount[]).map((c) => {
                const active = config.cases === c;
                return (
                  <button
                    key={c}
                    type="button"
                    data-setup-cases={c}
                    onClick={() => setCases(c)}
                    aria-pressed={active}
                    className={`h-11 rounded-xl border-[2.5px] border-[#241913] font-display font-extrabold text-base tabular-nums cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#241913] text-[#F2C12E] shadow-[0_3px_0_#241913]'
                        : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Team Size (Isan'ny ekipa) */}
          <div className="flex flex-col gap-1.5">
            <span className="font-display font-bold text-sm text-[#3D2B1F]">{t.teamLabel}</span>
            <div className="grid grid-cols-4 gap-2">
              {([2, 3, 4, 5] as TeamSize[]).map((sz) => {
                const active = config.teamSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    data-setup-team={sz}
                    onClick={() => setTeamSize(sz)}
                    aria-label={`${t.teamLabel} ${sz}`}
                    aria-pressed={active}
                    className={`h-11 rounded-xl border-[2.5px] border-[#241913] font-display font-extrabold text-base tabular-nums cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#241913] text-[#F2C12E] shadow-[0_3px_0_#241913]'
                        : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty (Ambaratonga / Niveau) */}
          <div className="flex flex-col gap-1.5">
            <span className="font-display font-bold text-sm text-[#3D2B1F]">{t.diffLabel}</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'mora', label: t.diffMora, activeClass: 'bg-[#4F9A3D] text-[#FFF8EB]' },
                  { id: 'antonony', label: t.diffAntonony, activeClass: 'bg-[#F2C12E] text-[#241913]' },
                  { id: 'sarotra', label: t.diffSarotra, activeClass: 'bg-[#D93829] text-[#FFF8EB]' },
                ] as const
              ).map((d) => {
                const active = config.difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    data-difficulty={d.id}
                    onClick={() => setDifficulty(d.id)}
                    aria-pressed={active}
                    className={`h-11 px-2 rounded-xl border-[2.5px] border-[#241913] font-display font-extrabold text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors ${
                      active ? `${d.activeClass} shadow-[0_3px_0_#241913]` : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action buttons inside container */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              data-confirm-start="true"
              onClick={onConfirmStart}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-[#241913]" />
              <span>{t.startBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-3.5 rounded-xl bg-[#FFF8EB] hover:bg-[#F5E7CF] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] active:translate-y-[2px] font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
