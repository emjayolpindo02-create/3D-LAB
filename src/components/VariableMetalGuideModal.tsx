import { useEffect } from 'react';
import { BookOpenCheck, X } from 'lucide-react';
import { VariableMetalGuidePanel } from './VariableMetalGuidePanel';

interface VariableMetalGuideModalProps {
  open: boolean;
  defaultRuleContext?: 3 | 7;
  onClose: () => void;
}

export function VariableMetalGuideModal({
  open,
  defaultRuleContext = 3,
  onClose,
}: VariableMetalGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="variable-metal-guide-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/80 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="variable-metal-modal-title"
        data-testid="variable-metal-guide-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_24px_60px_rgba(39,54,77,0.22)] overflow-hidden text-[#27364d] my-auto"
      >
        {/* Light Bright-Blue Header Bar */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#2f80ed] text-[#ffffff]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-[#ffffff] text-[#2f80ed] border-2 border-[#ffd45e] shrink-0">
              <BookOpenCheck className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#ffd45e] uppercase tracking-wider">
                Subtopic 3 &amp; Subtopic 7 · Reference Table
              </p>
              <h2
                id="variable-metal-modal-title"
                className="font-display text-xl sm:text-2xl uppercase tracking-wide truncate"
              >
                Stock vs. Traditional Nomenclature Guide
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-variable-metal-modal"
            onClick={onClose}
            aria-label="Close Stock vs Traditional Table"
            className="w-11 h-11 rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 flex items-center justify-center text-[#ffffff] cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Light Scrollable Content */}
        <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto bg-[#f5fbff]">
          <VariableMetalGuidePanel defaultRuleContext={defaultRuleContext} />
        </div>
      </section>
    </div>
  );
}
