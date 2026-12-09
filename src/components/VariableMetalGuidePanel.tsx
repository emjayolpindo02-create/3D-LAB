import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Search, Sparkles, X } from 'lucide-react';
import {
  filterVariableMetalElements,
  HOW_TO_TELL_CLUES,
  ROOT_NAME_NOTE_TEXT,
  SHORT_METHOD_RULE_TEXT,
  synthesizeTryItCompound,
  TRY_IT_ANIONS,
  VARIABLE_METAL_ELEMENTS,
  VariableMetalState,
} from '../lab/dualNomenclatureData';
import { ChemFormula, ChemTokenList } from './ChemFormula';

export type GuideDisplayMode = 'both' | 'stock' | 'traditional';

function StockMethodBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2f80ed] text-[#ffffff] font-display text-sm tracking-wide shadow-xs whitespace-nowrap">
      <svg
        width="20"
        height="18"
        viewBox="0 0 24 20"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="2" width="22" height="16" rx="4" fill="#ffffff" fillOpacity="0.22" stroke="#ffffff" strokeWidth="1.5" />
        <text
          x="12"
          y="13.5"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="9"
          fontWeight="800"
          fontFamily="monospace"
        >
          (II)
        </text>
      </svg>
      <span>STOCK</span>
    </span>
  );
}

function TraditionalMethodBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ff6b6b] text-[#ffffff] font-display text-sm tracking-wide shadow-xs whitespace-nowrap">
      <svg
        width="36"
        height="18"
        viewBox="0 0 42 20"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="2" width="40" height="16" rx="4" fill="#ffffff" fillOpacity="0.22" stroke="#ffffff" strokeWidth="1.5" />
        <text
          x="21"
          y="13"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          -ous/-ic
        </text>
      </svg>
      <span>TRADITIONAL</span>
    </span>
  );
}

function AnimatedGuideArrow({ color }: { color: string }) {
  return (
    <svg
      width="34"
      height="14"
      viewBox="0 0 34 14"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <line
        x1="1"
        y1="7"
        x2="26"
        y2="7"
        stroke={color}
        strokeWidth="2.4"
        strokeDasharray="4 3"
        className="criss-cross-line"
      />
      <path d="M23 2.5 L32 7 L23 11.5 Z" fill={color} />
    </svg>
  );
}

function HiddenAnswerButton({
  variant,
  answer,
  revealed,
  testId,
  onReveal,
}: {
  variant: 'stock' | 'traditional';
  answer: string;
  revealed: boolean;
  testId: string;
  onReveal: () => void;
}) {
  if (revealed) {
    return (
      <span
        data-testid={`${testId}-revealed`}
        className={`inline-flex items-center px-3 py-1.5 rounded-xl text-base font-bold border ${
          variant === 'stock'
            ? 'bg-[#e8f6ff] border-[#8fd3ff] text-[#1b5ec2]'
            : 'bg-[#fff0f0] border-[#ffb3b3] text-[#c93b3b]'
        }`}
      >
        {answer}
      </span>
    );
  }

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={(e) => {
        e.stopPropagation();
        onReveal();
      }}
      aria-label={`Reveal hidden ${variant === 'stock' ? 'Stock' : 'Traditional'} name`}
      className={`game-glossy-btn inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[68px] px-3.5 py-1.5 rounded-xl text-base font-extrabold border-2 border-dashed cursor-pointer ${
        variant === 'stock'
          ? 'bg-[#e8f6ff] hover:bg-[#d4ecff] border-[#2f80ed] text-[#1b5ec2]'
          : 'bg-[#fff0f0] hover:bg-[#ffe0e0] border-[#ff6b6b] text-[#c93b3b]'
      }`}
    >
      <span>?</span>
      <span className="text-sm font-bold">Tap</span>
    </button>
  );
}

interface VariableMetalGuidePanelProps {
  compact?: boolean;
  defaultRuleContext?: 3 | 7;
  onOpenPopoutModal?: () => void;
}

