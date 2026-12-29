import React from 'react';
import { BookOpen, Globe, Music, Play, User, Users, Volume2, VolumeX, Wifi } from 'lucide-react';
import { CaseCount, Difficulty, GameConfig, Language, PlayerRole, PlayMode, TeamSize, TerrainTheme } from '../game/types';
import { getText } from '../game/i18n';
import heroLandscape from '../assets/images/vitsilia_hero_landscape_1798440396870.jpg';
import heroPortrait from '../assets/images/vitsilia_hero_portrait_1798440396179.jpg';

interface TitleScreenProps {
  config: GameConfig;
  lang: Language;
  muted: boolean;
  musicEnabled: boolean;
  onChangeConfig: (next: GameConfig) => void;
  onStart: () => void;
  onOpenRules: () => void;
  onToggleLang: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  config,
  lang,
  muted,
  musicEnabled,
  onChangeConfig,
  onStart,
  onOpenRules,
  onToggleLang,
  onToggleMute,
  onToggleMusic,
}) => {
  const t = getText(lang);

  const setTerrain = (terrain: TerrainTheme) => onChangeConfig({ ...config, terrain });
  const setRole = (role: PlayerRole) => onChangeConfig({ ...config, role });
  const setPlayMode = (playMode: PlayMode) => onChangeConfig({ ...config, playMode });
  const setDifficulty = (difficulty: Difficulty) => onChangeConfig({ ...config, difficulty });
  const setCases = (cases: CaseCount) => onChangeConfig({ ...config, cases });
  const setTeamSize = (teamSize: TeamSize) => onChangeConfig({ ...config, teamSize });

  return (
    <div
      data-screen="title-hero"
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-hidden"
    >
      {/* Full-bleed illustrated Malagasy hero backdrop (court stays hidden until Manomboka!) */}
      <picture className="pointer-events-none fixed inset-0 -z-10 block h-full w-full">
        <source media="(max-aspect-ratio: 1/1)" srcSet={heroPortrait} />
        <img
          src={heroLandscape}
          alt={t.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[center_42%] sm:object-[center_46%]"
        />
      </picture>

      {/* Soft top/bottom atmospheric scrim so emblem & menu stay razor-sharp while kids shine in center */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(40,95,148,0.22) 0%, rgba(255,248,235,0) 24%, rgba(255,248,235,0) 64%, rgba(36,25,19,0.52) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top row: Title Emblem + FR/MG, Music & Mute */}
      <div className="relative flex items-center sm:items-start justify-between gap-2 w-full p-2.5 sm:p-5 pointer-events-none">
        <div className="hidden sm:block sm:w-28" aria-hidden="true" />

        <div className="flex flex-col items-start sm:items-center pointer-events-none min-w-0 drop-shadow-[0_6px_12px_rgba(36,25,19,0.24)]">
          <svg
            viewBox="0 0 420 108"
            className="w-[186px] min-[400px]:w-[205px] sm:w-[348px] md:w-[392px] h-auto max-w-full"
            role="img"
            aria-label={t.title}
          >
            <rect x="24" y="18" width="372" height="70" rx="20" fill="rgba(36,25,19,0.52)" />
            <rect x="24" y="12" width="372" height="70" rx="20" fill="#FFF8EB" stroke="#241913" strokeWidth="4.5" />
            <clipPath id="titleRibbonClip">
              <rect x="26" y="69" width="368" height="12" rx="4" />
            </clipPath>
            <g clipPath="url(#titleRibbonClip)">
              <rect x="26" y="69" width="124" height="12" fill="#D93829" />
              <rect x="150" y="69" width="120" height="12" fill="#4F9A3D" />
              <rect x="270" y="69" width="124" height="12" fill="#F2C12E" />
            </g>
            <g transform="translate(58, 47) scale(0.7)">
              <path d="M-8,18 Q-9,-2 -5,-12 L-13,-18 L-5,-16 L0,-24 L6,-16 L14,-18 L6,-10 Q8,2 9,18 Z" fill="#A86E4B" stroke="#241913" strokeWidth="2.4" />
              <ellipse cx="0" cy="-22" rx="17" ry="8" fill="#4F9A3D" stroke="#241913" strokeWidth="2.4" />
              <ellipse cx="-3" cy="-25" rx="9" ry="4" fill="#82C75C" />
            </g>
            <g transform="translate(362, 42)">
              <circle cx="0" cy="0" r="12.5" fill="#F2C12E" stroke="#241913" strokeWidth="2.5" />
              <circle cx="-3" cy="-3" r="3.8" fill="#FFF6C2" />
            </g>
            <text
              x="210"
              y="52"
              textAnchor="middle"
              fill="#241913"
              fontFamily="Bricolage Grotesque, Trebuchet MS, system-ui, sans-serif"
              fontSize="40"
              fontWeight="800"
              letterSpacing="-0.5"
            >
              Vitsilia Gasy
            </text>
          </svg>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.langToggleAria}
            className="h-9 sm:h-11 px-2 sm:px-3 rounded-xl bg-[#FFF8EB]/95 text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] active:translate-y-[2px] active:shadow-[0_1px_0_#241913] font-display font-bold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{t.langToggle}</span>
          </button>
          <button
            type="button"
            data-testid="music-toggle"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusic();
            }}
            aria-label={musicEnabled ? t.musicOffAria : t.musicOnAria}
            aria-pressed={musicEnabled}
            tabIndex={-1}
            className={`relative h-9 w-9 sm:h-11 sm:w-11 rounded-xl border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] active:translate-y-[2px] active:shadow-[0_1px_0_#241913] flex items-center justify-center cursor-pointer transition-colors ${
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
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? t.unmuteAria : t.muteAria}
            tabIndex={-1}
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl bg-[#FFF8EB]/95 text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] active:translate-y-[2px] active:shadow-[0_1px_0_#241913] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Bottom compact menu dock keeping the illustrated children playing Vitsilia wide open */}
      <div className="relative flex flex-col items-center w-full max-w-[960px] mx-auto px-3 pb-3 sm:px-5 sm:pb-4 gap-1.5 pointer-events-auto">
        <div className="w-full rounded-2xl bg-[#FFF8EB]/93 backdrop-blur-[3px] border-[3px] border-[#241913] shadow-[0_6px_0_#241913] overflow-hidden">
          <div className="h-2 w-full lamba-stripe" aria-hidden="true" />

          <div className="p-2 sm:p-3 flex flex-col gap-2">
            {/* Compact Play Mode Bar: Solo / 2J Local / En ligne (max 6) */}
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
              {(
                [
                  { id: 'solo', label: t.modeSolo, Icon: User },
                  { id: 'local', label: t.modeLocal, Icon: Users },
                  { id: 'online', label: t.modeOnline, Icon: Wifi },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = config.playMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-playmode={id}
                    onClick={() => setPlayMode(id)}
                    aria-pressed={active}
                    className={`h-8 sm:h-9 px-1.5 sm:px-2 rounded-lg border-2 border-[#241913] font-display font-bold text-[11px] min-[420px]:text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#241913] text-[#F2C12E] shadow-[0_2px_0_#241913]'
                        : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                    }`}
                  >
                    <Icon className="hidden min-[420px]:block w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Desktop wide row: Terrain + Role side-by-side so panel stays super low and reveals the kids! */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5 sm:gap-2">
              {/* Terrain: An-tsaha / An-tanana */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTerrain('antsaha')}
                  aria-pressed={config.terrain === 'antsaha'}
                  className={`min-h-[46px] sm:min-h-[50px] px-2.5 py-1.5 rounded-xl border-[2.5px] border-[#241913] text-left cursor-pointer flex items-center gap-2 transition-colors ${
                    config.terrain === 'antsaha'
                      ? 'bg-[#4F9A3D] text-[#FFF8EB] shadow-[0_3px_0_#241913]'
                      : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#EED9B5]'
                  }`}
                >
                  <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" aria-hidden="true">
                    <path d="M11 24 Q10 15 12 10 L8 7 L12 8 L14 4 L16 8 L20 7 L16 10 Q18 15 17 24 Z" fill="#A86E4B" stroke="#241913" strokeWidth="1.6" />
                    <ellipse cx="14" cy="7" rx="9" ry="4.2" fill="#7BC456" stroke="#241913" strokeWidth="1.6" />
                  </svg>
                  <span className="min-w-0">
                    <span className="block font-display font-bold text-sm leading-tight truncate">{t.antsaha}</span>
                    <span className={`hidden sm:block text-[10.5px] leading-tight truncate ${config.terrain === 'antsaha' ? 'text-[#EFFBE7]' : 'text-[#5C4433]'}`}>{t.antsahaSub}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTerrain('antanana')}
                  aria-pressed={config.terrain === 'antanana'}
                  className={`min-h-[46px] sm:min-h-[50px] px-2.5 py-1.5 rounded-xl border-[2.5px] border-[#241913] text-left cursor-pointer flex items-center gap-2 transition-colors ${
                    config.terrain === 'antanana'
                      ? 'bg-[#C8743B] text-[#FFF8EB] shadow-[0_3px_0_#241913]'
                      : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#EED9B5]'
                  }`}
                >
                  <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" aria-hidden="true">
                    <rect x="6" y="13" width="16" height="11" fill="#E88358" stroke="#241913" strokeWidth="1.6" />
                    <polygon points="3,13 14,5 25,13" fill="#7D3B26" stroke="#241913" strokeWidth="1.6" />
                    <rect x="12" y="17" width="4" height="7" fill="#4E2A1A" />
                  </svg>
                  <span className="min-w-0">
                    <span className="block font-display font-bold text-sm leading-tight truncate">{t.antanana}</span>
                    <span className={`hidden sm:block text-[10.5px] leading-tight truncate ${config.terrain === 'antanana' ? 'text-[#FFF2E0]' : 'text-[#5C4433]'}`}>{t.antananaSub}</span>
                  </span>
                </button>
              </div>

              {/* Role Choice: Enjehana / Boka (or Local 2P assignment badge) */}
              {config.playMode === 'local' ? (
                <div className="min-h-[44px] sm:min-h-[50px] px-2.5 py-1.5 rounded-xl bg-[#F5E7CF] border-[2.5px] border-[#241913] flex items-center justify-around gap-2">
                  <span className="font-display font-extrabold text-xs sm:text-sm text-[#2B6EA6] whitespace-nowrap">
                    P1: {t.roleEnjehana}
                  </span>
                  <span className="text-xs font-extrabold text-[#6B4E3B]">VS</span>
                  <span className="font-display font-extrabold text-xs sm:text-sm text-[#D93829] whitespace-nowrap">
                    P2: {t.roleBoka}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-role="enjehana"
                    onClick={() => setRole('enjehana')}
                    aria-pressed={config.role === 'enjehana'}
                    className={`min-h-[44px] sm:min-h-[50px] px-2.5 py-1.5 rounded-xl border-[2.5px] border-[#241913] text-left cursor-pointer flex items-center gap-2 transition-colors ${
                      config.role === 'enjehana'
                        ? 'bg-[#2B6EA6] text-[#FFF8EB] shadow-[0_3px_0_#241913]'
                        : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#EED9B5]'
                    }`}
                  >
                    <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" aria-hidden="true">
                      <circle cx="15" cy="7" r="3.6" fill="#FFE26A" stroke="#241913" strokeWidth="1.6" />
                      <path d="M9 14 L14 12 L19 15 L15 19 L18 24 M13 18 L9 24" fill="none" stroke="#FFF8EB" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M9 14 L14 12 L19 15 L15 19 L18 24 M13 18 L9 24" fill="none" stroke="#241913" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="min-w-0">
                      <span className="block font-display font-bold text-sm leading-tight truncate">{t.roleEnjehana}</span>
                      <span className={`hidden sm:block text-[10.5px] leading-tight truncate ${config.role === 'enjehana' ? 'text-[#E3F2FD]' : 'text-[#5C4433]'}`}>{t.roleEnjehanaSub}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    data-role="boka"
                    onClick={() => setRole('boka')}
                    aria-pressed={config.role === 'boka'}
                    className={`min-h-[44px] sm:min-h-[50px] px-2.5 py-1.5 rounded-xl border-[2.5px] border-[#241913] text-left cursor-pointer flex items-center gap-2 transition-colors ${
                      config.role === 'boka'
                        ? 'bg-[#D93829] text-[#FFF8EB] shadow-[0_3px_0_#241913]'
                        : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#EED9B5]'
                    }`}
                  >
                    <svg viewBox="0 0 28 28" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" aria-hidden="true">
                      <path d="M5 19 L4 10 L10 14 L14 6 L18 14 L24 10 L23 19 Z" fill="#F2C12E" stroke="#241913" strokeWidth="1.7" strokeLinejoin="round" />
                      <circle cx="14" cy="19" r="3.2" fill="#FFF8EB" stroke="#241913" strokeWidth="1.4" />
                    </svg>
                    <span className="min-w-0">
                      <span className="block font-display font-bold text-sm leading-tight truncate">{t.roleBoka}</span>
                      <span className={`hidden sm:block text-[10.5px] leading-tight truncate ${config.role === 'boka' ? 'text-[#FFE7E2]' : 'text-[#5C4433]'}`}>{t.roleBokaSub}</span>
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Settings row: Cases + Team size + Difficulty */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#3D2B1F]">
              <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-3">
                <div className="flex items-center gap-1">
                  <span className="whitespace-nowrap">{t.casesLabel}</span>
                  {([4, 6] as CaseCount[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCases(c)}
                      aria-pressed={config.cases === c}
                      className={`w-8 h-8 sm:w-9 sm:h-8 rounded-lg border-2 border-[#241913] font-display tabular-nums cursor-pointer ${
                        config.cases === c ? 'bg-[#241913] text-[#FFF8EB]' : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <span className="whitespace-nowrap">{t.teamLabel}</span>
                  {([2, 3, 4, 5] as TeamSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setTeamSize(sz)}
                      aria-label={`${t.teamLabel} ${sz}`}
                      aria-pressed={config.teamSize === sz}
                      className={`w-7 h-8 sm:w-8 sm:h-8 rounded-lg border-2 border-[#241913] font-display tabular-nums cursor-pointer ${
                        config.teamSize === sz ? 'bg-[#241913] text-[#FFF8EB]' : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 w-full md:w-auto">
                <span className="whitespace-nowrap shrink-0">{t.diffLabel}</span>
                <div className="grid grid-cols-3 gap-1 flex-1 md:flex-none md:min-w-[270px]">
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
                        className={`h-8 px-2 rounded-lg border-2 border-[#241913] font-display font-bold text-xs whitespace-nowrap cursor-pointer transition-colors ${
                          active ? `${d.activeClass} shadow-[0_2px_0_#241913]` : 'bg-[#F5E7CF] text-[#241913] hover:bg-[#E8D2AB]'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action buttons: Start (or Room Lobby for Online) & Rules */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="flex-1 min-h-[42px] sm:min-h-[46px] px-5 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] font-display font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {config.playMode === 'online' ? (
                  <Wifi className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 fill-[#241913]" />
                )}
                <span>{config.playMode === 'online' ? t.openLobbyBtn : t.startBtn}</span>
              </button>
              <button
                type="button"
                onClick={onOpenRules}
                className="min-h-[42px] sm:min-h-[46px] px-4 rounded-xl bg-[#FFF8EB] hover:bg-[#F5E7CF] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] font-display font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{t.rulesBtn}</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-[11px] sm:text-xs font-medium text-[#FFF8EB] hud-stroke-sm text-center whitespace-nowrap truncate max-w-full">
          {config.playMode === 'local'
            ? t.localControlsHint
            : config.playMode === 'online'
              ? t.onlineMaxHint
              : config.role === 'boka'
                ? t.controlHintBoka
                : t.controlHintEnjehana}
        </p>
      </div>
    </div>
  );
};
