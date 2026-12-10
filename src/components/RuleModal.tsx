import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Film,
  Lock,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { CrissCrossExample, NomenclatureRule } from '../lab/rulesData';
import { computeCrissCross } from '../lab/crissCross';
import { RuleStatusItem } from '../lab/appsScriptClient';
import { getRealLifeCasesForSubtopic } from '../lab/realLifeCasesData';
import { stopDrNomenSpeech } from '../lab/drNomenVoice';
import { ChemFormula, ChemProse, ChemTokenList } from './ChemFormula';
import { StepByStepPlayer } from './StepByStepPlayer';
import { VariableMetalGuidePanel } from './VariableMetalGuidePanel';

interface RuleModalProps {
  rule: NomenclatureRule | null;
  ruleStatusMap?: Record<number, RuleStatusItem>;
  submittedRuleMap?: Record<number, boolean>;
  lockedRuleMap?: Record<number, boolean>;
  onOpenAssessmentTable?: (ruleId: number) => void;
  onOpenVariableMetalGuide?: (ruleId: 3 | 7) => void;
  onOpenRealLifeCases?: (tab?: 'cases' | 'water', ruleId?: number) => void;
  onOpenVideoLessons?: (ruleId: number) => void;
  onClose: () => void;
  onSelectRule?: (ruleId: number) => void;
}

function isChemicalCell(cell: string): boolean {
  return /^(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)*(?:\^\d*[+-]|[+-])?$/.test(
    cell.trim(),
  );
}

function AnimatedCrossDiagram({
  cation,
  anion,
}: {
  cation: string;
  anion: string;
}) {
  return (
    <div className="inline-flex flex-col items-center select-none">
      <div className="flex items-center gap-6 text-base font-bold text-[#27364d]">
        <span className="text-[#1b5ec2]">
          <ChemFormula formula={cation} />
        </span>
        <span className="text-[#b56700]">
          <ChemFormula formula={anion} />
        </span>
      </div>
      <svg
        width="76"
        height="28"
        viewBox="0 0 76 28"
        fill="none"
        aria-hidden="true"
        className="my-0.5 overflow-visible"
      >
        <defs>
          <marker id="arrowBlueLight" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#2f80ed" />
          </marker>
          <marker id="arrowCoralLight" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#ff6b6b" />
          </marker>
        </defs>
        <line
          x1="22"
          y1="3"
          x2="56"
          y2="24"
          stroke="#2f80ed"
          strokeWidth="2.2"
          strokeDasharray="4 3"
          markerEnd="url(#arrowBlueLight)"
          className="criss-cross-line"
        />
        <line
          x1="54"
          y1="3"
          x2="20"
          y2="24"
          stroke="#ff6b6b"
          strokeWidth="2.2"
          strokeDasharray="4 3"
          markerEnd="url(#arrowCoralLight)"
          className="criss-cross-line-reverse"
        />
      </svg>
    </div>
  );
}

function CrissCrossWorkedRow({ ex }: { ex: CrissCrossExample }) {
  return (
    <tr className="border-t border-[#e1effd] odd:bg-[#ffffff] even:bg-[#f7fbff]">
      <td className="py-3 px-3 align-middle">
        <AnimatedCrossDiagram cation={ex.cation} anion={ex.anion} />
      </td>
      <td className="py-3 px-3 align-middle text-base sm:text-lg text-[#27364d]">
        {ex.rawFormula ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#4c5f7a]">
              <ChemFormula formula={ex.rawFormula} />
            </span>
            <ArrowRight className="w-4 h-4 text-[#2f80ed] shrink-0" />
            <span className="font-bold text-[#1b5ec2]">
              <ChemFormula formula={ex.finalFormula} />
            </span>
            {ex.reducedNote && (
              <span className="text-xs font-semibold text-[#4c5f7a]">({ex.reducedNote})</span>
            )}
          </div>
        ) : (
          <span className="font-bold text-[#1b5ec2]">
            <ChemFormula formula={ex.finalFormula} />
          </span>
        )}
      </td>
      <td className="py-3 px-3 align-middle text-base font-medium text-[#27364d]">
        {ex.name}
      </td>
    </tr>
  );
}

