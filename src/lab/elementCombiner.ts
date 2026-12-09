import { computeCrissCross, CrissCrossResult, tokensToPlainString } from './crissCross';

export type SpeciesCategory =
  | 'fixed-metal'
  | 'variable-metal'
  | 'hydrogen'
  | 'nonmetal-cation'
  | 'nonmetal-anion'
  | 'halogen-anion'
  | 'polyatomic-cation'
  | 'polyatomic-anion';

export interface ChemicalSpecies {
  id: string;
  symbol: string; // e.g. "Fe", "NO3", "PO4", "O"
  charge: number; // signed integer (+1..+6 or -1..-4)
  displayName: string; // e.g. "iron (III)", "nitrate", "oxygen"
  category: SpeciesCategory;
  latinStem?: string; // e.g. "ferric", "ferrous", "cuprous", "plumbic"
  nonmetalIdeName?: string; // e.g. "oxide", "sulfide", "chloride"
  binaryAcidStem?: string; // e.g. "fluoric", "chloric"
  ternaryAcidStem?: string; // e.g. "nitrous", "sulfuric"
  positiveNonmetalName?: string; // e.g. "carbon", "nitrogen", "sulfur"
}

export interface WhiteboardCombinationResult {
  valid: boolean;
  error?: string;
  cation: ChemicalSpecies;
  anion: ChemicalSpecies;
  crissCross: CrissCrossResult;
  formulaPlain: string;
  primaryName: string;
  traditionalName?: string;
  ruleAppliedId: number;
  ruleAppliedTitle: string;
  howToRead: string;
}

export const CATION_CATALOG: ChemicalSpecies[] = [
  // Fixed-oxidation metals & ammonium
  { id: 'Li+', symbol: 'Li', charge: 1, displayName: 'lithium', category: 'fixed-metal' },
  { id: 'Na+', symbol: 'Na', charge: 1, displayName: 'sodium', category: 'fixed-metal' },
  { id: 'K+', symbol: 'K', charge: 1, displayName: 'potassium', category: 'fixed-metal' },
  { id: 'Ag+', symbol: 'Ag', charge: 1, displayName: 'silver', category: 'fixed-metal' },
  { id: 'Mg2+', symbol: 'Mg', charge: 2, displayName: 'magnesium', category: 'fixed-metal' },
  { id: 'Ca2+', symbol: 'Ca', charge: 2, displayName: 'calcium', category: 'fixed-metal' },
  { id: 'Zn2+', symbol: 'Zn', charge: 2, displayName: 'zinc', category: 'fixed-metal' },
  { id: 'Al3+', symbol: 'Al', charge: 3, displayName: 'aluminum', category: 'fixed-metal' },
  { id: 'NH4+', symbol: 'NH4', charge: 1, displayName: 'ammonium', category: 'polyatomic-cation' },

  // Variable-oxidation metals
  { id: 'Cu+', symbol: 'Cu', charge: 1, displayName: 'copper', category: 'variable-metal', latinStem: 'cuprous' },
  { id: 'Cu2+', symbol: 'Cu', charge: 2, displayName: 'copper', category: 'variable-metal', latinStem: 'cupric' },
  { id: 'Fe2+', symbol: 'Fe', charge: 2, displayName: 'iron', category: 'variable-metal', latinStem: 'ferrous' },
  { id: 'Fe3+', symbol: 'Fe', charge: 3, displayName: 'iron', category: 'variable-metal', latinStem: 'ferric' },
  { id: 'Hg+', symbol: 'Hg', charge: 1, displayName: 'mercury', category: 'variable-metal', latinStem: 'mercurous' },
  { id: 'Hg2+', symbol: 'Hg', charge: 2, displayName: 'mercury', category: 'variable-metal', latinStem: 'mercuric' },
  { id: 'Sn2+', symbol: 'Sn', charge: 2, displayName: 'tin', category: 'variable-metal', latinStem: 'stannous' },
  { id: 'Sn4+', symbol: 'Sn', charge: 4, displayName: 'tin', category: 'variable-metal', latinStem: 'stannic' },
  { id: 'Pb2+', symbol: 'Pb', charge: 2, displayName: 'lead', category: 'variable-metal', latinStem: 'plumbous' },
  { id: 'Pb4+', symbol: 'Pb', charge: 4, displayName: 'lead', category: 'variable-metal', latinStem: 'plumbic' },
  { id: 'Co2+', symbol: 'Co', charge: 2, displayName: 'cobalt', category: 'variable-metal' },
  { id: 'Co3+', symbol: 'Co', charge: 3, displayName: 'cobalt', category: 'variable-metal' },
  { id: 'Mn2+', symbol: 'Mn', charge: 2, displayName: 'manganese', category: 'variable-metal' },
  { id: 'Mn3+', symbol: 'Mn', charge: 3, displayName: 'manganese', category: 'variable-metal' },

  // Hydrogen & positive nonmetals
  { id: 'H+', symbol: 'H', charge: 1, displayName: 'hydrogen', category: 'hydrogen' },
  { id: 'C4+', symbol: 'C', charge: 4, displayName: 'carbon', category: 'nonmetal-cation', positiveNonmetalName: 'carbon' },
  { id: 'N5+', symbol: 'N', charge: 5, displayName: 'nitrogen', category: 'nonmetal-cation', positiveNonmetalName: 'nitrogen' },
  { id: 'P5+', symbol: 'P', charge: 5, displayName: 'phosphorus', category: 'nonmetal-cation', positiveNonmetalName: 'phosphorus' },
  { id: 'S4+', symbol: 'S', charge: 4, displayName: 'sulfur', category: 'nonmetal-cation', positiveNonmetalName: 'sulfur' },
  { id: 'S6+', symbol: 'S', charge: 6, displayName: 'sulfur', category: 'nonmetal-cation', positiveNonmetalName: 'sulfur' },
];

