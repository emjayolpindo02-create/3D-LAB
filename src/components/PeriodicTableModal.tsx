import { useEffect, useMemo, useState } from 'react';
import { Atom, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  ElementCategory,
  PERIODIC_ELEMENTS,
  PeriodicElement,
  POLYATOMIC_COMPOUNDS,
} from '../lab/periodicData';
import { ChemFormula, ChemProse } from './ChemFormula';

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_STYLES: Record<ElementCategory, string> = {
  'alkali-metal': 'bg-rose-900/75 border-rose-500/60 hover:bg-rose-800/85 text-rose-100',
  'alkaline-earth': 'bg-orange-900/75 border-orange-500/60 hover:bg-orange-800/85 text-orange-100',
  'transition-metal': 'bg-sky-900/75 border-sky-500/60 hover:bg-sky-800/85 text-sky-100',
  'post-transition': 'bg-teal-900/75 border-teal-500/60 hover:bg-teal-800/85 text-teal-100',
  metalloid: 'bg-emerald-900/75 border-emerald-500/60 hover:bg-emerald-800/85 text-emerald-100',
  nonmetal: 'bg-blue-900/75 border-blue-500/60 hover:bg-blue-800/85 text-blue-100',
  halogen: 'bg-purple-900/75 border-purple-500/60 hover:bg-purple-800/85 text-purple-100',
  'noble-gas': 'bg-indigo-900/75 border-indigo-500/60 hover:bg-indigo-800/85 text-indigo-100',
  lanthanide: 'bg-amber-900/75 border-amber-500/60 hover:bg-amber-800/85 text-amber-100',
  actinide: 'bg-pink-900/75 border-pink-500/60 hover:bg-pink-800/85 text-pink-100',
};