export function VariableMetalGuidePanel({
  compact = false,
  defaultRuleContext = 3,
  onOpenPopoutModal,
}: VariableMetalGuidePanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState<GuideDisplayMode>('both');
  const [revealedCells, setRevealedCells] = useState<Record<string, boolean>>({});
  const [selectedRowId, setSelectedRowId] = useState<string>('Cu-+2');
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

  // Interactive "Try it" builder state
  const [trySymbol, setTrySymbol] = useState<string>('Fe');
  const [tryOxidation, setTryOxidation] = useState<number>(3);
  const [tryAnionId, setTryAnionId] = useState<string>(
    defaultRuleContext === 7 ? 'C2O4^2-' : 'Br-',
  );

  const filteredElements = useMemo(
    () => filterVariableMetalElements(searchQuery),
    [searchQuery],
  );

  const visibleRows = useMemo(
    () => filteredElements.flatMap((el) => el.states),
    [filteredElements],
  );

  const activeInspectId = hoveredRowId ?? selectedRowId;
  const activeInspectRow: VariableMetalState | undefined = useMemo(
    () =>
      VARIABLE_METAL_ELEMENTS.flatMap((el) => el.states).find((s) => s.id === activeInspectId) ??
      VARIABLE_METAL_ELEMENTS[0].states[1],
    [activeInspectId],
  );

  const selectedTryElement = useMemo(
    () => VARIABLE_METAL_ELEMENTS.find((el) => el.symbol === trySymbol) ?? VARIABLE_METAL_ELEMENTS[1],
    [trySymbol],
  );

  const tryResult = useMemo(
    () => synthesizeTryItCompound(selectedTryElement.symbol, tryOxidation, tryAnionId),
    [selectedTryElement, tryOxidation, tryAnionId],
  );

  const handleModeChange = (mode: GuideDisplayMode) => {
    setDisplayMode(mode);
    setRevealedCells({});
  };

  const revealCell = (key: string) => {
    setRevealedCells((prev) => ({ ...prev, [key]: true }));
  };

  const handleSelectTryElement = (symbol: string) => {
    const el = VARIABLE_METAL_ELEMENTS.find((item) => item.symbol === symbol);
    if (!el) return;
    setTrySymbol(el.symbol);
    setTryOxidation(el.states[0].oxidationNumber);
  };

  return (
    <div
      data-testid="variable-metal-guide-panel"
      className="rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] shadow-[0_14px_34px_rgba(47,128,237,0.14)] p-4 sm:p-6 space-y-5"
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#e8f6ff]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <StockMethodBadge />
            <span className="text-base font-bold text-[#4c5f7a]">first, then</span>
            <TraditionalMethodBadge />
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-[#27364d] leading-snug">
            Variable Metal Dual Nomenclature Guide
          </h3>
        </div>

        {onOpenPopoutModal && (
          <button
            type="button"
            data-testid="open-stock-traditional-table-button"
            onClick={onOpenPopoutModal}
            className="game-glossy-btn inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] border-2 border-[#ffffff] ring-2 ring-[#8fd3ff] text-base font-bold shadow-sm cursor-pointer shrink-0"
          >
            <ExternalLink className="w-5 h-5 text-[#ffd45e] shrink-0" />
            <span>Open the Stock vs Traditional Table</span>
          </button>
        )}
      </div>

      {/* Short Rule Card + "HOW TO TELL THE METHOD" Second Table */}
      <div className="space-y-4">
        <div
          data-testid="short-method-rule-card"
          className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] px-4 py-3.5 flex flex-wrap items-center gap-2.5 text-base font-bold text-[#27364d]"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#ffd45e] text-[#27364d] font-display text-sm uppercase">
            <Sparkles className="w-4 h-4 text-[#2f80ed]" />
            Quick Rule
          </span>
          <span className="text-base sm:text-lg leading-snug">{SHORT_METHOD_RULE_TEXT}</span>
        </div>

        <section
          aria-label="How to Tell the Method"
          className="rounded-2xl border-2 border-[#8fd3ff] bg-[#f8fcff] overflow-hidden"
        >
          <div className="px-4 py-3 bg-[#e8f6ff] border-b border-[#8fd3ff] flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-lg uppercase tracking-wide text-[#27364d]">
              How to Tell the Method
            </h4>
            <span className="text-base font-semibold text-[#1b5ec2]">
              STOCK comes first · TRADITIONAL comes second
            </span>
          </div>

          <div className="overflow-x-auto">
            <table
              data-testid="how-to-tell-table"
              className="w-full text-left border-collapse text-base"
            >
              <thead>
                <tr className="bg-[#ffffff] border-b-2 border-[#d8edff]">
                  <th className="py-3 px-4 font-bold text-[#27364d]">Clue</th>
                  <th className="py-3 px-4 font-bold bg-[#e8f6ff]/70 text-[#1b5ec2]">
                    <StockMethodBadge />
                  </th>
                  <th className="py-3 px-4 font-bold bg-[#fff0f0]/80 text-[#c93b3b]">
                    <TraditionalMethodBadge />
                  </th>
                </tr>
              </thead>
              <tbody>
                {HOW_TO_TELL_CLUES.map((row) => (
                  <tr
                    key={row.clue}
                    className="border-t border-[#e4f1fd] odd:bg-[#ffffff] even:bg-[#f9fcff]"
                  >
                    <td className="py-3 px-4 font-bold text-[#27364d] whitespace-nowrap">
                      {row.clue}
                    </td>
                    <td className="py-3 px-4 bg-[#f2f9ff] text-[#1b5ec2] font-semibold">
                      {row.stock}
                    </td>
                    <td className="py-3 px-4 bg-[#fff8f8] text-[#b33232] font-semibold">
                      {row.traditional}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Interactive Controls: Search Box + Show Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl bg-[#f3faff] border-2 border-[#b9e1ff] p-3.5">
        <div className="relative flex-1 min-w-0">
          <Search
            aria-hidden="true"
            className="w-5 h-5 text-[#2f80ed] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="guide-search-input"
            aria-label="Search variable metal by name or symbol"
            placeholder="Search element name or symbol (e.g., Copper, Fe, Pb)..."
            className="w-full min-h-[46px] pl-11 pr-10 py-2 rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] text-[#27364d] placeholder-[#6c7f99] text-base font-medium focus:outline-2 focus:outline-[#2f80ed]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg hover:bg-[#e8f6ff] flex items-center justify-center text-[#27364d] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Show method columns"
          className="flex flex-wrap items-center gap-1.5 bg-[#ffffff] border-2 border-[#8fd3ff] rounded-xl p-1"
        >
          <span className="px-2 text-base font-bold text-[#4c5f7a]">Show:</span>
          {[
            { id: 'both' as const, label: 'Both', testId: 'guide-mode-both' },
            { id: 'stock' as const, label: 'Stock only', testId: 'guide-mode-stock' },
            {
              id: 'traditional' as const,
              label: 'Traditional only',
              testId: 'guide-mode-traditional',
            },
          ].map((opt) => {
            const active = displayMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={opt.testId}
                aria-pressed={active}
                onClick={() => handleModeChange(opt.id)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-lg text-base font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? opt.id === 'traditional'
                      ? 'bg-[#ff6b6b] text-[#ffffff] shadow-xs'
                      : 'bg-[#2f80ed] text-[#ffffff] shadow-xs'
                    : 'bg-[#f8fcff] hover:bg-[#e8f6ff] text-[#27364d]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Arrow Connection Callout (tracks hovered or tapped row) */}
      {activeInspectRow && (
        <div
          data-testid="guide-arrow-callout"
          aria-live="polite"
          className="rounded-2xl bg-[#d9f7ea] border-2 border-[#82d9b3] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-base"
        >
          <div className="flex flex-wrap items-center gap-2.5 font-bold text-[#27364d]">
            <span className="px-3 py-1 rounded-xl bg-[#ffffff] border border-[#82d9b3] text-[#27364d] font-mono">
              {activeInspectRow.elementName} ({activeInspectRow.symbol}){' '}
              <span className="text-[#2f80ed]">{activeInspectRow.oxidationLabel}</span>
            </span>

            <AnimatedGuideArrow color="#2f80ed" />

            <span className="px-3 py-1 rounded-xl bg-[#e8f6ff] border border-[#8fd3ff] text-[#1b5ec2]">
              Stock {activeInspectRow.romanNumeral}:{' '}
              {displayMode === 'traditional' && !revealedCells[`stock:${activeInspectRow.id}`]
                ? '?'
                : activeInspectRow.stockName}
            </span>

            <AnimatedGuideArrow color="#ff6b6b" />

            <span className="px-3 py-1 rounded-xl bg-[#fff0f0] border border-[#ffb3b3] text-[#c93b3b]">
              Traditional ({activeInspectRow.tier} = {activeInspectRow.traditionalSuffix}):{' '}
              {displayMode === 'stock' && !revealedCells[`trad:${activeInspectRow.id}`]
                ? '?'
                : activeInspectRow.traditionalName}
            </span>
          </div>

          <span className="text-base font-semibold text-[#1f6b4b]">
            Tap or hover any row to trace oxidation number
          </span>
        </div>
      )}

      {/* Main Responsive Dual Nomenclature Table */}
      {visibleRows.length === 0 ? (
        <div className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] p-6 text-center text-base font-semibold text-[#27364d]">
          No variable-charge metal matched &ldquo;{searchQuery}&rdquo;. Try Copper, Iron, Co, Mn, Hg,
          Sn, Pb, As, or Sb.
        </div>
      ) : (
        <>
          {/* DESKTOP STICKY TABLE (md and up) */}
          <div
            className={`hidden md:block rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] overflow-x-auto ${
              compact ? 'max-h-[440px] overflow-y-auto' : 'max-h-[540px] overflow-y-auto'
            }`}
          >
            <table
              data-testid="variable-metal-desktop-table"
              className="w-full text-left border-collapse text-base"
            >
              <thead className="sticky top-0 z-10 shadow-xs">
                <tr className="bg-[#f3faff] border-b-2 border-[#8fd3ff]">
                  <th className="py-3.5 px-4 font-bold text-[#27364d] bg-[#f3faff]">
                    Element (name and symbol)
                  </th>
                  <th className="py-3.5 px-4 font-bold text-[#27364d] bg-[#f3faff] whitespace-nowrap">
                    Oxidation Number
                  </th>
                  <th className="py-3.5 px-4 font-bold text-[#1b5ec2] bg-[#e8f6ff]">
                    <div className="flex flex-col items-start gap-1">
                      <StockMethodBadge />
                      <span>STOCK Name (IUPAC)</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-4 font-bold text-[#c93b3b] bg-[#fff0f0]">
                    <div className="flex flex-col items-start gap-1">
                      <TraditionalMethodBadge />
                      <span>TRADITIONAL Name</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-4 font-bold text-[#27364d] bg-[#f3faff]">
                    Example Compound
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => {
                  const isSelected = activeInspectId === row.id;
                  const isFirstOfPair = idx % 2 === 0;
                  const stockHidden =
                    displayMode === 'traditional' && !revealedCells[`stock:${row.id}`];
                  const tradHidden =
                    displayMode === 'stock' && !revealedCells[`trad:${row.id}`];

                  return (
                    <tr
                      key={row.id}
                      data-testid={`guide-row-${row.id}`}
                      onClick={() => setSelectedRowId(row.id)}
                      onMouseEnter={() => setHoveredRowId(row.id)}
                      onMouseLeave={() => setHoveredRowId(null)}
                      className={`cursor-pointer transition-colors ${
                        isFirstOfPair ? 'border-t-2 border-[#cde7ff]' : 'border-t border-[#e9f4ff]'
                      } ${
                        isSelected
                          ? 'bg-[#fff6df] ring-2 ring-inset ring-[#ffd45e]'
                          : 'bg-[#ffffff] hover:bg-[#f7fbff]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold text-[#27364d] whitespace-nowrap">
                        <span>{row.elementName}, </span>
                        <span className="font-mono text-[#2f80ed]">{row.symbol}</span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#ffffff] border border-[#8fd3ff] font-mono font-bold text-[#27364d]">
                          <span>{row.oxidationLabel}</span>
                          <span className="text-sm font-sans font-semibold text-[#4c5f7a]">
                            ({row.tier})
                          </span>
                        </span>
                      </td>

                      <td
                        className={`py-3.5 px-4 font-bold whitespace-nowrap ${
                          isSelected ? 'bg-[#dff1ff]' : 'bg-[#f4faff]'
                        } text-[#1b5ec2]`}
                      >
                        <HiddenAnswerButton
                          variant="stock"
                          answer={row.stockName}
                          revealed={!stockHidden}
                          testId={`reveal-stock-${row.id}`}
                          onReveal={() => revealCell(`stock:${row.id}`)}
                        />
                      </td>

                      <td
                        className={`py-3.5 px-4 font-bold whitespace-nowrap ${
                          isSelected ? 'bg-[#ffe4e4]' : 'bg-[#fff7f7]'
                        } text-[#c93b3b]`}
                      >
                        <HiddenAnswerButton
                          variant="traditional"
                          answer={row.traditionalName}
                          revealed={!tradHidden}
                          testId={`reveal-trad-${row.id}`}
                          onReveal={() => revealCell(`trad:${row.id}`)}
                        />
                      </td>

                      <td className="py-3.5 px-4 text-[#27364d]">
                        <div className="flex flex-wrap items-center gap-1.5 font-medium">
                          <span className="font-mono font-bold text-[#27364d]">
                            <ChemFormula formula={row.exampleFormula} />
                          </span>
                          <span>=</span>
                          <span className="font-bold text-[#1b5ec2]">
                            {stockHidden ? '?' : row.exampleStockCompound}
                          </span>
                          <span>/</span>
                          <span className="font-bold text-[#c93b3b]">
                            {tradHidden ? '?' : row.exampleTraditionalCompound}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE STACKED CARDS (below md — 1 card per element with 2 mini-rows, zero horizontal scroll) */}
          <div
            data-testid="variable-metal-mobile-cards"
            className="md:hidden grid grid-cols-1 gap-3.5"
          >
            {filteredElements.map((el) => (
              <article
                key={el.symbol}
                data-testid={`guide-mobile-card-${el.symbol}`}
                className="rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] overflow-hidden shadow-xs"
              >
                <div className="px-4 py-3 bg-[#e8f6ff] border-b border-[#8fd3ff] flex items-center justify-between gap-2">
                  <h4 className="font-display text-xl text-[#27364d]">
                    {el.name}, <span className="font-mono text-[#2f80ed]">{el.symbol}</span>
                  </h4>
                  {el.rootNote ? (
                    <span className="px-2.5 py-1 rounded-xl bg-[#fff6df] border border-[#ffd45e] text-sm font-bold text-[#27364d]">
                      Latin: {el.rootNote}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#8fd3ff] text-sm font-semibold text-[#4c5f7a]">
                      English root
                    </span>
                  )}
                </div>

                <div className="divide-y divide-[#dceeff]">
                  {el.states.map((row) => {
                    const isSelected = activeInspectId === row.id;
                    const stockHidden =
                      displayMode === 'traditional' && !revealedCells[`stock:${row.id}`];
                    const tradHidden =
                      displayMode === 'stock' && !revealedCells[`trad:${row.id}`];

                    return (
                      <div
                        key={row.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedRowId(row.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedRowId(row.id);
                          }
                        }}
                        className={`p-3.5 space-y-2.5 cursor-pointer ${
                          isSelected ? 'bg-[#fff6df]' : 'bg-[#ffffff]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-xl bg-[#f3faff] border border-[#8fd3ff] font-mono font-bold text-base text-[#27364d]">
                            Oxidation: {row.oxidationLabel} ({row.tier})
                          </span>
                          <span className="text-sm font-bold text-[#2f80ed]">
                            {row.romanNumeral} / {row.traditionalSuffix}
                          </span>
                        </div>

                        {/* STOCK FIRST (on top) */}
                        <div className="rounded-xl bg-[#f2f9ff] border border-[#8fd3ff] p-2.5 flex items-center justify-between gap-2">
                          <StockMethodBadge />
                          <HiddenAnswerButton
                            variant="stock"
                            answer={row.stockName}
                            revealed={!stockHidden}
                            testId={`mobile-reveal-stock-${row.id}`}
                            onReveal={() => revealCell(`stock:${row.id}`)}
                          />
                        </div>

                        {/* TRADITIONAL SECOND (below) */}
                        <div className="rounded-xl bg-[#fff5f5] border border-[#ffb3b3] p-2.5 flex items-center justify-between gap-2">
                          <TraditionalMethodBadge />
                          <HiddenAnswerButton
                            variant="traditional"
                            answer={row.traditionalName}
                            revealed={!tradHidden}
                            testId={`mobile-reveal-trad-${row.id}`}
                            onReveal={() => revealCell(`trad:${row.id}`)}
                          />
                        </div>

                        <div className="rounded-xl bg-[#f9fcff] border border-[#dceeff] px-3 py-2 text-base">
                          <span className="font-mono font-bold text-[#27364d]">
                            <ChemFormula formula={row.exampleFormula} />
                          </span>{' '}
                          ={' '}
                          <span className="font-bold text-[#1b5ec2]">
                            {stockHidden ? '?' : row.exampleStockCompound}
                          </span>{' '}
                          /{' '}
                          <span className="font-bold text-[#c93b3b]">
                            {tradHidden ? '?' : row.exampleTraditionalCompound}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Root Name Note Under the Table */}
      <div
        data-testid="guide-root-note"
        className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] p-4 text-base font-medium text-[#27364d] leading-relaxed"
      >
        <strong className="font-display text-lg text-[#27364d]">Root Name Note: </strong>
        <span>{ROOT_NAME_NOTE_TEXT}</span>
      </div>

      {/* Interactive "Try It" Card */}
      <section
        data-testid="guide-try-it-card"
        aria-label="Try It Variable Metal Compound Builder"
        className="rounded-2xl bg-[#f3faff] border-2 border-[#2f80ed] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#ffd45e] text-[#27364d] font-display text-sm uppercase tracking-wide mb-1">
              Try It
            </span>
            <h4 className="font-display text-xl text-[#27364d]">
              Tap an Element + Oxidation Number to Build a Fresh Compound
            </h4>
          </div>
          <span className="text-base font-semibold text-[#1b5ec2]">
            All practice combinations avoid table examples
          </span>
        </div>

        {/* Step 1: Element Chips */}
        <div className="space-y-2">
          <p className="text-base font-bold text-[#27364d]">1. Choose a Variable Metal:</p>
          <div className="flex flex-wrap gap-2">
            {VARIABLE_METAL_ELEMENTS.map((el) => {
              const active = el.symbol === selectedTryElement.symbol;
              return (
                <button
                  key={el.symbol}
                  type="button"
                  data-testid={`try-element-${el.symbol}`}
                  aria-pressed={active}
                  onClick={() => handleSelectTryElement(el.symbol)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-base font-bold border-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2f80ed] border-[#1b5ec2] text-[#ffffff] shadow-xs'
                      : 'bg-[#ffffff] hover:bg-[#e8f6ff] border-[#8fd3ff] text-[#27364d]'
                  }`}
                >
                  {el.name} (<span className="font-mono">{el.symbol}</span>)
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2 & 3: Oxidation Number + Partner Anion */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-base font-bold text-[#27364d]">2. Choose Oxidation Number:</p>
            <div className="flex flex-wrap gap-2">
              {selectedTryElement.states.map((st) => {
                const active = st.oxidationNumber === tryOxidation;
                return (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`try-ox-${st.oxidationNumber}`}
                    aria-pressed={active}
                    onClick={() => setTryOxidation(st.oxidationNumber)}
                    className={`min-h-[46px] px-4 py-2 rounded-xl text-base font-bold border-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#ffd45e] border-[#e6ae19] text-[#27364d] shadow-xs'
                        : 'bg-[#ffffff] hover:bg-[#fff6df] border-[#ffd45e] text-[#27364d]'
                    }`}
                  >
                    <span className="font-mono">{st.oxidationLabel}</span>{' '}
                    <span className="text-sm font-semibold">
                      ({st.tier}: {st.romanNumeral} / {st.traditionalSuffix})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-base font-bold text-[#27364d]">3. Partner Ion:</p>
            <div className="flex flex-wrap gap-2">
              {TRY_IT_ANIONS.map((anion) => {
                const active = anion.id === tryAnionId;
                return (
                  <button
                    key={anion.id}
                    type="button"
                    data-testid={`try-anion-${anion.id}`}
                    aria-pressed={active}
                    onClick={() => setTryAnionId(anion.id)}
                    className={`min-h-[44px] px-3 py-1.5 rounded-xl text-base font-bold border-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#d9f7ea] border-[#2f855a] text-[#1f6b4b] shadow-xs'
                      : 'bg-[#ffffff] hover:bg-[#d9f7ea]/50 border-[#9be3be] text-[#27364d]'
                    }`}
                  >
                    {anion.anionName} (<ChemFormula formula={anion.ionLabel} />)
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Result Card: STOCK on top (first), TRADITIONAL second */}
        {tryResult && (
          <div
            data-testid="try-it-output"
            className="rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
          >
            <div className="space-y-1">
              <p className="text-base font-semibold text-[#4c5f7a]">
                Ions &amp; Formula (Subtopic {tryResult.ruleId})
              </p>
              <div className="flex flex-wrap items-center gap-2 text-base font-bold text-[#27364d]">
                <span className="font-mono text-[#1b5ec2]">
                  <ChemFormula formula={tryResult.cationIonFormula} />
                </span>
                <span>+</span>
                <span className="font-mono text-[#1f6b4b]">
                  <ChemFormula formula={tryResult.anionIonFormula} />
                </span>
                <ArrowRight className="w-4 h-4 text-[#2f80ed]" />
                <span
                  data-testid="try-it-formula"
                  className="font-mono text-2xl font-extrabold text-[#27364d] px-3 py-1 rounded-xl bg-[#fff6df] border border-[#ffd45e]"
                >
                  <ChemTokenList tokens={tryResult.formulaTokens} />
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#e8f6ff] border-2 border-[#8fd3ff] p-3.5 space-y-1.5">
              <StockMethodBadge />
              <p
                data-testid="try-it-stock-name"
                className="text-lg font-extrabold text-[#1b5ec2]"
              >
                {tryResult.stockCompoundName}
              </p>
            </div>

            <div className="rounded-xl bg-[#fff0f0] border-2 border-[#ffb3b3] p-3.5 space-y-1.5">
              <TraditionalMethodBadge />
              <p
                data-testid="try-it-traditional-name"
                className="text-lg font-extrabold text-[#c93b3b]"
              >
                {tryResult.traditionalCompoundName}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