export const ANION_CATALOG: ChemicalSpecies[] = [
  // Halogens
  { id: 'F-', symbol: 'F', charge: -1, displayName: 'fluorine', category: 'halogen-anion', nonmetalIdeName: 'fluoride', binaryAcidStem: 'fluoric' },
  { id: 'Cl-', symbol: 'Cl', charge: -1, displayName: 'chlorine', category: 'halogen-anion', nonmetalIdeName: 'chloride', binaryAcidStem: 'chloric' },
  { id: 'Br-', symbol: 'Br', charge: -1, displayName: 'bromine', category: 'halogen-anion', nonmetalIdeName: 'bromide', binaryAcidStem: 'bromic' },
  { id: 'I-', symbol: 'I', charge: -1, displayName: 'iodine', category: 'halogen-anion', nonmetalIdeName: 'iodide', binaryAcidStem: 'iodic' },

  // Other nonmetal anions
  { id: 'H-', symbol: 'H', charge: -1, displayName: 'hydrogen', category: 'nonmetal-anion', nonmetalIdeName: 'hydride' },
  { id: 'O2-', symbol: 'O', charge: -2, displayName: 'oxygen', category: 'nonmetal-anion', nonmetalIdeName: 'oxide' },
  { id: 'S2-', symbol: 'S', charge: -2, displayName: 'sulfur', category: 'nonmetal-anion', nonmetalIdeName: 'sulfide' },
  { id: 'N3-', symbol: 'N', charge: -3, displayName: 'nitrogen', category: 'nonmetal-anion', nonmetalIdeName: 'nitride' },
  { id: 'P3-', symbol: 'P', charge: -3, displayName: 'phosphorus', category: 'nonmetal-anion', nonmetalIdeName: 'phosphide' },
  { id: 'C4-', symbol: 'C', charge: -4, displayName: 'carbon', category: 'nonmetal-anion', nonmetalIdeName: 'carbide' },

  // Polyatomic anions
  { id: 'OH-', symbol: 'OH', charge: -1, displayName: 'hydroxide', category: 'polyatomic-anion' },
  { id: 'NO2-', symbol: 'NO2', charge: -1, displayName: 'nitrite', category: 'polyatomic-anion', ternaryAcidStem: 'nitrous' },
  { id: 'NO3-', symbol: 'NO3', charge: -1, displayName: 'nitrate', category: 'polyatomic-anion', ternaryAcidStem: 'nitric' },
  { id: 'IO2-', symbol: 'IO2', charge: -1, displayName: 'iodite', category: 'polyatomic-anion', ternaryAcidStem: 'iodous' },
  { id: 'IO3-', symbol: 'IO3', charge: -1, displayName: 'iodate', category: 'polyatomic-anion', ternaryAcidStem: 'iodic' },
  { id: 'SO3^2-', symbol: 'SO3', charge: -2, displayName: 'sulfite', category: 'polyatomic-anion', ternaryAcidStem: 'sulfurous' },
  { id: 'SO4^2-', symbol: 'SO4', charge: -2, displayName: 'sulfate', category: 'polyatomic-anion', ternaryAcidStem: 'sulfuric' },
  { id: 'C2O4^2-', symbol: 'C2O4', charge: -2, displayName: 'oxalate', category: 'polyatomic-anion', ternaryAcidStem: 'oxalic' },
  { id: 'CO3^2-', symbol: 'CO3', charge: -2, displayName: 'carbonate', category: 'polyatomic-anion', ternaryAcidStem: 'carbonic' },
  { id: 'PO4^3-', symbol: 'PO4', charge: -3, displayName: 'phosphate', category: 'polyatomic-anion', ternaryAcidStem: 'phosphoric' },
  { id: 'SiO4^4-', symbol: 'SiO4', charge: -4, displayName: 'silicate', category: 'polyatomic-anion', ternaryAcidStem: 'silicic' },
];

