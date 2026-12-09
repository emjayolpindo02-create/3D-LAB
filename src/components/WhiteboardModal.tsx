import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FlaskConical, X } from 'lucide-react';
import {
  ANION_CATALOG,
  CATION_CATALOG,
  ChemicalSpecies,
  combineSpecies,
} from '../lab/elementCombiner';
import { WhiteboardComboDisplay } from '../lab/textures';
import { ChemFormula, ChemTokenList } from './ChemFormula';

interface WhiteboardModalProps {
  open: boolean;
  onClose: () => void;
  onUpdateWhiteboard: (display: WhiteboardComboDisplay) => void;
}

function formatSpeciesPlain(species: ChemicalSpecies): string {
  const absCharge = Math.abs(species.charge);
  const sign = species.charge > 0 ? '+' : '-';
  const mag = absCharge > 1 ? String(absCharge) : '';
  return `${species.symbol}${mag}${sign}`;
}

function formatSpeciesToken(species: ChemicalSpecies): string {
  const absCharge = Math.abs(species.charge);
  const sign = species.charge > 0 ? '+' : '-';
  if (absCharge === 1) {
    return `${species.symbol}${sign}`;
  }
  return `${species.symbol}^${absCharge}${sign}`;
}

const CATION_GROUPS: Array<{ title: string; categories: ChemicalSpecies['category'][] }> = [
  { title: 'Fixed Metals & Ammonium', categories: ['fixed-metal', 'polyatomic-cation'] },
  { title: 'Variable Oxidation Metals', categories: ['variable-metal'] },
  { title: 'Hydrogen & Positive Nonmetals', categories: ['hydrogen', 'nonmetal-cation'] },
];

const ANION_GROUPS: Array<{ title: string; categories: ChemicalSpecies['category'][] }> = [
  { title: 'Halogens (Binary Acids / Halides)', categories: ['halogen-anion'] },
  { title: 'Nonmetal Anions', categories: ['nonmetal-anion'] },
  { title: 'Polyatomic Ions', categories: ['polyatomic-anion'] },
];

const QUICK_PRESETS: Array<{ label: string; cationId: string; anionId: string }> = [
  { label: 'Fe³⁺ + O²⁻', cationId: 'Fe3+', anionId: 'O2-' },
  { label: 'Mg²⁺ + PO₄³⁻', cationId: 'Mg2+', anionId: 'PO4^3-' },
  { label: 'N⁵⁺ + O²⁻', cationId: 'N5+', anionId: 'O2-' },
  { label: 'H⁺ + F⁻', cationId: 'H+', anionId: 'F-' },
  { label: 'H⁺ + SO₄²⁻', cationId: 'H+', anionId: 'SO4^2-' },
];

