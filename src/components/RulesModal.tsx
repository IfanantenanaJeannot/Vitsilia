import React from 'react';
import { X } from 'lucide-react';
import { Language } from '../game/types';
import { getText } from '../game/i18n';

interface RulesModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, lang, onClose }) => {
  if (!open) return null;
  const t = getText(lang);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#241913]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[88vh] flex flex-col rounded-2xl bg-[#FFF8EB] border-[3.5px] border-[#241913] shadow-[0_7px_0_#241913] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-2.5 w-full lamba-stripe shrink-0" />

        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#E6D5B8] shrink-0">
          <h2 id="rules-modal-title" className="font-display font-extrabold text-2xl text-[#241913]">
            {t.rulesTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-10 h-10 rounded-xl bg-[#F5E7CF] hover:bg-[#EAD4AE] border-2 border-[#241913] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-[#241913]" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-[#2F2119]">
          <section>
            <h3 className="font-display font-bold text-base text-[#A84D1F] mb-1">{t.rulesIntroTitle}</h3>
            <p>{t.rulesIntroBody}</p>
          </section>

          <section className="space-y-2 border-t border-[#E6D5B8] pt-3">
            <h3 className="font-display font-bold text-base text-[#A84D1F]">{t.rulesRolesTitle}</h3>
            <p>• {t.rulesRoleEnjehana}</p>
            <p>• {t.rulesRoleBoka}</p>
          </section>

          <section className="border-t border-[#E6D5B8] pt-3">
            <h3 className="font-display font-bold text-base text-[#A84D1F] mb-1">{t.rulesMovementTitle}</h3>
            <p>{t.rulesMovementBody}</p>
          </section>

          <section className="border-t border-[#E6D5B8] pt-3">
            <h3 className="font-display font-bold text-base text-[#A84D1F] mb-1">{t.rulesScoreTitle}</h3>
            <p>{t.rulesScoreBody}</p>
          </section>

          <p className="text-xs text-[#6B4E3B] border-t border-[#E6D5B8] pt-3">{t.rulesRespectNote}</p>
        </div>

        <div className="px-5 py-3 border-t-2 border-[#E6D5B8] bg-[#F8ECD5] shrink-0 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-xl bg-[#F2C12E] hover:bg-[#F7CF4F] text-[#241913] border-[2.5px] border-[#241913] shadow-[0_3px_0_#241913] font-display font-bold text-base cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