export function PeriodicTableModal({ open, onClose }: PeriodicTableModalProps) {
  const [activeTab, setActiveTab] = useState<'elements' | 'polyatomic'>('elements');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ElementCategory | 'all'>('all');
  const [selectedElement, setSelectedElement] = useState<PeriodicElement>(
    () => PERIODIC_ELEMENTS.find((e) => e.symbol === 'Fe') ?? PERIODIC_ELEMENTS[0],
  );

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingElementNumbers = useMemo(() => {
    const set = new Set<number>();
    for (const el of PERIODIC_ELEMENTS) {
      const catMatches = selectedCategory === 'all' || el.category === selectedCategory;
      const queryMatches =
        !normalizedQuery ||
        el.name.toLowerCase().includes(normalizedQuery) ||
        el.symbol.toLowerCase().includes(normalizedQuery) ||
        String(el.number) === normalizedQuery;
      if (catMatches && queryMatches) {
        set.add(el.number);
      }
    }
    return set;
  }, [normalizedQuery, selectedCategory]);

  const filteredPolyatomics = useMemo(() => {
    if (!normalizedQuery) return POLYATOMIC_COMPOUNDS;
    return POLYATOMIC_COMPOUNDS.filter(
      (p) =>
        p.ionName.toLowerCase().includes(normalizedQuery) ||
        p.ionFormula.toLowerCase().includes(normalizedQuery) ||
        p.exampleFormula.toLowerCase().includes(normalizedQuery) ||
        p.exampleName.toLowerCase().includes(normalizedQuery) ||
        (p.acidName && p.acidName.toLowerCase().includes(normalizedQuery)),
    );
  }, [normalizedQuery]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="periodic-table-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-5 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="periodic-table-title"
        data-testid="periodic-table-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0f172a] border border-slate-700/80 text-slate-100 shadow-2xl p-4 sm:p-6 my-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-700/80">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-teal-600 text-white shrink-0">
              <Atom className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                118 Elements &amp; Polyatomic Reference
              </p>
              <h2
                id="periodic-table-title"
                className="text-xl sm:text-2xl font-semibold text-white leading-snug"
              >
                Modern Periodic Table &amp; Polyatomic Compounds
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close periodic table"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Search Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="tablist" aria-label="Periodic reference views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'elements'}
              data-testid="tab-periodic-elements"
              onClick={() => setActiveTab('elements')}
              className={`px-4 py-2 min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'elements'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              Periodic Table (1–118)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'polyatomic'}
              data-testid="tab-polyatomic-compounds"
              onClick={() => setActiveTab('polyatomic')}
              className={`px-4 py-2 min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'polyatomic'
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              }`}
            >
              Polyatomic Compounds ({POLYATOMIC_COMPOUNDS.length})
            </button>
          </div>

          <label className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'elements'
                  ? 'Search element name, symbol, or #...'
                  : 'Search polyatomic ion, acid, or example...'
              }
              aria-label="Search elements or polyatomic compounds"
              data-testid="periodic-search-input"
              className="w-full h-11 pl-9 pr-3 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm placeholder:text-slate-400 focus:outline-2 focus:outline-teal-400"
            />
          </label>
        </div>

        {activeTab === 'elements' ? (
          <div className="mt-4 space-y-4">
            {/* Pinned Selected Element Inspector Card */}
            <div
              data-testid="selected-element-card"
              className="rounded-xl bg-slate-900/95 border border-sky-500/40 p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center shrink-0 ${
                    CATEGORY_STYLES[selectedElement.category]
                  }`}
                >
                  <span className="text-[11px] font-medium leading-none opacity-85">
                    {selectedElement.number}
                  </span>
                  <span className="text-2xl font-bold leading-tight">{selectedElement.symbol}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      {selectedElement.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300">
                      {CATEGORY_LABELS[selectedElement.category]}
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      Atomic Mass: {selectedElement.mass}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-200">
                    <strong className="text-sky-300">Oxidation States:</strong>{' '}
                    <span className="font-semibold text-white">{selectedElement.oxidationStates}</span>
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-teal-200">
                    <ChemProse text={selectedElement.nomenclatureNote} />
                  </p>
                </div>
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-slate-950 border-white font-semibold'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                All Categories
              </button>
              {(Object.keys(CATEGORY_LABELS) as ElementCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory((prev) => (prev === cat ? 'all' : cat))}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'ring-2 ring-white font-semibold ' + CATEGORY_STYLES[cat]
                      : CATEGORY_STYLES[cat] + ' opacity-85'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* 18-Column Modern Periodic Table Grid (horizontally scrollable on small viewports) */}
            <div className="overflow-x-auto pb-2">
              <div
                className="grid gap-1 min-w-[820px]"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {PERIODIC_ELEMENTS.map((el) => {
                  const isHighlighted = matchingElementNumbers.has(el.number);
                  const isSelected = selectedElement.number === el.number;
                  return (
                    <button
                      key={el.number}
                      type="button"
                      data-testid={`element-cell-${el.symbol}`}
                      onClick={() => setSelectedElement(el)}
                      style={{
                        gridColumn: el.col,
                        gridRow: el.row,
                        marginTop: el.row === 8 ? '10px' : undefined,
                      }}
                      title={`${el.number} ${el.name} (${el.symbol}) · Ox: ${el.oxidationStates}`}
                      className={`flex flex-col items-center justify-center p-1 h-12 rounded border text-center transition-all cursor-pointer ${
                        CATEGORY_STYLES[el.category]
                      } ${
                        isSelected
                          ? 'ring-2 ring-amber-300 scale-105 z-10 shadow-lg'
                          : isHighlighted
                            ? 'opacity-100'
                            : 'opacity-25'
                      }`}
                    >
                      <span className="text-[9px] leading-none tabular-nums opacity-85">
                        {el.number}
                      </span>
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        {el.symbol}
                      </span>
                      <span className="text-[8px] leading-none truncate w-full opacity-80">
                        {el.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Polyatomic Compounds Reference Tab */
          <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-teal-950/35 border border-teal-500/35 px-4 py-3 text-sm text-teal-100">
              <strong className="text-teal-300">Polyatomic Ion Tip: </strong>
              Keep the subscripts inside a polyatomic ion untouched when criss-crossing (Rule 1), wrap in parentheses if the outer subscript is &gt; 1 (Rule 6 &amp; 7), and change <code className="text-amber-300">-ite</code> &rarr; <code className="text-amber-300">-ous acid</code> / <code className="text-amber-300">-ate</code> &rarr; <code className="text-amber-300">-ic acid</code> for ternary acids (Rule 8).
            </div>

            {filteredPolyatomics.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">
                No polyatomic ions matched "{searchQuery}".
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredPolyatomics.map((poly) => (
                  <div
                    key={poly.id}
                    data-testid={`polyatomic-card-${poly.id}`}
                    className="rounded-xl bg-slate-900/85 border border-slate-700/80 p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-teal-500/40 text-teal-300 text-lg font-semibold">
                          <ChemFormula formula={poly.ionFormula} />
                        </span>
                        <div>
                          <h3 className="text-base font-semibold text-white capitalize">
                            {poly.ionName} ion
                          </h3>
                          <p className="text-xs text-slate-400">Charge: {poly.charge}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-sky-300">
                          <ChemFormula formula={poly.exampleFormula} />
                        </div>
                        <div className="text-xs text-slate-300">{poly.exampleName}</div>
                      </div>
                    </div>

                    {poly.acidFormula && poly.acidName && (
                      <div className="text-xs sm:text-sm text-amber-200 bg-amber-950/35 border border-amber-500/30 rounded-lg px-3 py-1.5">
                        <span className="font-semibold text-amber-300">Ternary Acid: </span>
                        <ChemFormula formula={poly.acidFormula} /> = {poly.acidName}
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <ChemProse text={poly.notes} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
