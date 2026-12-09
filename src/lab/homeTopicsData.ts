export type SubtopicCategoryFilter = 'all' | 'inorganic' | 'organic-compare';

export type SubtopicArtKind =
  | 'binary-ionic'
  | 'covalent'
  | 'polyatomic'
  | 'acids-bases'
  | 'organic-alkanes'
  | 'functional-groups'
  | 'common-vs-systematic';

export interface GeneralTopicCard {
  id: 'nomenclature-overview' | 'iupac-standards' | 'why-standardized';
  kicker: string;
  title: string;
  summary: string;
  highlights: string[];
  accentBadge: string;
}

export interface ProponentMilestone {
  id: string;
  year: string;
  name: string;
  role: string;
  milestone: string;
  artifactFormula: string;
}

export interface SubtopicCardData {
  id: SubtopicArtKind;
  category: Exclude<SubtopicCategoryFilter, 'all'>;
  categoryLabel: string;
  title: string;
  briefDescription: string;
  keyPattern: string;
  examples: Array<{ formula: string; systematic: string; note?: string }>;
  linkedRuleIds: number[];
}

export interface PortalLoadingStep {
  minPct: number;
  message: string;
  detail: string;
}

export const GENERAL_TOPICS: GeneralTopicCard[] = [
  {
    id: 'nomenclature-overview',
    kicker: 'Foundation',
    title: 'WHAT CHEMICAL NOMENCLATURE IS ALL ABOUT',
    summary:
      'Chemical nomenclature is the structured grammar of chemistry: a universal set of rules that translates every chemical formula into a unique, unambiguous name—and every name back into its exact atomic composition.',
    highlights: [
      'Identifies bonding class: ionic lattice, molecular covalent, or acid',
      'Encodes oxidation states, ion charges, and polyatomic parentheses',
      'Bridges formula writing (criss-cross) with Stock, Traditional, and Organic names',
    ],
    accentBadge: 'Mg²⁺ + PO₄³⁻ → Mg₃(PO₄)₂',
  },
  {
    id: 'iupac-standards',
    kicker: 'Global Authority',
    title: 'IUPAC & ITS ROLE IN NAMING STANDARDS',
    summary:
      'Founded in 1919, the International Union of Pure and Applied Chemistry (IUPAC) is the global scientific body that publishes and maintains official naming standards—including the Red Book for inorganic chemistry and the Blue Book for organic compounds.',
    highlights: [
      'Eliminates regional and historical confusion across 60+ member nations',
      'Standardizes Stock Roman numerals for variable-charge metals',
      'Updates systematic naming rules whenever new elements or structures are discovered',
    ],
    accentBadge: 'IUPAC Red & Blue Books',
  },
  {
    id: 'why-standardized',
    kicker: 'Precision & Safety',
    title: 'WHY STANDARDIZED NAMING MATTERS',
    summary:
      'A single prefix, suffix, or oxidation numeral separates safe household compounds from corrosive reagents. Standardized naming ensures doctors, engineers, educators, and researchers always mean the exact same molecule.',
    highlights: [
      'Distinguishes FeS (iron (II) sulfide) from Fe₂S₃ (iron (III) sulfide)',
      'Separates CO (toxic monoxide) from CO₂ (exhaled dioxide)',
      'Prevents costly formula errors in pharmaceuticals, agriculture, and lab safety',
    ],
    accentBadge: '1 Name = 1 Exact Structure',
  },
];

