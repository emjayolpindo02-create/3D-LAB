import { computeCrissCross, FormulaToken, tokensToPlainString } from './crissCross';

export type OxidationTier = 'lower' | 'higher';

export interface VariableMetalState {
  id: string;
  symbol: string;
  elementName: string;
  oxidationNumber: number;
  oxidationLabel: string;
  romanNumeral: string;
  tier: OxidationTier;
  stockName: string;
  traditionalName: string;
  traditionalSuffix: '-ous' | '-ic';
  exampleFormula: string;
  exampleStockCompound: string;
  exampleTraditionalCompound: string;
}

export interface VariableMetalElement {
  symbol: string;
  name: string;
  rootType: 'latin' | 'english';
  rootNote?: string;
  states: [VariableMetalState, VariableMetalState];
}

export interface MethodClueRow {
  clue: string;
  stock: string;
  traditional: string;
}

export interface TryItAnionOption {
  id: string;
  symbol: string;
  charge: number;
  ionLabel: string;
  anionName: string;
  isPolyatomic: boolean;
}

export interface TryItSynthesisResult {
  elementName: string;
  symbol: string;
  oxidationLabel: string;
  romanNumeral: string;
  tier: OxidationTier;
  traditionalSuffix: '-ous' | '-ic';
  cationIonFormula: string;
  anionIonFormula: string;
  formulaPlain: string;
  formulaTokens: FormulaToken[];
  stockCompoundName: string;
  traditionalCompoundName: string;
  ruleId: 3 | 7;
}