export function WhiteboardModal({
  open,
  onClose,
  onUpdateWhiteboard,
}: WhiteboardModalProps) {
  const [cationId, setCationId] = useState<string>('Fe3+');
  const [anionId, setAnionId] = useState<string>('O2-');

  const cation = useMemo(
    () => CATION_CATALOG.find((c) => c.id === cationId) ?? CATION_CATALOG[0],
    [cationId],
  );
  const anion = useMemo(
    () => ANION_CATALOG.find((a) => a.id === anionId) ?? ANION_CATALOG[0],
    [anionId],
  );

  const result = useMemo(() => combineSpecies(cation, anion), [cation, anion]);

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

  useEffect(() => {
    if (!open || !result.valid) return;
    const fullName = result.traditionalName
      ? `${result.primaryName} / ${result.traditionalName}`
      : result.primaryName;
    onUpdateWhiteboard({
      equation: `${formatSpeciesPlain(result.cation)} + ${formatSpeciesPlain(result.anion)}`,
      formula: result.formulaPlain,
      name: fullName,
      ruleLabel: result.ruleAppliedTitle,
    });
  }, [open, result, onUpdateWhiteboard]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="whiteboard-modal-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="whiteboard-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-[#0f172a] border border-slate-700/80 text-slate-100 shadow-2xl my-auto"
      >
        {/* Pinned Top: Header + Live Result Board */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-700/80 shrink-0">
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-700/80">
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-sky-600 text-white shrink-0">
                <FlaskConical className="w-6 h-6" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-sky-300 font-medium mb-0.5">
                  Interactive Classroom Whiteboard
                </p>
                <h2
                  id="whiteboard-modal-title"
                  className="text-xl sm:text-2xl font-semibold text-white leading-snug"
                >
                  Element &amp; Ion Combiner
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close whiteboard combiner"
              className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {result.valid && (
            <section
              aria-label="Combined Compound Result"
              data-testid="whiteboard-result"
              className="mt-3 rounded-xl border-2 border-sky-400/50 bg-[#f8fafc] text-slate-900 p-3.5 sm:p-4 shadow-inner"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-800">
                  {result.ruleAppliedTitle}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  Synced to 3D Whiteboard
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-5 py-2 border-y border-slate-200">
                <div className="flex items-center gap-2 text-base sm:text-xl font-semibold">
                  <span className="text-sky-700">
                    <ChemFormula formula={formatSpeciesToken(result.cation)} />
                  </span>
                  <span className="text-slate-400">+</span>
                  <span className="text-amber-700">
                    <ChemFormula formula={formatSpeciesToken(result.anion)} />
                  </span>
                </div>

                <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />

                <div className="flex flex-wrap items-baseline gap-3">
                  {result.crissCross.wasReduced && (
                    <span className="text-base text-slate-500 line-through">
                      <ChemTokenList tokens={result.crissCross.rawFormulaTokens} />
                    </span>
                  )}
                  <span
                    data-testid="whiteboard-formula"
                    className="text-2xl sm:text-3xl font-bold text-teal-800"
                  >
                    {result.formulaPlain === 'H2O' ? (
                      <ChemFormula formula="H2O" />
                    ) : (
                      <ChemTokenList tokens={result.crissCross.finalFormulaTokens} />
                    )}
                  </span>
                </div>

                <div className="ml-auto text-left sm:text-right">
                  <div
                    data-testid="whiteboard-compound-name"
                    className="text-lg sm:text-2xl font-bold text-slate-900"
                  >
                    {result.primaryName}
                  </div>
                  {result.traditionalName && (
                    <div className="text-xs sm:text-sm font-medium text-slate-600">
                      Traditional: {result.traditionalName}
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-2 text-xs sm:text-sm text-slate-700">
                <strong className="font-semibold text-teal-800">How to READ it: </strong>
                {result.howToRead}
              </p>
            </section>
          )}
        </div>

        {/* Scrollable Pickers Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pt-4">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs sm:text-sm font-medium text-slate-400 mr-1">
            Quick examples:
          </span>
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setCationId(preset.cationId);
                setAnionId(preset.anionId);
              }}
              className="px-3 py-2 min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-medium border border-slate-600/80 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Two-column Element / Ion Pickers */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Positive Species Picker */}
          <section
            aria-label="Positive Element or Cation"
            className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4"
          >
            <h3 className="text-base sm:text-lg font-semibold text-sky-300 mb-3">
              1. Pick Positive Element / Cation (+)
            </h3>
            <div className="space-y-4">
              {CATION_GROUPS.map((grp) => {
                const items = CATION_CATALOG.filter((c) => grp.categories.includes(c.category));
                return (
                  <div key={grp.title}>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      {grp.title}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => {
                        const selected = item.id === cation.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-testid={`cation-${item.id}`}
                            aria-pressed={selected}
                            onClick={() => setCationId(item.id)}
                            className={`px-3 py-2 min-h-[44px] rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-sky-600 text-white border-sky-300'
                                : 'bg-slate-950/80 hover:bg-slate-800 text-slate-200 border-slate-700'
                            }`}
                          >
                            <ChemFormula formula={formatSpeciesToken(item)} />
                            <span className="ml-1.5 text-xs font-normal opacity-80">
                              ({item.displayName})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Negative Species Picker */}
          <section
            aria-label="Negative Element or Ion"
            className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4"
          >
            <h3 className="text-base sm:text-lg font-semibold text-amber-300 mb-3">
              2. Pick Negative Element / Ion (−)
            </h3>
            <div className="space-y-4">
              {ANION_GROUPS.map((grp) => {
                const items = ANION_CATALOG.filter((a) => grp.categories.includes(a.category));
                return (
                  <div key={grp.title}>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      {grp.title}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => {
                        const selected = item.id === anion.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-testid={`anion-${item.id}`}
                            aria-pressed={selected}
                            onClick={() => setAnionId(item.id)}
                            className={`px-3 py-2 min-h-[44px] rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-amber-600 text-white border-amber-300'
                                : 'bg-slate-950/80 hover:bg-slate-800 text-slate-200 border-slate-700'
                            }`}
                          >
                            <ChemFormula formula={formatSpeciesToken(item)} />
                            <span className="ml-1.5 text-xs font-normal opacity-80">
                              ({item.displayName})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        </div>
      </div>
    </div>
  );
}