export const NOMENCLATURE_PROPONENTS: ProponentMilestone[] = [
  {
    id: 'guyton-de-morveau',
    year: '1782',
    name: 'Louis-Bernard Guyton de Morveau',
    role: 'Pioneer of Composition-Based Names',
    milestone:
      'Proposed replacing arbitrary alchemical names ("oil of vitriol", "butter of antimony") with systematic root names reflecting a compound\'s actual chemical constituents.',
    artifactFormula: 'vitriol → sulfate',
  },
  {
    id: 'lavoisier',
    year: '1787',
    name: 'Antoine-Laurent de Lavoisier',
    role: 'Co-Author of Méthode de Nomenclature Chimique',
    milestone:
      'Partnered with Guyton de Morveau, Berthollet, and Fourcroy to introduce oxygen-centered naming and the dual cation-anion structure still echoed in modern salts and acids.',
    artifactFormula: 'Méthode (1787)',
  },
  {
    id: 'berzelius',
    year: '1813',
    name: 'Jöns Jacob Berzelius',
    role: 'Architect of Chemical Symbols',
    milestone:
      'Introduced the modern alphabetical element notation drawn from Latin names (H, O, Fe from ferrum, Cu from cuprum, Na from natrium) with compact stoichiometry.',
    artifactFormula: 'Fe · Cu · Pb · H₂O',
  },
  {
    id: 'geneva-congress',
    year: '1892',
    name: 'The 1892 Geneva Congress',
    role: 'First International Nomenclature Accord',
    milestone:
      'Thirty-four chemists from nine European nations standardized carbon-chain root counting (meth-, eth-, prop-, but-) and suffix rules for organic molecules.',
    artifactFormula: '34 Chemists · Geneva',
  },
  {
    id: 'iupac',
    year: '1919–Now',
    name: 'IUPAC Commission',
    role: 'Unified Global Standards Body',
    milestone:
      'Expanded the Geneva principles into a complete, living international standard unifying Stock Roman numerals, polyatomic oxyanions, and systematic organic trees.',
    artifactFormula: 'IUPAC Standard',
  },
];