export const VARIABLE_METAL_ELEMENTS: VariableMetalElement[] = [
  {
    symbol: 'Cu',
    name: 'Copper',
    rootType: 'latin',
    rootNote: 'cuprum',
    states: [
      {
        id: 'Cu-+1',
        symbol: 'Cu',
        elementName: 'Copper',
        oxidationNumber: 1,
        oxidationLabel: '+1',
        romanNumeral: '(I)',
        tier: 'lower',
        stockName: 'copper (I)',
        traditionalName: 'cuprous',
        traditionalSuffix: '-ous',
        exampleFormula: 'Cu2O',
        exampleStockCompound: 'copper (I) oxide',
        exampleTraditionalCompound: 'cuprous oxide',
      },
      {
        id: 'Cu-+2',
        symbol: 'Cu',
        elementName: 'Copper',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'higher',
        stockName: 'copper (II)',
        traditionalName: 'cupric',
        traditionalSuffix: '-ic',
        exampleFormula: 'CuO',
        exampleStockCompound: 'copper (II) oxide',
        exampleTraditionalCompound: 'cupric oxide',
      },
    ],
  },
  {
    symbol: 'Fe',
    name: 'Iron',
    rootType: 'latin',
    rootNote: 'ferrum',
    states: [
      {
        id: 'Fe-+2',
        symbol: 'Fe',
        elementName: 'Iron',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'lower',
        stockName: 'iron (II)',
        traditionalName: 'ferrous',
        traditionalSuffix: '-ous',
        exampleFormula: 'FeS',
        exampleStockCompound: 'iron (II) sulfide',
        exampleTraditionalCompound: 'ferrous sulfide',
      },
      {
        id: 'Fe-+3',
        symbol: 'Fe',
        elementName: 'Iron',
        oxidationNumber: 3,
        oxidationLabel: '+3',
        romanNumeral: '(III)',
        tier: 'higher',
        stockName: 'iron (III)',
        traditionalName: 'ferric',
        traditionalSuffix: '-ic',
        exampleFormula: 'Fe2S3',
        exampleStockCompound: 'iron (III) sulfide',
        exampleTraditionalCompound: 'ferric sulfide',
      },
    ],
  },
  {
    symbol: 'Co',
    name: 'Cobalt',
    rootType: 'english',
    states: [
      {
        id: 'Co-+2',
        symbol: 'Co',
        elementName: 'Cobalt',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'lower',
        stockName: 'cobalt (II)',
        traditionalName: 'cobaltous',
        traditionalSuffix: '-ous',
        exampleFormula: 'CoCl2',
        exampleStockCompound: 'cobalt (II) chloride',
        exampleTraditionalCompound: 'cobaltous chloride',
      },
      {
        id: 'Co-+3',
        symbol: 'Co',
        elementName: 'Cobalt',
        oxidationNumber: 3,
        oxidationLabel: '+3',
        romanNumeral: '(III)',
        tier: 'higher',
        stockName: 'cobalt (III)',
        traditionalName: 'cobaltic',
        traditionalSuffix: '-ic',
        exampleFormula: 'CoCl3',
        exampleStockCompound: 'cobalt (III) chloride',
        exampleTraditionalCompound: 'cobaltic chloride',
      },
    ],
  },
  {
    symbol: 'Mn',
    name: 'Manganese',
    rootType: 'english',
    states: [
      {
        id: 'Mn-+2',
        symbol: 'Mn',
        elementName: 'Manganese',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'lower',
        stockName: 'manganese (II)',
        traditionalName: 'manganous',
        traditionalSuffix: '-ous',
        exampleFormula: 'MnO',
        exampleStockCompound: 'manganese (II) oxide',
        exampleTraditionalCompound: 'manganous oxide',
      },
      {
        id: 'Mn-+3',
        symbol: 'Mn',
        elementName: 'Manganese',
        oxidationNumber: 3,
        oxidationLabel: '+3',
        romanNumeral: '(III)',
        tier: 'higher',
        stockName: 'manganese (III)',
        traditionalName: 'manganic',
        traditionalSuffix: '-ic',
        exampleFormula: 'Mn2O3',
        exampleStockCompound: 'manganese (III) oxide',
        exampleTraditionalCompound: 'manganic oxide',
      },
    ],
  },
  {
    symbol: 'Hg',
    name: 'Mercury',
    rootType: 'english',
    states: [
      {
        id: 'Hg-+1',
        symbol: 'Hg',
        elementName: 'Mercury',
        oxidationNumber: 1,
        oxidationLabel: '+1',
        romanNumeral: '(I)',
        tier: 'lower',
        stockName: 'mercury (I)',
        traditionalName: 'mercurous',
        traditionalSuffix: '-ous',
        exampleFormula: 'Hg2O',
        exampleStockCompound: 'mercury (I) oxide',
        exampleTraditionalCompound: 'mercurous oxide',
      },
      {
        id: 'Hg-+2',
        symbol: 'Hg',
        elementName: 'Mercury',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'higher',
        stockName: 'mercury (II)',
        traditionalName: 'mercuric',
        traditionalSuffix: '-ic',
        exampleFormula: 'HgO',
        exampleStockCompound: 'mercury (II) oxide',
        exampleTraditionalCompound: 'mercuric oxide',
      },
    ],
  },
  {
    symbol: 'Sn',
    name: 'Tin',
    rootType: 'latin',
    rootNote: 'stannum',
    states: [
      {
        id: 'Sn-+2',
        symbol: 'Sn',
        elementName: 'Tin',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'lower',
        stockName: 'tin (II)',
        traditionalName: 'stannous',
        traditionalSuffix: '-ous',
        exampleFormula: 'SnCl2',
        exampleStockCompound: 'tin (II) chloride',
        exampleTraditionalCompound: 'stannous chloride',
      },
      {
        id: 'Sn-+4',
        symbol: 'Sn',
        elementName: 'Tin',
        oxidationNumber: 4,
        oxidationLabel: '+4',
        romanNumeral: '(IV)',
        tier: 'higher',
        stockName: 'tin (IV)',
        traditionalName: 'stannic',
        traditionalSuffix: '-ic',
        exampleFormula: 'SnCl4',
        exampleStockCompound: 'tin (IV) chloride',
        exampleTraditionalCompound: 'stannic chloride',
      },
    ],
  },
  {
    symbol: 'Pb',
    name: 'Lead',
    rootType: 'latin',
    rootNote: 'plumbum',
    states: [
      {
        id: 'Pb-+2',
        symbol: 'Pb',
        elementName: 'Lead',
        oxidationNumber: 2,
        oxidationLabel: '+2',
        romanNumeral: '(II)',
        tier: 'lower',
        stockName: 'lead (II)',
        traditionalName: 'plumbous',
        traditionalSuffix: '-ous',
        exampleFormula: 'Pb(NO3)2',
        exampleStockCompound: 'lead (II) nitrate',
        exampleTraditionalCompound: 'plumbous nitrate',
      },
      {
        id: 'Pb-+4',
        symbol: 'Pb',
        elementName: 'Lead',
        oxidationNumber: 4,
        oxidationLabel: '+4',
        romanNumeral: '(IV)',
        tier: 'higher',
        stockName: 'lead (IV)',
        traditionalName: 'plumbic',
        traditionalSuffix: '-ic',
        exampleFormula: 'Pb(NO3)4',
        exampleStockCompound: 'lead (IV) nitrate',
        exampleTraditionalCompound: 'plumbic nitrate',
      },
    ],
  },
  {
    symbol: 'As',
    name: 'Arsenic',
    rootType: 'english',
    states: [
      {
        id: 'As-+3',
        symbol: 'As',
        elementName: 'Arsenic',
        oxidationNumber: 3,
        oxidationLabel: '+3',
        romanNumeral: '(III)',
        tier: 'lower',
        stockName: 'arsenic (III)',
        traditionalName: 'arsenous',
        traditionalSuffix: '-ous',
        exampleFormula: 'As2O3',
        exampleStockCompound: 'arsenic (III) oxide',
        exampleTraditionalCompound: 'arsenous oxide',
      },
      {
        id: 'As-+5',
        symbol: 'As',
        elementName: 'Arsenic',
        oxidationNumber: 5,
        oxidationLabel: '+5',
        romanNumeral: '(V)',
        tier: 'higher',
        stockName: 'arsenic (V)',
        traditionalName: 'arsenic',
        traditionalSuffix: '-ic',
        exampleFormula: 'As2O5',
        exampleStockCompound: 'arsenic (V) oxide',
        exampleTraditionalCompound: 'arsenic oxide',
      },
    ],
  },
  {
    symbol: 'Sb',
    name: 'Antimony',
    rootType: 'english',
    states: [
      {
        id: 'Sb-+3',
        symbol: 'Sb',
        elementName: 'Antimony',
        oxidationNumber: 3,
        oxidationLabel: '+3',
        romanNumeral: '(III)',
        tier: 'lower',
        stockName: 'antimony (III)',
        traditionalName: 'antimonous',
        traditionalSuffix: '-ous',
        exampleFormula: 'Sb2O3',
        exampleStockCompound: 'antimony (III) oxide',
        exampleTraditionalCompound: 'antimonous oxide',
      },
      {
        id: 'Sb-+5',
        symbol: 'Sb',
        elementName: 'Antimony',
        oxidationNumber: 5,
        oxidationLabel: '+5',
        romanNumeral: '(V)',
        tier: 'higher',
        stockName: 'antimony (V)',
        traditionalName: 'antimonic',
        traditionalSuffix: '-ic',
        exampleFormula: 'Sb2O5',
        exampleStockCompound: 'antimony (V) oxide',
        exampleTraditionalCompound: 'antimonic oxide',
      },
    ],
  },
];

