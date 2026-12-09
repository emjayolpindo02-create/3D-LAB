export interface CrissCrossInput {
  cationSymbol: string;
  cationCharge: number; // positive integer, e.g. 1..7
  anionSymbol: string;
  anionCharge: number; // positive magnitude integer, e.g. 1..7
}

export interface FormulaToken {
  text: string;
  kind: 'normal' | 'sub' | 'sup';
}

export interface CrissCrossResult {
  valid: boolean;
  error?: string;
  cationCharge: number;
  anionCharge: number;
  rawCationSub: number;
  rawAnionSub: number;
  reducedCationSub: number;
  reducedAnionSub: number;
  wasReduced: boolean;
  cationPolyatomic: boolean;
  anionPolyatomic: boolean;
  rawFormulaTokens: FormulaToken[];
  finalFormulaTokens: FormulaToken[];
  cationIonTokens: FormulaToken[];
  anionIonTokens: FormulaToken[];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Detects whether an ion symbol contains more than one element or an inner subscript
 * (e.g., NH4, NO3, PO4, SO4, C2O4, SiO4, OH, CN) so it gets wrapped in parentheses when subscript > 1.
 */
export function isPolyatomicIon(symbol: string): boolean {
  const clean = symbol.trim();
  if (!clean) return false;
  // Contains digits (inner subscript) or more than one uppercase letter
  if (/\d/.test(clean)) return true;
  const upperMatches = clean.match(/[A-Z]/g);
  return (upperMatches?.length ?? 0) > 1;
}

/**
 * Parses a plain chemical symbol like "PO4", "NH4", "Fe", "SiO4", "C2O4" into normal/sub tokens.
 */
export function tokenizeIonBase(symbol: string): FormulaToken[] {
  const tokens: FormulaToken[] = [];
  const clean = symbol.trim();
  let i = 0;
  while (i < clean.length) {
    if (/\d/.test(clean[i])) {
      let num = '';
      while (i < clean.length && /\d/.test(clean[i])) {
        num += clean[i];
        i++;
      }
      tokens.push({ text: num, kind: 'sub' });
    } else {
      let text = '';
      while (i < clean.length && !/\d/.test(clean[i])) {
        text += clean[i];
        i++;
      }
      tokens.push({ text, kind: 'normal' });
    }
  }
  return tokens;
}

function buildPartTokens(symbol: string, sub: number, polyatomic: boolean): FormulaToken[] {
  const base = tokenizeIonBase(symbol);
  if (sub <= 1) return base;
  if (polyatomic) {
    return [
      { text: '(', kind: 'normal' },
      ...base,
      { text: ')', kind: 'normal' },
      { text: String(sub), kind: 'sub' },
    ];
  }
  return [...base, { text: String(sub), kind: 'sub' }];
}

export function computeCrissCross(input: CrissCrossInput): CrissCrossResult {
  const cationSymbol = input.cationSymbol.trim() || 'M';
  const anionSymbol = input.anionSymbol.trim() || 'X';
  const cCharge = Math.trunc(Math.abs(input.cationCharge));
  const aCharge = Math.trunc(Math.abs(input.anionCharge));

  if (!Number.isFinite(cCharge) || cCharge < 1 || cCharge > 8 || !Number.isFinite(aCharge) || aCharge < 1 || aCharge > 8) {
    return {
      valid: false,
      error: 'Enter whole-number ion charges between 1 and 8.',
      cationCharge: cCharge || 1,
      anionCharge: aCharge || 1,
      rawCationSub: 1,
      rawAnionSub: 1,
      reducedCationSub: 1,
      reducedAnionSub: 1,
      wasReduced: false,
      cationPolyatomic: false,
      anionPolyatomic: false,
      rawFormulaTokens: [],
      finalFormulaTokens: [],
      cationIonTokens: [],
      anionIonTokens: [],
    };
  }

  const divisor = gcd(cCharge, aCharge);
  const rawCationSub = aCharge;
  const rawAnionSub = cCharge;
  const reducedCationSub = rawCationSub / divisor;
  const reducedAnionSub = rawAnionSub / divisor;
  const wasReduced = divisor > 1;

  const cationPolyatomic = isPolyatomicIon(cationSymbol);
  const anionPolyatomic = isPolyatomicIon(anionSymbol);

  const cationIonTokens: FormulaToken[] = [
    ...tokenizeIonBase(cationSymbol),
    { text: cCharge === 1 ? '+' : `${cCharge}+`, kind: 'sup' },
  ];
  const anionIonTokens: FormulaToken[] = [
    ...tokenizeIonBase(anionSymbol),
    { text: aCharge === 1 ? '−' : `${aCharge}−`, kind: 'sup' },
  ];

  const rawFormulaTokens = [
    ...buildPartTokens(cationSymbol, rawCationSub, cationPolyatomic),
    ...buildPartTokens(anionSymbol, rawAnionSub, anionPolyatomic),
  ];

  const finalFormulaTokens = [
    ...buildPartTokens(cationSymbol, reducedCationSub, cationPolyatomic),
    ...buildPartTokens(anionSymbol, reducedAnionSub, anionPolyatomic),
  ];

  return {
    valid: true,
    cationCharge: cCharge,
    anionCharge: aCharge,
    rawCationSub,
    rawAnionSub,
    reducedCationSub,
    reducedAnionSub,
    wasReduced,
    cationPolyatomic,
    anionPolyatomic,
    rawFormulaTokens,
    finalFormulaTokens,
    cationIonTokens,
    anionIonTokens,
  };
}

export function tokensToPlainString(tokens: FormulaToken[]): string {
  return tokens.map((t) => t.text).join('');
}