function CrissCrossPracticeBox() {
  // Presets & defaults intentionally avoid worked-example compounds and assessment items
  const [cationSymbol, setCationSymbol] = useState('Sr');
  const [cationChargeInput, setCationChargeInput] = useState('2');
  const [anionSymbol, setAnionSymbol] = useState('PO4');
  const [anionChargeInput, setAnionChargeInput] = useState('3');

  const result = useMemo(() => {
    const cVal = Number.parseInt(cationChargeInput, 10);
    const aVal = Number.parseInt(anionChargeInput, 10);
    return computeCrissCross({
      cationSymbol,
      cationCharge: Number.isNaN(cVal) ? 0 : cVal,
      anionSymbol,
      anionCharge: Number.isNaN(aVal) ? 0 : aVal,
    });
  }, [cationSymbol, cationChargeInput, anionSymbol, anionChargeInput]);

  const applyPreset = (cs: string, cc: string, as: string, ac: string) => {
    setCationSymbol(cs);
    setCationChargeInput(cc);
    setAnionSymbol(as);
    setAnionChargeInput(ac);
  };

  return (
    <section
      aria-label="Interactive Criss-Cross Practice"
      className="mt-6 rounded-2xl border-2 border-[#8fd3ff] bg-[#f4faff] p-4 sm:p-5 text-[#27364d]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="font-display text-lg sm:text-xl text-[#2f80ed]">
          Interactive Criss-Cross Practice
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Sr²⁺ + PO₄³⁻', args: ['Sr', '2', 'PO4', '3'] as const },
            { label: 'Cr³⁺ + O²⁻', args: ['Cr', '3', 'O', '2'] as const },
            { label: 'Ba²⁺ + SiO₄⁴⁻', args: ['Ba', '2', 'SiO4', '4'] as const },
            { label: 'Ti⁴⁺ + O²⁻', args: ['Ti', '4', 'O', '2'] as const },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                applyPreset(
                  preset.args[0],
                  preset.args[1],
                  preset.args[2],
                  preset.args[3],
                )
              }
              className="min-h-[38px] px-3 py-1.5 text-sm font-bold rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] text-[#27364d] border border-[#8fd3ff] transition-colors cursor-pointer whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <label className="flex flex-col gap-1 text-sm font-bold text-[#27364d]">
          <span>Cation Symbol</span>
          <input
            type="text"
            value={cationSymbol}
            maxLength={10}
            onChange={(e) => setCationSymbol(e.target.value)}
            placeholder="e.g. Sr, Cr, NH4"
            className="h-11 px-3 rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] text-base font-medium focus:outline-2 focus:outline-[#2f80ed]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[#27364d]">
          <span>Cation Charge (+)</span>
          <input
            type="number"
            min={1}
            max={8}
            value={cationChargeInput}
            onChange={(e) => setCationChargeInput(e.target.value)}
            aria-label="Cation charge"
            className="h-11 px-3 rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] text-base font-medium tabular-nums focus:outline-2 focus:outline-[#2f80ed]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[#27364d]">
          <span>Anion Symbol</span>
          <input
            type="text"
            value={anionSymbol}
            maxLength={10}
            onChange={(e) => setAnionSymbol(e.target.value)}
            placeholder="e.g. O, NO3, PO4"
            className="h-11 px-3 rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] text-base font-medium focus:outline-2 focus:outline-[#2f80ed]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold text-[#27364d]">
          <span>Anion Charge (−)</span>
          <input
            type="number"
            min={1}
            max={8}
            value={anionChargeInput}
            onChange={(e) => setAnionChargeInput(e.target.value)}
            aria-label="Anion charge"
            className="h-11 px-3 rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] text-base font-medium tabular-nums focus:outline-2 focus:outline-[#2f80ed]"
          />
        </label>
      </div>

      {!result.valid ? (
        <p role="status" className="text-base font-semibold text-[#c93b3b]">
          {result.error}
        </p>
      ) : (
        <div
          data-testid="crisscross-output"
          className="rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 text-lg font-bold text-[#27364d]">
            <span className="font-mono text-[#1b5ec2]">
              <ChemTokenList tokens={result.cationIonTokens} />
            </span>
            <span className="text-[#4c5f7a]">+</span>
            <span className="font-mono text-[#1f6b4b]">
              <ChemTokenList tokens={result.anionIonTokens} />
            </span>
          </div>

          <ArrowRight className="w-5 h-5 text-[#2f80ed] shrink-0" />

          <div className="flex flex-wrap items-center gap-3 text-lg sm:text-xl">
            {result.wasReduced && (
              <>
                <span className="font-mono text-[#4c5f7a]">
                  <ChemTokenList tokens={result.rawFormulaTokens} />
                </span>
                <span className="text-sm font-semibold text-[#4c5f7a]">reduced to</span>
              </>
            )}
            <span className="px-3.5 py-1 rounded-xl bg-[#fff6df] border-2 border-[#ffd45e] font-mono font-extrabold text-[#27364d] text-xl sm:text-2xl">
              <ChemTokenList tokens={result.finalFormulaTokens} />
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

export function RuleModal({
  rule,
  ruleStatusMap,
  submittedRuleMap,
  lockedRuleMap,
  onOpenAssessmentTable,
  onOpenVariableMetalGuide,
  onOpenRealLifeCases,
  onOpenVideoLessons,
  onClose,
  onSelectRule,
}: RuleModalProps) {
  useEffect(() => {
    if (!rule) {
      stopDrNomenSpeech();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopDrNomenSpeech();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopDrNomenSpeech();
    };
  }, [rule, onClose]);

  if (!rule) return null;

  const statusItem = ruleStatusMap?.[rule.id];
  const isPassed = Boolean(statusItem?.passed ?? submittedRuleMap?.[rule.id]);
  const isNextLocked = rule.id < 8 && Boolean(lockedRuleMap?.[rule.id + 1]);
  const attemptsExhausted = Boolean(
    statusItem &&
      !statusItem.unlimitedAttempts &&
      statusItem.maxAttempts !== null &&
      statusItem.attemptsUsed >= statusItem.maxAttempts,
  );
  const linkedCases = getRealLifeCasesForSubtopic(rule.id);

  return (
    <div
      role="presentation"
      onClick={() => {
        stopDrNomenSpeech();
        onClose();
      }}
      data-testid="rule-modal-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#d7f0ff]/88 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rule-modal-title"
        data-testid={`rule-modal-${rule.id}`}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] shadow-[0_24px_60px_rgba(39,54,77,0.2)] p-4 sm:p-6 my-auto"
      >
        {/* Bright-Blue Header Bar (LIGHT ONLY) */}
        <div className="flex items-start justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#2f80ed] text-[#ffffff] border-2 border-[#8fd3ff] shadow-sm">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className={`flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-2xl text-xl sm:text-2xl font-display shrink-0 shadow-xs border-2 border-[#ffffff] ${
                isPassed ? 'bg-[#d9f7ea] text-[#1f6b4b]' : 'bg-[#ffd45e] text-[#27364d]'
              }`}
            >
              {isPassed ? <CheckCircle2 className="w-6 h-6" /> : rule.id}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[#fff6df] mb-1">
                <span>{rule.id <= 4 ? 'Left Table' : 'Right Table'}</span>
                <span aria-hidden="true">·</span>
                <span>{rule.caseGroup}</span>
                <span aria-hidden="true">·</span>
                <span
                  data-testid="rule-dr-nomen-nametag"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ffd45e] text-[#27364d] font-display text-xs"
                >
                  Guided by Dr. Nomen
                </span>
                {isPassed && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#d9f7ea] text-[#1f6b4b] font-bold text-xs">
                    Passed
                  </span>
                )}
              </div>
              <h2
                id="rule-modal-title"
                className="font-display text-xl sm:text-3xl text-[#ffffff] leading-snug"
              >
                Subtopic {rule.id}: {rule.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopDrNomenSpeech();
              onClose();
            }}
            aria-label="Close rule panel"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 text-[#ffffff] border border-[#ffffff]/40 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {onOpenVideoLessons && (
            <div className="rounded-2xl bg-[#eef8ff] border-2 border-[#8fd3ff] p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#2f80ed] text-[#ffffff] flex items-center justify-center shrink-0">
                  <Film className="w-5 h-5 text-[#ffd45e]" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-base sm:text-lg text-[#1b5ec2]">
                    Prefer a quick video walkthrough?
                  </p>
                  <p className="text-sm font-medium text-[#4c5f7a]">
                    Watch Dr. Nomen&apos;s lesson video or step-by-step interactive slides for Subtopic {rule.id}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="lesson-watch-dr-nomen-button"
                onClick={() => onOpenVideoLessons(rule.id)}
                className="game-glossy-btn min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#1f6fd8] text-[#ffffff] font-display text-sm sm:text-base tracking-wide shadow-xs cursor-pointer shrink-0"
              >
                <Film className="w-4 h-4 text-[#ffd45e]" />
                <span>Watch Dr. Nomen</span>
              </button>
            </div>
          )}

          {/* 1. WHY IT MATTERS CARD AT THE VERY TOP (BEFORE LEARNING OBJECTIVES) */}
          <section
            data-testid="why-it-matters-box"
            aria-label="Why It Matters"
            className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg sm:text-xl text-[#27364d] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#c28100] shrink-0" />
                <span>Why It Matters · Why Do I Need to Study This?</span>
              </h3>
              {onOpenRealLifeCases && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="lesson-open-reallife-cases-button"
                    onClick={() => onOpenRealLifeCases('cases', rule.id)}
                    className="game-glossy-btn min-h-[44px] px-3.5 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-sm font-bold shadow-xs cursor-pointer"
                  >
                    Open All 8 Real-Life Cases
                  </button>
                  <button
                    type="button"
                    data-testid="lesson-open-water-enrichment-button"
                    onClick={() => onOpenRealLifeCases('water', rule.id)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] text-[#1b5ec2] border-2 border-[#8fd3ff] text-sm font-bold cursor-pointer"
                  >
                    <Droplets className="w-4 h-4 shrink-0" />
                    <span>Water Treatment Enrichment</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {linkedCases.slice(0, 2).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-[#ffffff] border border-[#f0d88b] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base text-[#27364d]">
                      {c.iconEmoji} {c.title}
                    </span>
                    {c.formula && (
                      <span className="px-2 py-0.5 rounded-md bg-[#e8f6ff] border border-[#8fd3ff] font-mono text-sm font-bold text-[#1b5ec2]">
                        <ChemFormula formula={c.formula} />
                      </span>
                    )}
                  </div>
                  <p className="text-base text-[#3b4e68] leading-relaxed">
                    <ChemProse text={c.story} />
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. LEARNING OBJECTIVES & INTRODUCTION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section
              data-testid="learning-objectives-box"
              aria-label="Learning Objectives"
              className="rounded-2xl bg-[#e8f6ff] border-2 border-[#8fd3ff] p-4 sm:p-5"
            >
              <h3 className="font-display text-lg text-[#1b5ec2] mb-2.5 flex items-center gap-2">
                <Target className="w-5 h-5 shrink-0" />
                <span>Learning Objectives</span>
              </h3>
              <ul className="space-y-2 text-base text-[#27364d] leading-relaxed">
                {rule.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1 w-6 h-6 rounded-lg bg-[#2f80ed] text-[#ffffff] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>
                      <ChemProse text={obj} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              data-testid="rule-introduction-box"
              aria-label="Lesson Introduction"
              className="rounded-2xl bg-[#d9f7ea] border-2 border-[#7fdcb8] p-4 sm:p-5"
            >
              <h3 className="font-display text-lg text-[#1f6b4b] mb-2.5 flex items-center gap-2">
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>Introduction</span>
              </h3>
              <p className="text-base text-[#27364d] leading-relaxed">
                <ChemProse text={rule.introduction} />
              </p>
            </section>
          </div>

          {/* 3. INTERACTIVE ANIMATED STEP-BY-STEP WITH DR. NOMEN */}
          <StepByStepPlayer ruleId={rule.id} />

          {/* 4. CRISS-CROSS RULES SUMMARY (RULE 1) */}
          {rule.crissCrossSteps && (
            <section className="rounded-2xl bg-[#f4faff] border-2 border-[#8fd3ff] p-4 sm:p-5">
              <h3 className="font-display text-lg text-[#1b5ec2] mb-2">
                Steps to Write Chemical Formulas
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-base text-[#27364d] leading-relaxed">
                {rule.crissCrossSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          {/* 5. HOW TO NAME IT & HOW TO READ IT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] p-4 sm:p-5">
              <h3 className="font-display text-lg text-[#2f80ed] mb-2">How to NAME it</h3>
              {rule.dualMethodHowToName ? (
                <div className="space-y-3" data-testid="dual-method-naming">
                  <div className="rounded-xl bg-[#e8f6ff] border-2 border-[#8fd3ff] p-3.5">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase">
                        Stock
                      </span>
                      <span className="text-sm font-bold text-[#1b5ec2]">
                        1. IUPAC / Stock Method (First — Roman numerals)
                      </span>
                    </div>
                    <p className="text-base text-[#27364d] leading-relaxed">
                      {rule.dualMethodHowToName.stock}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#fff0f0] border-2 border-[#ffb3b3] p-3.5">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-[#ff6b6b] text-[#ffffff] font-display text-xs uppercase">
                        Traditional
                      </span>
                      <span className="text-sm font-bold text-[#c93b3b]">
                        2. Traditional / Common Method (-ous / -ic)
                      </span>
                    </div>
                    <p className="text-base text-[#27364d] leading-relaxed">
                      {rule.dualMethodHowToName.traditional}
                    </p>
                  </div>

                  {onOpenVariableMetalGuide && (rule.id === 3 || rule.id === 7) && (
                    <button
                      type="button"
                      data-testid={`rule-${rule.id}-top-open-stock-traditional-button`}
                      onClick={() => onOpenVariableMetalGuide(rule.id as 3 | 7)}
                      className="game-glossy-btn w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      Open the Stock vs Traditional Table
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-base text-[#27364d] leading-relaxed">{rule.howToName}</p>
              )}
            </section>

            <section className="rounded-2xl bg-[#ffffff] border-2 border-[#7fdcb8] p-4 sm:p-5">
              <h3 className="font-display text-lg text-[#1f6b4b] mb-2">How to READ it</h3>
              <p className="text-base text-[#27364d] leading-relaxed">
                <ChemProse text={rule.howToRead} />
              </p>
            </section>
          </div>

          {rule.note && (
            <div className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] px-4 py-3 text-base text-[#27364d]">
              <strong className="font-display text-lg text-[#9a6300]">Note: </strong>
              <ChemProse text={rule.note} />
            </div>
          )}

          {/* 6. STOCK VS TRADITIONAL METHOD COMPARISON TABLE */}
          {rule.methodComparison && (
            <section
              data-testid="method-comparison-table"
              className="rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] overflow-hidden"
            >
              <div className="px-4 py-3 bg-[#e8f6ff] border-b border-[#8fd3ff] flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-base sm:text-lg text-[#27364d]">
                  {rule.methodComparison.caption}
                </span>
                <span className="text-sm font-semibold text-[#1b5ec2]">
                  Stock first · Traditional second
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-base">
                  <thead>
                    <tr className="bg-[#f4faff] text-[#27364d]">
                      <th className="py-2.5 px-4 font-bold border-b border-[#d6ecff]">Formula</th>
                      <th className="py-2.5 px-4 font-bold border-b border-[#d6ecff] text-[#1b5ec2]">
                        Stock Name (First)
                      </th>
                      <th className="py-2.5 px-4 font-bold border-b border-[#d6ecff] text-[#c93b3b]">
                        Traditional Name (Second)
                      </th>
                      <th className="py-2.5 px-4 font-bold border-b border-[#d6ecff]">Method Clue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rule.methodComparison.rows.map((row, idx) => (
                      <tr key={idx} className="border-t border-[#e8f4ff] odd:bg-[#ffffff] even:bg-[#fafdff]">
                        <td className="py-3 px-4 font-mono font-bold text-[#27364d] whitespace-nowrap align-top">
                          <ChemFormula formula={row.formula} />
                        </td>
                        <td className="py-3 px-4 bg-[#f4faff] text-[#1b5ec2] align-top">
                          <div className="flex flex-col items-start gap-1">
                            <span className="px-2 py-0.5 rounded bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase">
                              Stock
                            </span>
                            <span className="font-bold">{row.stockName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 bg-[#fff8f8] text-[#c93b3b] align-top">
                          <div className="flex flex-col items-start gap-1">
                            <span className="px-2 py-0.5 rounded bg-[#ff6b6b] text-[#ffffff] font-display text-xs uppercase">
                              Traditional
                            </span>
                            <span className="font-bold">{row.traditionalName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm sm:text-base text-[#3b4e68] align-top">
                          <ChemProse text={row.methodClue} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 7. VARIABLE METAL DUAL NOMENCLATURE GUIDE (SUBTOPICS 3 & 7) */}
          {(rule.id === 3 || rule.id === 7) && (
            <section
              data-testid={`rule-${rule.id}-dual-guide`}
              aria-label="Variable Metal Dual Nomenclature Guide"
            >
              <VariableMetalGuidePanel
                compact
                defaultRuleContext={rule.id}
                onOpenPopoutModal={
                  onOpenVariableMetalGuide
                    ? () => onOpenVariableMetalGuide(rule.id as 3 | 7)
                    : undefined
                }
              />
            </section>
          )}

          {/* 8. REFERENCE TABLES */}
          {rule.tables
            .filter(
              (tbl) =>
                !((rule.id === 3 || rule.id === 7) && tbl.caption === 'Variable Metal Dual Nomenclature Guide'),
            )
            .map((tbl, tIdx) => (
              <section
                key={tIdx}
                className="rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] overflow-hidden"
              >
                {tbl.caption && (
                  <div className="px-4 py-2.5 bg-[#e8f6ff] border-b border-[#8fd3ff] font-display text-base sm:text-lg text-[#27364d]">
                    {tbl.caption}
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-base sm:text-lg">
                    <thead>
                      <tr className="bg-[#f4faff] text-[#27364d]">
                        {tbl.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="py-2.5 px-4 font-bold border-b border-[#d6ecff]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-t border-[#e8f4ff] odd:bg-[#ffffff] even:bg-[#fafdff]"
                        >
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2.5 px-4 text-[#27364d]">
                              {isChemicalCell(cell) ? (
                                <span className="font-mono text-[#1b5ec2] font-bold">
                                  <ChemFormula formula={cell} />
                                </span>
                              ) : (
                                cell
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}

          {/* 9. STANDARD EXAMPLES (RULES 2–8) */}
          {rule.examples.length > 0 && (
            <section className="rounded-2xl border-2 border-[#8fd3ff] bg-[#f4faff] p-4 sm:p-5">
              <h3 className="font-display text-lg text-[#1b5ec2] mb-3">Quick Reference Examples</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rule.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#ffffff] border-2 border-[#cfe6ff] px-4 py-3"
                  >
                    <span className="font-mono text-xl sm:text-2xl font-bold text-[#1b5ec2] shrink-0">
                      <ChemFormula formula={ex.formula} />
                    </span>
                    <div className="text-right text-base sm:text-lg text-[#27364d] space-y-1">
                      <div className="flex items-center justify-end gap-2">
                        {ex.altName && (
                          <span className="px-2 py-0.5 rounded bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase">
                            Stock
                          </span>
                        )}
                        <span className="font-bold">{ex.name}</span>
                      </div>
                      {ex.altName && (
                        <div className="flex items-center justify-end gap-2 text-base text-[#c93b3b]">
                          <span className="px-2 py-0.5 rounded bg-[#ff6b6b] text-[#ffffff] font-display text-xs uppercase">
                            Traditional
                          </span>
                          <span className="font-bold">{ex.altName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 10. WORKED CRISS-CROSS EXAMPLES + PRACTICE (RULE 1) */}
          {rule.crissCrossExamples && (
            <>
              <section className="rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#e8f6ff] border-b border-[#8fd3ff] font-display text-base sm:text-lg text-[#27364d]">
                  Worked Examples (Animated Criss-Cross Exchange)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f4faff] text-sm font-bold text-[#27364d]">
                        <th className="py-2.5 px-3 border-b border-[#d6ecff]">Ions &amp; Criss-Cross</th>
                        <th className="py-2.5 px-3 border-b border-[#d6ecff]">Resulting Formula</th>
                        <th className="py-2.5 px-3 border-b border-[#d6ecff]">Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rule.crissCrossExamples.map((ex, i) => (
                        <CrissCrossWorkedRow key={i} ex={ex} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <CrissCrossPracticeBox />
            </>
          )}

          {/* 11. TAKE ASSESSMENT CTA */}
          {onOpenAssessmentTable && (
            <section className="mt-4 rounded-2xl border-2 border-[#ffd45e] bg-[#fff6df] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg sm:text-xl text-[#27364d]">
                  {isPassed
                    ? `Subtopic ${rule.id} Passed!`
                    : `Ready for the Subtopic ${rule.id} Quiz?`}
                </h3>
                <p className="text-base text-[#4c5f7a] mt-0.5">
                  {isPassed
                    ? 'You can keep reviewing this subtopic anytime.'
                    : 'Assessments are graded securely by your Google Sheet Control Center.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="go-to-assessment-table-button"
                onClick={() => {
                  stopDrNomenSpeech();
                  onOpenAssessmentTable(rule.id);
                }}
                className="game-glossy-btn inline-flex items-center gap-2 px-5 py-2.5 min-h-[46px] rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold shadow-sm transition-colors cursor-pointer shrink-0"
              >
                <ClipboardCheck className="w-5 h-5 text-[#ffd45e]" />
                <span>
                  {isPassed && attemptsExhausted ? 'View Assessment Status' : 'Take Assessment'}
                </span>
              </button>
            </section>
          )}
        </div>

        {/* Footer Rule Navigation */}
        {onSelectRule && (
          <div className="mt-6 pt-4 border-t-2 border-[#d6ecff] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={rule.id <= 1}
              onClick={() => {
                stopDrNomenSpeech();
                onSelectRule(rule.id - 1);
              }}
              className="px-4 py-2 min-h-[44px] rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold text-[#27364d] border-2 border-[#8fd3ff] transition-colors cursor-pointer"
            >
              Previous Rule
            </button>
            <span className="text-base font-bold text-[#4c5f7a] tabular-nums">{rule.id} / 8</span>
            <button
              type="button"
              disabled={rule.id >= 8}
              onClick={() => {
                stopDrNomenSpeech();
                onSelectRule(rule.id + 1);
              }}
              className="game-glossy-btn inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] disabled:opacity-40 disabled:cursor-not-allowed text-base font-bold text-[#ffffff] transition-colors cursor-pointer"
            >
              {isNextLocked && <Lock className="w-4 h-4" />}
              <span>Next Rule</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