export const VARIABLE_METAL_ROWS: VariableMetalState[] = VARIABLE_METAL_ELEMENTS.flatMap(
  (el) => el.states,
);

export const VARIABLE_METAL_GUIDE_FORMULAS: string[] = VARIABLE_METAL_ROWS.map(
  (row) => row.exampleFormula,
);

export const HOW_TO_TELL_CLUES: MethodClueRow[] = [
  {
    clue: "Metal's name",
    stock: 'English name',
    traditional: 'Latin or English root',
  },
  {
    clue: 'Oxidation number',
    stock: 'Roman numeral in parentheses, such as (II)',
    traditional: 'Suffix: lower number = -ous, higher number = -ic',
  },
  {
    clue: 'Example',
    stock: 'iron (III) oxide',
    traditional: 'ferric oxide',
  },
  {
    clue: 'Developed by',
    stock: 'Alfred Stock (1919, an IUPAC-accepted system)',
    traditional: 'Older common system',
  },
];

export const SHORT_METHOD_RULE_TEXT =
  'Stock = Roman numeral. Traditional = -ous (lower) or -ic (higher).';

export const ROOT_NAME_NOTE_TEXT =
  'Cu = cuprum, Fe = ferrum, Sn = stannum, Pb = plumbum (the Traditional method uses the Latin root when available; for Co, Mn, Hg, As, and Sb it uses the English root).';

