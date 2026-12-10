import { useEffect, useRef, useState } from 'react';
import { Droplets, HelpCircle, Sparkles, Volume2, X } from 'lucide-react';
import {
  loadVoicePreferences,
  speakAsDrNomen,
  stopDrNomenSpeech,
} from '../lab/drNomenVoice';
import {
  REAL_LIFE_CASES,
  RealLifeCase,
  WATER_TREATMENT_ENRICHMENT,
} from '../lab/realLifeCasesData';
import { ChemFormula, ChemProse } from './ChemFormula';
import { DrNomenAvatar } from './DrNomenAvatar';

interface RealLifeCasesModalProps {
  open: boolean;
  initialTab?: 'cases' | 'water';
  highlightRuleId?: number | null;
  onClose: () => void;
}

function CaseIllustrationSvg({ caseItem }: { caseItem: RealLifeCase }) {
  return (
    <svg viewBox="0 0 120 76" className="w-24 h-16 shrink-0 rounded-xl border border-[#ffffff] shadow-xs" aria-hidden="true">
      <rect width="120" height="76" rx="10" fill={caseItem.accentBg} />
      <circle cx="96" cy="18" r="22" fill="#ffffff" fillOpacity="0.55" />
      <text x="26" y="47" fontSize="28" textAnchor="middle">
        {caseItem.iconEmoji}
      </text>
      {caseItem.formula && (
        <g transform="translate(50, 22)">
          <rect x="0" y="0" width="62" height="30" rx="8" fill="#ffffff" stroke={caseItem.accentBorder} strokeWidth="2" />
          <text
            x="31"
            y="19.5"
            textAnchor="middle"
            fill="#27364d"
            fontSize="11"
            fontWeight="800"
            fontFamily="monospace"
          >
            {caseItem.formula}
          </text>
        </g>
      )}
    </svg>
  );
}

