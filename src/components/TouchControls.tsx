import React, { useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { Language, PlayerRole } from '../game/types';
import { getText } from '../game/i18n';

interface TouchControlsProps {
  lang: Language;
  role: PlayerRole;
  dashReadyRatio: number;
  onMove: (dx: number, dy: number) => void;
  onDash: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  lang,
  role,
  dashReadyRatio,
  onMove,
  onDash,
}) => {
  const t = getText(lang);
  const actionLabel = role === 'boka' ? t.dashBtnBoka : t.dashBtnEnjehana;
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);
  const maxR = 34;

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

  const dashReady = dashReadyRatio >= 0.99;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 p-4 sm:p-5 pointer-events-none flex items-end justify-between md:hidden">
      {/* Virtual thumbstick */}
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
        className="w-24 h-24 rounded-full bg-[#241913]/30 border-[2.5px] border-[#FFF8EB]/70 pointer-events-auto relative flex items-center justify-center touch-none select-none"
        aria-label="Joystick"
      >
        <div
          className="w-11 h-11 rounded-full bg-[#FFF8EB]/95 border-[2.5px] border-[#241913] shadow-[0_2px_0_#241913]"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Role action button: Hialàna (Enjehana) / Samborina (Boka) */}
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