/**
 * Practice anions used in the interactive "Try it" builder.
 * Chosen intentionally so none of the 108 generated compounds duplicate the 18 lesson examples.
 */
export const TRY_IT_ANIONS: TryItAnionOption[] = [
  { id: 'Br-', symbol: 'Br', charge: -1, ionLabel: 'Br-', anionName: 'bromide', isPolyatomic: false },
  { id: 'F-', symbol: 'F', charge: -1, ionLabel: 'F-', anionName: 'fluoride', isPolyatomic: false },
  { id: 'I-', symbol: 'I', charge: -1, ionLabel: 'I-', anionName: 'iodide', isPolyatomic: false },
  {
    id: 'C2O4^2-',
    symbol: 'C2O4',
    charge: -2,
    ionLabel: 'C2O4^2-',
    anionName: 'oxalate',
    isPolyatomic: true,
  },
  {
    id: 'CO3^2-',
    symbol: 'CO3',
    charge: -2,
    ionLabel: 'CO3^2-',
    anionName: 'carbonate',
    isPolyatomic: true,
  },
  {
    id: 'PO4^3-',
    symbol: 'PO4',
    charge: -3,
    ionLabel: 'PO4^3-',
    anionName: 'phosphate',
    isPolyatomic: true,
  },
];

export function filterVariableMetalElements(query: string): VariableMetalElement[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return VARIABLE_METAL_ELEMENTS;
  return VARIABLE_METAL_ELEMENTS.filter(
    (el) =>
      el.name.toLowerCase().includes(clean) ||
      el.symbol.toLowerCase().includes(clean) ||
      (el.rootNote && el.rootNote.toLowerCase().includes(clean)),
  );
}

export function synthesizeTryItCompound(
  symbol: string,
  oxidationNumber: number,
  anionId: string,
): TryItSynthesisResult | null {
  const element = VARIABLE_METAL_ELEMENTS.find((el) => el.symbol === symbol);
  if (!element) return null;
  const state = element.states.find((s) => s.oxidationNumber === oxidationNumber);
  if (!state) return null;
  const anion = TRY_IT_ANIONS.find((a) => a.id === anionId);
  if (!anion) return null;

  const criss = computeCrissCross({
    cationSymbol: element.symbol,
    cationCharge: state.oxidationNumber,
    anionSymbol: anion.symbol,
    anionCharge: Math.abs(anion.charge),
  });
  if (!criss.valid) return null;

  const cationIonFormula =
    state.oxidationNumber === 1
      ? `${element.symbol}+`
      : `${element.symbol}^${state.oxidationNumber}+`;

  return {
    elementName: element.name,
    symbol: element.symbol,
    oxidationLabel: state.oxidationLabel,
    romanNumeral: state.romanNumeral,
    tier: state.tier,
    traditionalSuffix: state.traditionalSuffix,
    cationIonFormula,
    anionIonFormula: anion.ionLabel,
    formulaPlain: tokensToPlainString(criss.finalFormulaTokens),
    formulaTokens: criss.finalFormulaTokens,
    stockCompoundName: `${state.stockName} ${anion.anionName}`,
    traditionalCompoundName: `${state.traditionalName} ${anion.anionName}`,
    ruleId: anion.isPolyatomic ? 7 : 3,
  };
}