export const SUBTOPIC_MODULES: SubtopicCardData[] = [
  {
    id: 'binary-ionic',
    category: 'inorganic',
    categoryLabel: 'Inorganic · Rules 1–3',
    title: 'Binary Ionic Compounds',
    briefDescription:
      'Compounds formed between a metallic cation and a nonmetallic anion ending in "-ide", using Stock Roman numerals first whenever a metal has variable charges.',
    keyPattern: 'Metal (+ Stock Roman numeral if variable) + Nonmetal-ide',
    examples: [
      { formula: 'NaCl', systematic: 'sodium chloride', note: 'Fixed +1 metal' },
      { formula: 'FeS', systematic: 'iron (II) sulfide', note: 'Traditional: ferrous sulfide' },
      { formula: 'Fe2O3', systematic: 'iron (III) oxide', note: 'Traditional: ferric oxide' },
    ],
    linkedRuleIds: [1, 2, 3],
  },
  {
    id: 'covalent',
    category: 'inorganic',
    categoryLabel: 'Inorganic · Rule 4',
    title: 'Covalent Compounds',
    briefDescription:
      'Molecular compounds of two nonmetals sharing electrons, using Greek numerical prefixes (mon-, di-, tri-, tetra-, pent-) to indicate exact atom counts.',
    keyPattern: 'Prefix + 1st Nonmetal + Prefix + 2nd Nonmetal-ide',
    examples: [
      { formula: 'CO', systematic: 'carbon monoxide', note: '1 oxygen atom' },
      { formula: 'CO2', systematic: 'carbon dioxide', note: '2 oxygen atoms' },
      { formula: 'N2O5', systematic: 'dinitrogen pentoxide', note: '2 N, 5 O atoms' },
    ],
    linkedRuleIds: [4],
  },
  {
    id: 'polyatomic',
    category: 'inorganic',
    categoryLabel: 'Inorganic · Rules 1, 6 & 7',
    title: 'Polyatomic Ions & Oxidation States',
    briefDescription:
      'Intact multi-atom ions (NO₃⁻, SO₄²⁻, PO₄³⁻) balanced with criss-cross parentheses and matched against variable metal oxidation numbers.',
    keyPattern: 'Metal (+ Roman numeral if variable) + Polyatomic Ion',
    examples: [
      { formula: 'Mg3(PO4)2', systematic: 'magnesium phosphate', note: 'Criss-cross + parentheses' },
      { formula: 'Pb(NO3)2', systematic: 'lead (II) nitrate', note: 'Traditional: plumbous nitrate' },
      { formula: 'Fe2(SO4)3', systematic: 'iron (III) sulfate', note: 'Traditional: ferric sulfate' },
    ],
    linkedRuleIds: [1, 6, 7],
  },
  {
    id: 'acids-bases',
    category: 'inorganic',
    categoryLabel: 'Inorganic · Rules 5 & 8',
    title: 'Acids & Bases',
    briefDescription:
      'Binary halogen acids use "hydro-...-ic acid", ternary oxyacids convert "-ite" to "-ous" and "-ate" to "-ic", and bases pair metals with hydroxide (OH⁻).',
    keyPattern: 'hydro-[root]-ic / [root]-ous or -ic acid / Metal hydroxide',
    examples: [
      { formula: 'HCl', systematic: 'hydrochloric acid', note: 'Binary acid (Rule 5)' },
      { formula: 'H2SO4', systematic: 'sulfuric acid', note: 'Ternary oxyacid (Rule 8)' },
      { formula: 'Ca(OH)2', systematic: 'calcium hydroxide', note: 'Hydroxide base' },
    ],
    linkedRuleIds: [5, 8],
  },
  {
    id: 'organic-alkanes',
    category: 'organic-compare',
    categoryLabel: 'Organic · Hydrocarbons',
    title: 'Organic Alkanes & Chains',
    briefDescription:
      'Single-bonded carbon frameworks named from the longest continuous carbon skeleton (meth-, eth-, prop-, but-, pent-) and numbered for lowest branch locants.',
    keyPattern: 'Locant + Alkyl Branch + Parent Chain + -ane',
    examples: [
      { formula: 'CH4', systematic: 'methane', note: '1-carbon parent chain' },
      { formula: 'C3H8', systematic: 'propane', note: '3-carbon parent chain' },
      { formula: 'C4H10', systematic: 'butane', note: '4-carbon parent chain' },
    ],
    linkedRuleIds: [],
  },
  {
    id: 'functional-groups',
    category: 'organic-compare',
    categoryLabel: 'Organic · Reactivity',
    title: 'Functional Groups',
    briefDescription:
      'Specific atom clusters such as hydroxyl (-OH), carbonyl (C=O), carboxyl (-COOH), and amine (-NH₂) that govern chemical properties and IUPAC suffixes.',
    keyPattern: 'Parent Stem + Priority Suffix (-ol, -al, -one, -oic acid)',
    examples: [
      { formula: 'CH3OH', systematic: 'methanol', note: '-OH alcohol (-ol)' },
      { formula: 'CH3COOH', systematic: 'ethanoic acid', note: '-COOH acid (-oic acid)' },
      { formula: 'CH3CHO', systematic: 'ethanal', note: '-CHO aldehyde (-al)' },
    ],
    linkedRuleIds: [],
  },
  {
    id: 'common-vs-systematic',
    category: 'organic-compare',
    categoryLabel: 'Translation Guide',
    title: 'Common vs. Systematic Names',
    briefDescription:
      'Contrast everyday trivial names and Latin "-ous/-ic" names against systematic IUPAC equivalents so you can translate between textbooks and lab bottles.',
    keyPattern: 'Everyday / Traditional Name  ⇄  IUPAC Systematic Name',
    examples: [
      { formula: 'H2O', systematic: 'oxidane (IUPAC) / water', note: 'Neutral exception' },
      { formula: 'NH3', systematic: 'azane (IUPAC) / ammonia', note: 'Common industrial base' },
      { formula: 'FeS', systematic: 'iron (II) sulfide / ferrous sulfide', note: 'Stock vs. Traditional' },
    ],
    linkedRuleIds: [3, 7],
  },
];

export const LAB_PORTAL_STEPS: PortalLoadingStep[] = [
  {
    minPct: 0,
    message: 'Opening laboratory portal…',
    detail: 'Connecting to 3D classroom coordinate frame',
  },
  {
    minPct: 22,
    message: 'Loading periodic table…',
    detail: 'Mounting 118 elements, charges & polyatomic reference bank',
  },
  {
    minPct: 48,
    message: 'Preparing criss-cross workbench…',
    detail: 'Activating Rule 1 formula writer and Rules 2–8 benches',
  },
  {
    minPct: 74,
    message: 'Calibrating whiteboard & Dr. Nomen…',
    detail: 'Syncing assessment table and Google Sheet progress hooks',
  },
  {
    minPct: 92,
    message: 'Entering Virtual Laboratory…',
    detail: 'Level ready — launching first-person view',
  },
];

export function getPortalStepForProgress(progressPct: number): PortalLoadingStep {
  const clamped = Math.max(0, Math.min(100, progressPct));
  let matched = LAB_PORTAL_STEPS[0];
  for (const step of LAB_PORTAL_STEPS) {
    if (clamped >= step.minPct) {
      matched = step;
    }
  }
  return matched;
}