const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
};

const GREEK_PREFIXES: Record<number, string> = {
  1: 'mono',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'hexa',
  7: 'hepta',
  8: 'octa',
  9: 'nona',
  10: 'deca',
};

function applyGreekPrefix(count: number, rootName: string, isFirstElement: boolean): string {
  if (isFirstElement && count === 1) {
    return rootName;
  }
  const rawPrefix = GREEK_PREFIXES[count] ?? '';
  // Elide trailing 'a' or 'o' before vowel-starting oxide (monoxide, pentoxide, tetroxide)
  if ((rawPrefix.endsWith('o') || rawPrefix.endsWith('a')) && /^[aeiou]/i.test(rootName)) {
    return `${rawPrefix.slice(0, -1)}${rootName}`;
  }
  return `${rawPrefix}${rootName}`;
}

export function combineSpecies(
  cation: ChemicalSpecies,
  anion: ChemicalSpecies,
): WhiteboardCombinationResult {
  if (cation.charge <= 0 || anion.charge >= 0) {
    return {
      valid: false,
      error: 'Select one positive (+) element/ion and one negative (−) element/ion.',
      cation,
      anion,
      crissCross: computeCrissCross({
        cationSymbol: cation.symbol,
        cationCharge: Math.max(1, Math.abs(cation.charge)),
        anionSymbol: anion.symbol,
        anionCharge: Math.max(1, Math.abs(anion.charge)),
      }),
      formulaPlain: '',
      primaryName: '',
      ruleAppliedId: 1,
      ruleAppliedTitle: 'Rule 1: Criss-Cross Method (Writing Formulas)',
      howToRead: '',
    };
  }

  const crissCross = computeCrissCross({
    cationSymbol: cation.symbol,
    cationCharge: cation.charge,
    anionSymbol: anion.symbol,
    anionCharge: Math.abs(anion.charge),
  });

  const formulaPlain = tokensToPlainString(crissCross.finalFormulaTokens);

  // Special case: Water (H2O from H+ and O2- or OH-) and diatomic hydrogen (H+ + H-)
  if (cation.category === 'hydrogen' && anion.symbol === 'H') {
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain: 'H2',
      primaryName: 'hydrogen gas',
      ruleAppliedId: 1,
      ruleAppliedTitle: 'Diatomic Hydrogen Molecule',
      howToRead: 'H+ and H- pair into neutral diatomic hydrogen gas (H2).',
    };
  }

  if (cation.category === 'hydrogen' && (anion.symbol === 'O' || anion.symbol === 'OH')) {
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain: 'H2O',
      primaryName: 'water',
      ruleAppliedId: 8,
      ruleAppliedTitle: 'Rule 8: Ternary Acids (Special Note: Water)',
      howToRead: 'Read simply as "water" — a neutral substance that does NOT follow acid naming.',
    };
  }

  // Rule 5: Binary Acids (Hydrogen + Halogen)
  if (cation.category === 'hydrogen' && anion.category === 'halogen-anion') {
    const stem = anion.binaryAcidStem ?? `${anion.displayName}ic`;
    const primaryName = `hydro${stem} acid`;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      ruleAppliedId: 5,
      ruleAppliedTitle: 'Rule 5: Binary Acids (Hydrogen + Halogen)',
      howToRead: `Say "hydro-${stem} acid".`,
    };
  }

  // Rule 8: Ternary Acids (Hydrogen + Polyatomic Ion)
  if (cation.category === 'hydrogen' && anion.category === 'polyatomic-anion') {
    const acidRoot =
      anion.ternaryAcidStem ??
      (anion.displayName.endsWith('ate')
        ? `${anion.displayName.slice(0, -3)}ic`
        : anion.displayName.endsWith('ite')
          ? `${anion.displayName.slice(0, -3)}ous`
          : anion.displayName);
    const primaryName = `${acidRoot} acid`;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      ruleAppliedId: 8,
      ruleAppliedTitle: 'Rule 8: Ternary Acids (Hydrogen + Polyatomic Ion)',
      howToRead: `Say "${primaryName}" ("-ite" became "-ous acid", "-ate" became "-ic acid").`,
    };
  }

  // Rule 4: Nonmetal + Nonmetal (Greek prefixes)
  if (
    cation.category === 'nonmetal-cation' &&
    (anion.category === 'nonmetal-anion' || anion.category === 'halogen-anion')
  ) {
    const firstRoot = cation.positiveNonmetalName ?? cation.displayName;
    const secondRoot = anion.nonmetalIdeName ?? `${anion.displayName}ide`;
    const firstPart = applyGreekPrefix(crissCross.reducedCationSub, firstRoot, true);
    const secondPart = applyGreekPrefix(crissCross.reducedAnionSub, secondRoot, false);
    const primaryName = `${firstPart} ${secondPart}`;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      ruleAppliedId: 4,
      ruleAppliedTitle: 'Rule 4: Nonmetal + Nonmetal',
      howToRead: `Convert each subscript to its Greek prefix: "${primaryName}".`,
    };
  }

  // Rule 7: Variable-oxidation metal + Polyatomic Ion
  if (cation.category === 'variable-metal' && anion.category === 'polyatomic-anion') {
    const roman = ROMAN_NUMERALS[cation.charge] ?? String(cation.charge);
    const primaryName = `${cation.displayName} (${roman}) ${anion.displayName}`;
    const traditionalName = cation.latinStem
      ? `${cation.latinStem} ${anion.displayName}`
      : undefined;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      traditionalName,
      ruleAppliedId: 7,
      ruleAppliedTitle: 'Rule 7: Metal (variable) + Polyatomic Ion',
      howToRead: traditionalName
        ? `Say "${cation.displayName} ${cation.charge} ${anion.displayName}" (Stock) or "${traditionalName}" (traditional).`
        : `Say "${cation.displayName} ${cation.charge} ${anion.displayName}".`,
    };
  }

  // Rule 6: Fixed-oxidation metal (or NH4+) + Polyatomic Ion
  if (
    (cation.category === 'fixed-metal' || cation.category === 'polyatomic-cation') &&
    anion.category === 'polyatomic-anion'
  ) {
    const primaryName = `${cation.displayName} ${anion.displayName}`;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      ruleAppliedId: 6,
      ruleAppliedTitle: 'Rule 6: Metal (1 oxidation no.) + Polyatomic Ion',
      howToRead: `Say "${primaryName}"; parentheses and subscripts are not read.`,
    };
  }

  // Rule 3: Variable-oxidation metal + Nonmetal
  const anionIde = anion.nonmetalIdeName ?? `${anion.displayName}ide`;
  if (cation.category === 'variable-metal') {
    const roman = ROMAN_NUMERALS[cation.charge] ?? String(cation.charge);
    const primaryName = `${cation.displayName} (${roman}) ${anionIde}`;
    const traditionalName = cation.latinStem ? `${cation.latinStem} ${anionIde}` : undefined;
    return {
      valid: true,
      cation,
      anion,
      crissCross,
      formulaPlain,
      primaryName,
      traditionalName,
      ruleAppliedId: 3,
      ruleAppliedTitle: 'Rule 3: Metal (variable oxidation no.) + Nonmetal',
      howToRead: traditionalName
        ? `Say "${cation.displayName} ${cation.charge} ${anionIde}" (Stock) or "${traditionalName}" (traditional).`
        : `Say "${cation.displayName} ${cation.charge} ${anionIde}".`,
    };
  }

  // Rule 2 (default): Fixed-oxidation metal / hydrogen / NH4+ + Nonmetal
  const primaryName = `${cation.displayName} ${anionIde}`;
  return {
    valid: true,
    cation,
    anion,
    crissCross,
    formulaPlain,
    primaryName,
    ruleAppliedId: 2,
    ruleAppliedTitle: 'Rule 2: Metal (1 oxidation no.) + Nonmetal',
    howToRead: `Say "${primaryName}". Subscripts are not read.`,
  };
}
