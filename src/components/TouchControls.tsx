import React, { useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { Language, PlayerRole, PlayMode } from '../game/types';
import { getText } from '../game/i18n';

interface VirtualStickProps {
  ringClass: string;
  label: string;
  sizeClass?: string;
  maxR?: number;
  onMove: (dx: number, dy: number) => void;
}

const VirtualStick: React.FC<VirtualStickProps> = ({
  ringClass,
  label,
  sizeClass = 'w-24 h-24',
  maxR = 34,
  onMove,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        activePointerRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
      className={`${sizeClass} rounded-full border-[2.5px] pointer-events-auto relative flex items-center justify-center touch-none select-none ${ringClass}`}
      aria-label={label}
    >
      <div
        className="w-10 h-10 rounded-full bg-[#FFF8EB]/95 border-[2.5px] border-[#241913] shadow-[0_2px_0_#241913]"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
};

interface TouchControlsProps {
  lang: Language;
  role: PlayerRole;
  playMode?: PlayMode;
  dashReadyRatio: number;
  dashReadyRatioP2?: number;
  onMove: (dx: number, dy: number) => void;
  onDash: () => void;
  onMoveP2?: (dx: number, dy: number) => void;
  onDashP2?: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  lang,
  role,
  playMode = 'solo',
  dashReadyRatio,
  dashReadyRatioP2 = 1,
  onMove,
  onDash,
  onMoveP2,
  onDashP2,
}) => {
  const t = getText(lang);

  if (playMode === 'local' && onMoveP2 && onDashP2) {
    const ready1 = dashReadyRatio >= 0.99;
    const ready2 = dashReadyRatioP2 >= 0.99;
    return (
      <div className="fixed inset-x-0 bottom-0 z-20 p-3 pointer-events-none flex items-end justify-between md:hidden">
        <div className="flex items-end gap-2">
          <VirtualStick
            label="P1 Enjehana"
            sizeClass="w-20 h-20"
            maxR={26}
            ringClass="bg-[#2B6EA6]/25 border-[#FFF8EB]/75"
            onMove={onMove}
          />
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onDash();
            }}
            className={`w-14 h-14 rounded-full border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] pointer-events-auto flex flex-col items-center justify-center touch-none cursor-pointer ${
              ready1 ? 'bg-[#F2C12E] text-[#241913]' : 'bg-[#FFF8EB]/65 text-[#6B4E3B]'
            }`}
            aria-label={t.dashBtnEnjehana}
          >
            <Zap className="w-4 h-4 fill-current" />
            <span className="font-display font-extrabold text-[9px] leading-none">P1</span>
          </button>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onDashP2();
            }}
            className={`w-14 h-14 rounded-full border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] pointer-events-auto flex flex-col items-center justify-center touch-none cursor-pointer ${
              ready2 ? 'bg-[#D93829] text-[#FFF8EB]' : 'bg-[#FFF8EB]/65 text-[#6B4E3B]'
            }`}
            aria-label={t.dashBtnBoka}
          >
            <Zap className="w-4 h-4 fill-current" />
            <span className="font-display font-extrabold text-[9px] leading-none">P2</span>
          </button>
          <VirtualStick
            label="P2 Boka"
            sizeClass="w-20 h-20"
            maxR={26}
            ringClass="bg-[#D93829]/25 border-[#FFF8EB]/75"
            onMove={onMoveP2}
          />
        </div>
      </div>
    );
  }

  const actionLabel = role === 'boka' ? t.dashBtnBoka : t.dashBtnEnjehana;
  const dashReady = dashReadyRatio >= 0.99;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 p-4 sm:p-5 pointer-events-none flex items-end justify-between md:hidden">
      <VirtualStick
        label="Joystick"
        ringClass="bg-[#241913]/30 border-[#FFF8EB]/70"
        onMove={onMove}
      />

      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          onDash();
        }}
        aria-label={actionLabel}
        className={`w-[86px] h-[86px] px-1 rounded-full border-[3px] border-[#241913] shadow-[0_4px_0_#241913] active:translate-y-[2px] pointer-events-auto flex flex-col items-center justify-center gap-0.5 cursor-pointer touch-none ${
          dashReady
            ? role === 'boka'
              ? 'bg-[#D93829] text-[#FFF8EB]'
              : 'bg-[#F2C12E] text-[#241913]'
            : 'bg-[#FFF8EB]/65 text-[#6B4E3B]'
        }`}
      >
        <Zap className="w-5 h-5 fill-current shrink-0" />
        <span className="font-display font-extrabold text-[11px] leading-tight text-center">{actionLabel}</span>
      </button>
    </div>
  );
};