export function RealLifeCasesModal({
  open,
  initialTab = 'cases',
  highlightRuleId = null,
  onClose,
}: RealLifeCasesModalProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<'cases' | 'water'>(initialTab);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [activeTab, open]);

  useEffect(() => {
    if (!open) {
      stopDrNomenSpeech();
      setIsSpeaking(false);
      return;
    }
    setActiveTab(initialTab);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopDrNomenSpeech();
    };
  }, [open, initialTab, onClose]);

  if (!open) return null;

  const speakLine = (text: string) => {
    const prefs = loadVoicePreferences();
    speakAsDrNomen(text, {
      speed: prefs.speed,
      muted: prefs.muted,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const orderedCases = highlightRuleId
    ? [
        ...REAL_LIFE_CASES.filter((c) => c.relatedSubtopics.includes(highlightRuleId)),
        ...REAL_LIFE_CASES.filter((c) => !c.relatedSubtopics.includes(highlightRuleId)),
      ]
    : REAL_LIFE_CASES;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="real-life-cases-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/88 p-3 sm:p-5 overflow-y-auto"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="real-life-cases-title"
        data-testid="real-life-cases-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_20px_50px_rgba(39,54,77,0.2)] overflow-hidden text-[#27364d]"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#2f80ed] text-[#ffffff]">
          <div className="flex items-center gap-3 min-w-0">
            <Sparkles className="w-6 h-6 text-[#ffd45e] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#fff6df]">
                Why Do I Need to Study This?
              </p>
              <h2
                id="real-life-cases-title"
                className="font-display text-lg sm:text-2xl tracking-wide truncate"
              >
                Real-Life Cases &amp; Water Purification Enrichment
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close real-life cases modal"
            data-testid="close-real-life-cases-button"
            onClick={onClose}
            className="w-11 h-11 rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 flex items-center justify-center text-[#ffffff] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subheader: Dr. Nomen + Tabs */}
        <div className="shrink-0 bg-[#f4faff] border-b border-[#d6ecff] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <DrNomenAvatar isSpeaking={isSpeaking} size="sm" />

          <div
            role="tablist"
            aria-label="Real-Life Cases and Water Enrichment Tabs"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              data-testid="tab-real-life-cases"
              aria-selected={activeTab === 'cases'}
              onClick={() => setActiveTab('cases')}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-sm sm:text-base transition-colors cursor-pointer border ${
                activeTab === 'cases'
                  ? 'bg-[#2f80ed] text-[#ffffff] border-[#1b5ec2] shadow-xs'
                  : 'bg-[#ffffff] text-[#27364d] border-[#8fd3ff] hover:bg-[#e8f6ff]'
              }`}
            >
              8 Real-Life Cases
            </button>
            <button
              type="button"
              role="tab"
              data-testid="tab-water-enrichment"
              aria-selected={activeTab === 'water'}
              onClick={() => setActiveTab('water')}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl font-display text-sm sm:text-base transition-colors cursor-pointer border ${
                activeTab === 'water'
                  ? 'bg-[#2f80ed] text-[#ffffff] border-[#1b5ec2] shadow-xs'
                  : 'bg-[#ffffff] text-[#27364d] border-[#8fd3ff] hover:bg-[#e8f6ff]'
              }`}
            >
              <Droplets className="w-4 h-4 shrink-0" />
              <span>Enrichment: Water Purification</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-5 bg-[#fafdff] space-y-4">
          {activeTab === 'cases' ? (
            <>
              {highlightRuleId && (
                <div className="rounded-xl bg-[#fff6df] border border-[#ffd45e] px-4 py-2.5 text-base font-semibold text-[#27364d]">
                  Showing stories connected to <strong>Subtopic {highlightRuleId}</strong> first!
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orderedCases.map((item) => {
                  const isRevealed = Boolean(revealedIds[item.id]);
                  const matchesHighlight =
                    highlightRuleId !== null && item.relatedSubtopics.includes(highlightRuleId);

                  return (
                    <article
                      key={item.id}
                      data-testid={`real-life-case-${item.id}`}
                      className={`rounded-2xl bg-[#ffffff] border-2 p-4 flex flex-col justify-between gap-3 shadow-xs ${
                        matchesHighlight ? 'border-[#2f80ed] ring-2 ring-[#8fd3ff]/50' : 'border-[#d6ecff]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <span className="inline-block px-2 py-0.5 rounded-md bg-[#e8f6ff] text-[#1b5ec2] text-xs font-extrabold uppercase">
                              Case {item.id} · {item.actor}
                            </span>
                            <h3 className="font-display text-xl text-[#27364d]">{item.title}</h3>
                          </div>
                          <CaseIllustrationSvg caseItem={item} />
                        </div>

                        <p className="text-base text-[#27364d] leading-relaxed">
                          <ChemProse text={item.story} />
                        </p>

                        <div className="rounded-xl bg-[#fff6df] border border-[#ffd45e] px-3.5 py-2.5 text-base font-bold text-[#27364d] flex items-start gap-2">
                          <HelpCircle className="w-5 h-5 text-[#c28100] shrink-0 mt-0.5" />
                          <span>{item.question}</span>
                        </div>
                      </div>

                      {!isRevealed ? (
                        <button
                          type="button"
                          data-testid={`reveal-case-answer-${item.id}`}
                          onClick={() => {
                            setRevealedIds((prev) => ({ ...prev, [item.id]: true }));
                            speakLine(item.answerFromDrNomen);
                          }}
                          className="game-glossy-btn w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold shadow-xs cursor-pointer"
                        >
                          Tap to Reveal Dr. Nomen&apos;s Answer
                        </button>
                      ) : (
                        <div
                          data-testid={`case-answer-box-${item.id}`}
                          className="rounded-xl bg-[#d9f7ea] border-2 border-[#7fdcb8] p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm uppercase text-[#1f6b4b]">
                              Dr. Nomen Says:
                            </span>
                            <button
                              type="button"
                              onClick={() => speakLine(item.answerFromDrNomen)}
                              className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg bg-[#ffffff] hover:bg-[#e8f6ff] border border-[#7fdcb8] text-[#1f6b4b] text-xs font-bold cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Hear Answer</span>
                            </button>
                          </div>
                          <p className="text-base text-[#27364d] leading-relaxed">
                            <ChemProse text={item.answerFromDrNomen} />
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.relatedSubtopics.map((rid) => (
                              <span
                                key={rid}
                                className="px-2 py-0.5 rounded-md bg-[#ffffff] border border-[#7fdcb8] text-xs font-bold text-[#1f6b4b]"
                              >
                                Subtopic {rid}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            /* TAB 2: ENRICHMENT: WATER PURIFICATION AND WASTE TREATMENT */
            <div data-testid="water-enrichment-panel" className="space-y-4">
              <div className="rounded-2xl bg-[#e8f6ff] border-2 border-[#8fd3ff] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <h3 className="font-display text-xl text-[#27364d]">
                    Enrichment: Water Purification and Waste Treatment
                  </h3>
                  <p className="text-base text-[#27364d] leading-relaxed">
                    Clean drinking water and safe wastewater plants rely on exact chemical names and
                    formulas so engineers dose the right coagulants and pH balancers every day.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="hear-water-enrichment-button"
                  onClick={() =>
                    speakLine(
                      'Water treatment plants rely on four key compounds: aluminum sulfate Al2(SO4)3 and iron (III) chloride FeCl3 to clump dirt, plus calcium hydroxide Ca(OH)2 and sodium carbonate Na2CO3 to balance pH and soften water.',
                    )
                  }
                  className="game-glossy-btn inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold shadow-xs cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Summary</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WATER_TREATMENT_ENRICHMENT.map((comp) => (
                  <article
                    key={comp.formula}
                    data-testid={`water-compound-${comp.formula}`}
                    className="rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] p-4 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#d9f7ea] text-[#1f6b4b] text-xs font-extrabold uppercase mb-1">
                          {comp.role}
                        </span>
                        <h4 className="font-display text-xl text-[#27364d] capitalize">
                          {comp.name}
                        </h4>
                        {comp.alternateName && (
                          <p className="text-sm font-semibold text-[#4c5f7a]">
                            Also called: {comp.alternateName}
                          </p>
                        )}
                      </div>
                      <span className="px-3 py-1.5 rounded-xl bg-[#fff6df] border-2 border-[#ffd45e] font-mono text-lg font-extrabold text-[#27364d] shrink-0">
                        <ChemFormula formula={comp.formula} />
                      </span>
                    </div>
                    <p className="text-base text-[#27364d] leading-relaxed">{comp.howItWorks}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3.5 bg-[#f4faff] border-t border-[#d6ecff] flex justify-end">
          <button
            type="button"
            data-testid="real-life-cases-done-button"
            onClick={onClose}
            className="game-glossy-btn min-h-[44px] px-7 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] font-display text-base uppercase tracking-wide shadow-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </section>
    </div>
  );
}
