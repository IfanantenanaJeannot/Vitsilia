import React, { useState } from 'react';
import { Check, Copy, Crown, Link2, LogOut, Play, Users, Wifi, X } from 'lucide-react';
import { formatPlayerLabel, MAX_ONLINE_PLAYERS, normalizeRoomCode, RoomStatePayload } from '../game/multiplayer';
import { CaseCount, Difficulty, Language, PlayerRole, TerrainTheme } from '../game/types';
import { getText } from '../game/i18n';

interface OnlineLobbyModalProps {
  open: boolean;
  lang: Language;
  status: 'disconnected' | 'connecting' | 'connected';
  clientId: string | null;
  room: RoomStatePayload | null;
  errorMsg: string | null;
  initialJoinCode?: string;
  defaultTerrain: TerrainTheme;
  defaultDifficulty: Difficulty;
  defaultCases: CaseCount;
  defaultRole: PlayerRole;
  onClose: () => void;
  onCreateRoom: (params: {
    name: string;
    terrain: TerrainTheme;
    difficulty: Difficulty;
    cases: CaseCount;
    role: PlayerRole;
  }) => void;
  onJoinRoom: (params: { code: string; name: string; role: PlayerRole }) => void;
  onLeaveRoom: () => void;
  onSetRole: (role: PlayerRole) => void;
  onUpdateSettings: (settings: { terrain?: TerrainTheme; difficulty?: Difficulty; cases?: CaseCount }) => void;
  onStartMatch: () => void;
}

export const OnlineLobbyModal: React.FC<OnlineLobbyModalProps> = ({
  open,
  lang,
  status,
  clientId,
  room,
  errorMsg,
  initialJoinCode = '',
  defaultTerrain,
  defaultDifficulty,
  defaultCases,
  defaultRole,
  onClose,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onSetRole,
  onUpdateSettings,
  onStartMatch,
}) => {
  const t = getText(lang);
  const [name, setName] = useState<string>(() => {
    try {
      return localStorage.getItem('vitsilia_gasy_player_name') || '';
    } catch {
      return '';
    }
  });
  const [joinCode, setJoinCode] = useState<string>(() => normalizeRoomCode(initialJoinCode));
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!open) return null;

  const persistName = (val: string) => {
    const clean = val.slice(0, 14);
    setName(clean);
    try {
      localStorage.setItem('vitsilia_gasy_player_name', clean);
    } catch {
      // ignore storage errors
    }
  };

  const handleCreate = () => {
    onCreateRoom({
      name: name.trim(),
      terrain: defaultTerrain,
      difficulty: defaultDifficulty,
      cases: defaultCases,
      role: defaultRole,
    });
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeRoomCode(joinCode);
    onJoinRoom({
      code: cleaned,
      name: name.trim(),
      role: defaultRole,
    });
  };

  const copyText = async (text: string, which: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (which === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    }
  };

  const isHost = room !== null && clientId !== null && room.hostId === clientId;
  const myPlayer = room?.players.find((p) => p.id === clientId);
  const shareUrl = room ? `${window.location.origin}${window.location.pathname}?room=${room.code}` : '';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#241913]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-lobby-title"
      data-testid="online-lobby-modal"
    >
      <div className="w-full max-w-[480px] max-h-[92dvh] flex flex-col rounded-2xl bg-[#FFF8EB] border-[3.5px] border-[#241913] shadow-[0_7px_0_#241913] overflow-hidden">
        <div className="h-2.5 w-full lamba-stripe shrink-0" aria-hidden="true" />

        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between border-b-2 border-[#E6D4B8] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Wifi className="w-5 h-5 text-[#2B6EA6] shrink-0" />
            <h2 id="online-lobby-title" className="font-display font-extrabold text-lg sm:text-xl text-[#241913] truncate">
              {t.onlineTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (room) onLeaveRoom();
              onClose();
            }}
            aria-label={t.closeBtn}
            className="w-9 h-9 rounded-xl bg-[#F5E7CF] hover:bg-[#EBD5B1] border-2 border-[#241913] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#241913]" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-3.5">
          {errorMsg && (
            <div className="px-3 py-2 rounded-xl bg-[#FDE8E4] border-2 border-[#D93829] text-[#9B1C1C] font-bold text-xs sm:text-sm text-center">
              {errorMsg}
            </div>
          )}

          {!room ? (
            <>
              <div className="flex flex-col gap-1">
                <label htmlFor="player-name-input" className="text-xs font-bold text-[#6B4E3B]">
                  {t.onlineNameLabel}
                </label>
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={14}
                  value={name}
                  onChange={(e) => persistName(e.target.value)}
                  placeholder={t.onlineNamePlaceholder}
                  className="h-11 px-3 rounded-xl bg-white border-[2.5px] border-[#241913] font-display font-bold text-base text-[#241913] focus:outline-none focus:ring-2 focus:ring-[#F2C12E]"
                />
              </div>

              <button
                type="button"
                data-testid="create-room-btn"
                onClick={handleCreate}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-5 h-5" />
                <span>{t.onlineCreateBtn}</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-bold text-[#8A6D57]">
                <span className="h-[1.5px] flex-1 bg-[#E6D4B8]" />
                <span>{t.onlineOr}</span>
                <span className="h-[1.5px] flex-1 bg-[#E6D4B8]" />
              </div>

              <form onSubmit={handleJoin} className="flex items-center gap-2">
                <input
                  type="text"
                  data-testid="join-code-input"
                  value={joinCode}
                  onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                  placeholder={t.onlineCodePlaceholder}
                  maxLength={5}
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-white border-[2.5px] border-[#241913] font-display font-extrabold tracking-[0.22em] text-center uppercase text-base text-[#241913] focus:outline-none focus:ring-2 focus:ring-[#2B6EA6]"
                />
                <button
                  type="submit"
                  data-testid="join-room-btn"
                  className="h-11 px-4 rounded-xl bg-[#2B6EA6] hover:bg-[#3582C4] text-[#FFF8EB] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] active:translate-y-[2px] font-display font-bold text-sm cursor-pointer whitespace-nowrap"
                >
                  {t.onlineJoinBtn}
                </button>
              </form>

              <p className="text-xs text-[#6B4E3B] text-center font-medium">
                {status === 'connecting' ? t.onlineConnecting : t.onlineMaxHint}
              </p>
            </>
          ) : (
            <>
              {/* Shareable Room Code Card */}
              <div className="rounded-xl bg-[#F5E7CF] border-[2.5px] border-[#241913] p-3 flex flex-col items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B4E3B]">
                  {t.onlineRoomCode}
                </span>
                <span
                  data-testid="room-code-display"
                  className="font-display font-extrabold text-3xl tracking-[0.28em] text-[#241913] pl-[0.28em] tabular-nums"
                >
                  {room.code}
                </span>
                <div className="flex items-center gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => copyText(room.code, 'code')}
                    className="flex-1 h-9 px-2.5 rounded-lg bg-[#FFF8EB] hover:bg-white border-2 border-[#241913] font-display font-bold text-xs text-[#241913] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-[#4F9A3D]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="truncate">{copiedCode ? t.onlineCopied : t.onlineCopyCode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText(shareUrl, 'link')}
                    className="flex-1 h-9 px-2.5 rounded-lg bg-[#FFF8EB] hover:bg-white border-2 border-[#241913] font-display font-bold text-xs text-[#241913] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-[#4F9A3D]" /> : <Link2 className="w-3.5 h-3.5" />}
                    <span className="truncate">{copiedLink ? t.onlineCopied : t.onlineCopyLink}</span>
                  </button>
                </div>
              </div>

              {/* Player Roster (max 6) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#6B4E3B]">
                  <span>
                    {t.onlinePlayersCount} ({room.players.length}/{MAX_ONLINE_PLAYERS})
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSetRole('enjehana')}
                      className={`px-2 py-0.5 rounded-md border-2 border-[#241913] text-[11px] font-display font-bold cursor-pointer ${
                        myPlayer?.role === 'enjehana' ? 'bg-[#2B6EA6] text-white' : 'bg-[#FFF8EB] text-[#241913]'
                      }`}
                    >
                      {t.roleEnjehana}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetRole('boka')}
                      className={`px-2 py-0.5 rounded-md border-2 border-[#241913] text-[11px] font-display font-bold cursor-pointer ${
                        myPlayer?.role === 'boka' ? 'bg-[#D93829] text-white' : 'bg-[#FFF8EB] text-[#241913]'
                      }`}
                    >
                      {t.roleBoka}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {room.players.map((p, idx) => {
                    const slotLabel = formatPlayerLabel(p.slot || idx + 1);
                    const hasCustomName = p.name && p.name.toUpperCase() !== slotLabel;
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white border-2 border-[#241913]"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-[#D9A21B] shrink-0" aria-label={t.onlineHostBadge} />}
                          <span className="px-1.5 py-0.5 rounded bg-[#241913] text-[#F2C12E] font-display font-extrabold text-[10px] leading-none shrink-0">
                            {slotLabel}
                          </span>
                          <span className="font-display font-bold text-xs sm:text-sm text-[#241913] truncate">
                            {hasCustomName ? p.name : ''}
                            {p.id === clientId ? (hasCustomName ? ' ★' : '★') : ''}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md border border-[#241913] text-[10px] font-display font-extrabold shrink-0 ${
                            p.role === 'boka' ? 'bg-[#D93829] text-[#FFF8EB]' : 'bg-[#2B6EA6] text-[#FFF8EB]'
                          }`}
                        >
                          {p.role === 'boka' ? t.roleBoka : t.roleEnjehana}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Host Controls */}
              {isHost && (
                <div className="flex flex-col gap-2 pt-1 border-t-2 border-[#E6D4B8]">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ terrain: 'antsaha' })}
                      className={`h-8 rounded-lg border-2 border-[#241913] font-display font-bold text-xs cursor-pointer ${
                        room.terrain === 'antsaha' ? 'bg-[#4F9A3D] text-[#FFF8EB]' : 'bg-[#F5E7CF] text-[#241913]'
                      }`}
                    >
                      {t.antsaha}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ terrain: 'antanana' })}
                      className={`h-8 rounded-lg border-2 border-[#241913] font-display font-bold text-xs cursor-pointer ${
                        room.terrain === 'antanana' ? 'bg-[#C8743B] text-[#FFF8EB]' : 'bg-[#F5E7CF] text-[#241913]'
                      }`}
                    >
                      {t.antanana}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <div className="flex items-center gap-1">
                      <span>{t.casesLabel}</span>
                      {([4, 6] as CaseCount[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onUpdateSettings({ cases: c })}
                          className={`w-7 h-7 rounded-md border-2 border-[#241913] font-display cursor-pointer ${
                            room.cases === c ? 'bg-[#241913] text-[#FFF8EB]' : 'bg-[#F5E7CF] text-[#241913]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      {(['mora', 'antonony', 'sarotra'] as Difficulty[]).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => onUpdateSettings({ difficulty: d })}
                          className={`h-7 px-2 rounded-md border-2 border-[#241913] font-display text-[11px] cursor-pointer ${
                            room.difficulty === d
                              ? d === 'mora'
                                ? 'bg-[#4F9A3D] text-[#FFF8EB]'
                                : d === 'sarotra'
                                  ? 'bg-[#D93829] text-[#FFF8EB]'
                                  : 'bg-[#F2C12E] text-[#241913]'
                              : 'bg-[#F5E7CF] text-[#241913]'
                          }`}
                        >
                          {d === 'mora' ? t.diffMora : d === 'sarotra' ? t.diffSarotra : t.diffAntonony}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center gap-2 pt-1">
                {isHost ? (
                  <button
                    type="button"
                    data-testid="online-start-btn"
                    onClick={onStartMatch}
                    className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-[#241913]" />
                    <span>{t.startBtn}</span>
                  </button>
                ) : (
                  <div className="flex-1 min-h-[46px] px-3 rounded-xl bg-[#F5E7CF] border-2 border-[#241913] font-display font-bold text-xs sm:text-sm text-[#6B4E3B] flex items-center justify-center text-center">
                    {t.onlineWaitingHost}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onLeaveRoom}
                  className="min-h-[46px] px-3.5 rounded-xl bg-[#FFF8EB] hover:bg-[#FDE8E4] text-[#9B1C1C] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.onlineLeaveBtn}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
