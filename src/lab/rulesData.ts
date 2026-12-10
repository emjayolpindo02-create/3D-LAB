export interface RuleTableData {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface RuleExample {
  formula: string;
  name: string;
  altName?: string;
}

export interface CrissCrossExample {
  cation: string;
  anion: string;
  rawFormula?: string;
  finalFormula: string;
  name: string;
  reducedNote?: string;
}

export interface RuleAssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface MethodComparisonRow {
  formula: string;
  stockName: string;
  traditionalName: string;
  methodClue: string;
}

export interface NomenclatureRule {
  id: number;
  caseGroup:
    | 'FORMULA WRITING'
    | 'CASE A: BINARY COMPOUNDS'
    | 'CASE B: COMPLEX COMPOUNDS';
  caseSubtitle: string;
  title: string;
  shortLabel: string;
  learningObjectives: string[];
  introduction: string;
  howToName: string;
  dualMethodHowToName?: {
    stock: string;
    traditional: string;
  };
  howToRead: string;
  note?: string;
  tables: RuleTableData[];
  methodComparison?: {
    caption: string;
    rows: MethodComparisonRow[];
  };
  examples: RuleExample[];
  crissCrossSteps?: string[];
  crissCrossExamples?: CrissCrossExample[];
  assessment: RuleAssessmentQuestion[];
}

export const NOMENCLATURE_RULES: NomenclatureRule[] = [
  {
    id: 1,
    caseGroup: 'FORMULA WRITING',
    caseSubtitle: 'Chemical Formula Writing Foundation',
    title: 'Criss-Cross Method (Writing Formulas)',
    shortLabel: '1. Criss-Cross Method',
    learningObjectives: [
      'Write neutral chemical formulas from cation and anion oxidation numbers using the criss-cross method.',
      'Enclose polyatomic ions in parentheses whenever an outer subscript is greater than 1.',
      'Reduce outer compound subscripts to the lowest whole-number ratio without altering inner polyatomic subscripts.',
    ],
    introduction:
      'Every chemical name corresponds to a precise formula where total positive and negative charges balance to zero. Mastering the criss-cross method first gives you a reliable blueprint for constructing neutral compounds before naming them. You will apply these formula-writing steps across Rules 2 to 8.',
    howToName:
      'After writing the formula with the 3 criss-cross steps, name the resulting compound using Rules 2 to 8.',
    howToRead:
      'Read the compound according to its classification (Rules 2 to 8): say the cation name followed by the anion or polyatomic ion name.',
    crissCrossSteps: [
      'Write the symbol/formula of the cation (+) followed by the anion (−).',
      'Balance the charges by exchanging oxidation numbers: the cation\'s oxidation number becomes the anion\'s subscript, and vice versa. A subscript of 1 is not written. If a polyatomic ion gets a subscript greater than 1, enclose it in parentheses and write the subscript outside.',
      'Reduce all subscripts to the lowest ratio. NEVER change the original subscripts inside a polyatomic ion. You may reduce the oxidation numbers first, before bringing them down as subscripts.',
    ],
    tables: [],
    examples: [],
    crissCrossExamples: [
      { cation: 'Na+', anion: 'F-', finalFormula: 'NaF', name: 'sodium fluoride' },
      { cation: 'Fe^3+', anion: 'O^2-', finalFormula: 'Fe2O3', name: 'iron (III) oxide' },
      { cation: 'K+', anion: 'NO3-', finalFormula: 'KNO3', name: 'potassium nitrate' },
      { cation: 'Mg^2+', anion: 'PO4^3-', finalFormula: 'Mg3(PO4)2', name: 'magnesium phosphate' },
      {
        cation: 'S^6+',
        anion: 'O^2-',
        rawFormula: 'S2O6',
        finalFormula: 'SO3',
        name: 'sulfur trioxide',
        reducedNote: 'reduced to lowest ratio',
      },
      {
        cation: 'Ca^2+',
        anion: 'SiO4^4-',
        rawFormula: 'Ca4(SiO4)2',
        finalFormula: 'Ca2SiO4',
        name: 'calcium silicate',
        reducedNote: 'reduced to lowest ratio',
      },
    ],
    assessment: [
      {
        id: 'r1-q1',
        prompt: 'Using the criss-cross method, write the formula formed from Al^3+ and O^2-.',
        options: ['Al2O3', 'Al3O2', 'AlO', 'AlO3'],
      },
      {
        id: 'r1-q2',
        prompt: 'Write the formula formed when Ba^2+ combines with NO3-.',
        options: ['Ba(NO3)2', 'Ba2NO3', 'BaNO3', 'BaNO32'],
      },
      {
        id: 'r1-q3',
        prompt: 'Using the criss-cross method, write the formula formed from Ca^2+ and N^3-.',
        options: ['Ca2N3', 'Ca3N2', 'CaN', 'CaN2'],
      },
      {
        id: 'r1-q4',
        prompt: 'Write the final reduced formula when combining Zn^2+ and SO4^2-.',
        options: ['Zn(SO4)2', 'Zn2(SO4)2', 'Zn2SO4', 'ZnSO4'],
      },
      {
        id: 'r1-q5',
        prompt: 'Which formula correctly combines Al^3+ and CO3^2-?',
        options: ['Al(CO3)3', 'Al2(CO3)3', 'Al2CO33', 'Al3(CO3)2'],
      },
      {
        id: 'r1-q6',
        prompt: 'Write the final reduced formula formed from Pb^4+ and O^2-.',
        options: ['Pb2O', 'Pb2O4', 'Pb4O2', 'PbO2'],
      },
      {
        id: 'r1-q7',
        prompt: 'Write the formula formed when Li+ combines with S^2-.',
        options: ['Li2S', 'Li2S2', 'LiS', 'LiS2'],
      },
      {
        id: 'r1-q8',
        prompt: 'Which formula correctly combines NH4+ and PO4^3-?',
        options: ['(NH4)2PO4', '(NH4)3PO4', 'NH4(PO4)3', 'NH43PO4'],
      },
      {
        id: 'r1-q9',
        prompt: 'Using the criss-cross method, write the formula formed from Cu^2+ and OH-.',
        options: ['Cu(OH)2', 'Cu2OH', 'CuOH', 'CuOH2'],
      },
      {
        id: 'r1-q10',
        prompt: 'Which formula correctly combines Fe^3+ and SO4^2-?',
        options: ['Fe(SO4)3', 'Fe2(SO4)3', 'Fe2SO43', 'Fe3(SO4)2'],
      },
      {
        id: 'r1-q11',
        prompt: 'Write the simplified formula formed from Sn^4+ and S^2-.',
        options: ['Sn2S4', 'Sn4S2', 'SnS2', 'SnS4'],
      },
      {
        id: 'r1-q12',
        prompt: 'Which formula correctly combines Mg^2+ and ClO3-?',
        options: ['Mg(ClO3)2', 'Mg2ClO3', 'MgClO3', 'MgClO32'],
      },
      {
        id: 'r1-q13',
        prompt: 'Using the criss-cross method, write the formula formed from Ga^3+ and S^2-.',
        options: ['Ga2S3', 'Ga3S2', 'GaS', 'GaS3'],
      },
      {
        id: 'r1-q14',
        prompt: 'Write the formula formed when K+ combines with Cr2O7^2-.',
        options: ['K(Cr2O7)2', 'K2(Cr2O7)2', 'K2Cr2O7', 'KCr2O7'],
      },
    ],
  },
  {
    id: 2,
    caseGroup: 'CASE A: BINARY COMPOUNDS',
    caseSubtitle: 'Two kinds of elements only',
    title: 'Metal (1 oxidation no.) + Nonmetal',
    shortLabel: '2. Metal (1 ox. no.) + Nonmetal',
    learningObjectives: [
      'Identify metals with a single fixed oxidation number paired with a nonmetal anion.',
      'Convert nonmetal element names into their "-ide" counterpart ion names.',
      'Name and read fixed-metal binary compounds aloud without adding Roman numerals or Greek prefixes.',
    ],
    introduction:
      'Fixed-charge metals such as sodium, magnesium, calcium, zinc, and aluminum form only one possible ion, so their charge never needs extra labels in a name. Learning this rule lets you quickly name everyday binary salts like sodium chloride and zinc sulfide. It also builds the "-ide" anion ending used across binary nomenclature.',
    howToName:
      'Write the name of the metal, followed by the name of the nonmetal ending in "-ide."',
    howToRead:
      'Say the metal\'s name, then the nonmetal\'s "-ide" name. Subscripts are not read.',
    tables: [
      {
        caption: 'Nonmetal to Counterpart "-ide" Ion Table',
        headers: ['Name of Nonmetal', 'Name of Counterpart Ion'],
        rows: [
          ['bromine', 'bromide'],
          ['carbon', 'carbide'],
          ['chlorine', 'chloride'],
          ['fluorine', 'fluoride'],
          ['hydrogen', 'hydride'],
          ['iodine', 'iodide'],
          ['nitrogen', 'nitride'],
          ['oxygen', 'oxide'],
          ['phosphorus', 'phosphide'],
          ['sulfur', 'sulfide'],
        ],
      },
    ],
    examples: [
      { formula: 'ZnS', name: 'zinc sulfide' },
      { formula: 'Li2O', name: 'lithium oxide' },
    ],
    assessment: [
      {
        id: 'r2-q1',
        prompt: 'How do you name NaBr?',
        options: [
          'sodium bromate',
          'sodium bromide',
          'sodium (I) bromide',
          'sodium monobromide',
        ],
      },
      {
        id: 'r2-q2',
        prompt: 'How is NaH named?',
        options: [
          'sodium hydride',
          'sodium hydrogen',
          'sodium hydroxide',
          'monosodium hydride',
        ],
      },
      {
        id: 'r2-q3',
        prompt: 'How do you name Al2S3?',
        options: [
          'aluminum sulfate',
          'aluminum sulfide',
          'dialuminum trisulfide',
          'aluminum (III) sulfide',
        ],
      },
      {
        id: 'r2-q4',
        prompt: 'What is the name of CaF2?',
        options: [
          'calcium fluoride',
          'calcium fluorine',
          'calcium difluoride',
          'calcium (II) fluoride',
        ],
      },
      {
        id: 'r2-q5',
        prompt: 'How do you name K3N?',
        options: [
          'potassium nitrate',
          'potassium nitride',
          'potassium nitrite',
          'tripotassium nitride',
        ],
      },
      {
        id: 'r2-q6',
        prompt: 'How do you name Mg3P2?',
        options: [
          'magnesium phosphate',
          'magnesium phosphide',
          'magnesium (II) phosphide',
          'trimagnesium diphosphide',
        ],
      },
      {
        id: 'r2-q7',
        prompt: 'What is the name of BaO?',
        options: [
          'barium oxide',
          'barium oxygen',
          'barium peroxide',
          'barium (II) oxide',
        ],
      },
      {
        id: 'r2-q8',
        prompt: 'How do you name AlN?',
        options: [
          'aluminum nitrate',
          'aluminum nitride',
          'aluminum nitrite',
          'aluminum (III) nitride',
        ],
      },
      {
        id: 'r2-q9',
        prompt: 'What is the name of CaBr2?',
        options: [
          'calcium bromide',
          'calcium bromine',
          'calcium dibromide',
          'calcium (II) bromide',
        ],
      },
      {
        id: 'r2-q10',
        prompt: 'How do you name Na3P?',
        options: [
          'sodium phosphate',
          'sodium phosphide',
          'sodium phosphite',
          'trisodium phosphide',
        ],
      },
      {
        id: 'r2-q11',
        prompt: 'How do you name K2S?',
        options: [
          'potassium sulfate',
          'potassium sulfide',
          'potassium sulfite',
          'dipotassium sulfide',
        ],
      },
      {
        id: 'r2-q12',
        prompt: 'What is the name of BeCl2?',
        options: [
          'beryllium chlorate',
          'beryllium chloride',
          'beryllium dichloride',
          'beryllium (II) chloride',
        ],
      },
      {
        id: 'r2-q13',
        prompt: 'How do you name LiI?',
        options: [
          'lithium iodate',
          'lithium iodide',
          'lithium iodine',
          'lithium (I) iodide',
        ],
      },
      {
        id: 'r2-q14',
        prompt: 'How do you read Al4C3 aloud?',
        options: [
          'aluminum carbide',
          'aluminum carbonate',
          'aluminum (III) carbide',
          'tetraaluminum tricarbide',
        ],
      },
    ],
  },
  {
    id: 3,
    caseGroup: 'CASE A: BINARY COMPOUNDS',
    caseSubtitle: 'Two kinds of elements only',
    title: 'Metal (variable oxidation no.) + Nonmetal',
    shortLabel: '3. Metal (variable ox.) + Nonmetal',
    learningObjectives: [
      'Determine a variable-charge metal\'s oxidation number from the anion charge and formula subscripts.',
      'Name binary compounds of a variable metal and a nonmetal using the IUPAC/Stock method first and the Traditional method second.',
      'Distinguish Stock names (Roman numerals in parentheses) from Traditional Latin-stem names (-ous / -ic) across common variable metals.',
    ],
    introduction:
      'Many transition and post-transition metals can form two or more stable ions with different charges, making names like "iron sulfide" ambiguous on their own. Using the modern IUPAC/Stock name first and pairing it with the Traditional name prevents mix-ups between distinct compounds such as FeS and Fe₂S₃. Mastering both systems lets you read both modern IUPAC labels and classic chemistry texts.',
    howToName:
      '1. IUPAC / Stock Method (First): Write the English name of the metal, followed by its oxidation number in Roman numerals in parentheses, then the nonmetal ending in "-ide." 2. Traditional / Common Method: Write the Latin stem of the metal ending in "-ous" (lower oxidation number) or "-ic" (higher oxidation number), then the nonmetal ending in "-ide."',
    dualMethodHowToName: {
      stock:
        'Write the English name of the metal, followed by its oxidation number in Roman numerals in parentheses, then the nonmetal ending in "-ide."',
      traditional:
        'Write the Latin stem of the metal (when available) ending in "-ous" for the lower oxidation number or "-ic" for the higher oxidation number, then the nonmetal ending in "-ide."',
    },
    howToRead:
      'Stock (first): say "iron (II) sulfide" as "iron two sulfide." Traditional: say "ferrous sulfide."',
    tables: [
      {
        caption: 'Variable Metal Dual Nomenclature Guide',
        headers: ['Symbol', 'Oxidation Numbers', 'Stock Name (IUPAC)', 'Traditional (Latin) Name'],
        rows: [
          ['Cu', '+1, +2', 'copper (I) / copper (II)', 'cuprous (+1) / cupric (+2) [cuprum]'],
          ['Fe', '+2, +3', 'iron (II) / iron (III)', 'ferrous (+2) / ferric (+3) [ferrum]'],
          ['Co', '+2, +3', 'cobalt (II) / cobalt (III)', 'cobaltous (+2) / cobaltic (+3)'],
          ['Mn', '+2, +3', 'manganese (II) / manganese (III)', 'manganous (+2) / manganic (+3)'],
          ['Hg', '+1, +2', 'mercury (I) / mercury (II)', 'mercurous (+1) / mercuric (+2)'],
          ['Sn', '+2, +4', 'tin (II) / tin (IV)', 'stannous (+2) / stannic (+4) [stannum]'],
          ['Pb', '+2, +4', 'lead (II) / lead (IV)', 'plumbous (+2) / plumbic (+4) [plumbum]'],
          ['As', '+3, +5', 'arsenic (III) / arsenic (V)', 'arsenous (+3) / arsenic (+5)'],
          ['Sb', '+3, +5', 'antimony (III) / antimony (V)', 'antimonous (+3) / antimonic (+5)'],
        ],
      },
    ],
    methodComparison: {
      caption: 'Method Comparison: IUPAC / Stock vs. Traditional / Common',
      rows: [
        {
          formula: 'FeS',
          stockName: 'iron (II) sulfide',
          traditionalName: 'ferrous sulfide',
          methodClue: 'Fe is +2 (lower state): Roman (II) vs. -ous',
        },
        {
          formula: 'Fe2S3',
          stockName: 'iron (III) sulfide',
          traditionalName: 'ferric sulfide',
          methodClue: 'Fe is +3 (higher state): Roman (III) vs. -ic',
        },
        {
          formula: 'Hg2O',
          stockName: 'mercury (I) oxide',
          traditionalName: 'mercurous oxide',
          methodClue: 'Hg is +1 (lower state): Roman (I) vs. -ous',
        },
        {
          formula: 'HgO',
          stockName: 'mercury (II) oxide',
          traditionalName: 'mercuric oxide',
          methodClue: 'Hg is +2 (higher state): Roman (II) vs. -ic',
        },
      ],
    },
    examples: [
      { formula: 'FeS', name: 'iron (II) sulfide', altName: 'ferrous sulfide' },
      { formula: 'Fe2S3', name: 'iron (III) sulfide', altName: 'ferric sulfide' },
      { formula: 'Hg2O', name: 'mercury (I) oxide', altName: 'mercurous oxide' },
      { formula: 'HgO', name: 'mercury (II) oxide', altName: 'mercuric oxide' },
    ],
    assessment: [
      {
        id: 'r3-q1',
        prompt: 'What is the IUPAC/Stock name of Cu2S?',
        options: [
          'cuprous sulfide',
          'dicopper sulfide',
          'copper (I) sulfide',
          'copper (II) sulfide',
        ],
      },
      {
        id: 'r3-q2',
        prompt: 'Which traditional name matches PbO2 (where Pb is +4)?',
        options: [
          'lead dioxide',
          'plumbic oxide',
          'plumbous oxide',
          'lead (II) oxide',
        ],
      },
      {
        id: 'r3-q3',
        prompt: 'What is the traditional name of CuCl (where Cu is +1)?',
        options: [
          'copper chloride',
          'cupric chloride',
          'cuprous chloride',
          'copper (II) chloride',
        ],
      },
      {
        id: 'r3-q4',
        prompt: 'What is the IUPAC/Stock name of SnO2 (where O is -2)?',
        options: [
          'tin dioxide',
          'stannous oxide',
          'tin (II) oxide',
          'tin (IV) oxide',
        ],
      },
      {
        id: 'r3-q5',
        prompt: 'How do you read FeCl2 aloud using the Stock method?',
        options: [
          '"iron chloride"',
          '"ferrous chloride"',
          '"iron two chloride"',
          '"iron (II) dichloride"',
        ],
      },
      {
        id: 'r3-q6',
        prompt: 'What is the traditional name of FeCl3 (where Fe is +3)?',
        options: [
          'ferric chloride',
          'ferrous chloride',
          'iron trichloride',
          'iron (II) chloride',
        ],
      },
      {
        id: 'r3-q7',
        prompt: 'What is the IUPAC/Stock name of Hg2Br2 (where Hg is +1)?',
        options: [
          'mercuric bromide',
          'dimercury bromide',
          'mercury (I) bromide',
          'mercury (II) bromide',
        ],
      },
      {
        id: 'r3-q8',
        prompt: 'What is the traditional name of PbS (where Pb is +2, the lower state)?',
        options: [
          'ferrous sulfide',
          'plumbic sulfide',
          'plumbous sulfide',
          'stannous sulfide',
        ],
      },
      {
        id: 'r3-q9',
        prompt: 'How do you name CuI2 using the IUPAC/Stock method?',
        options: [
          'cupric iodide',
          'copper diiodide',
          'copper (I) iodide',
          'copper (II) iodide',
        ],
      },
      {
        id: 'r3-q10',
        prompt: 'What is the traditional name of SnBr2 (where Sn is +2)?',
        options: [
          'stannic bromide',
          'plumbous bromide',
          'stannous bromide',
          'tin (IV) bromide',
        ],
      },
      {
        id: 'r3-q11',
        prompt: 'How do you name CoF3 using the IUPAC/Stock method?',
        options: [
          'cobalt fluoride',
          'cobalt trifluoride',
          'cobalt (II) fluoride',
          'cobalt (III) fluoride',
        ],
      },
      {
        id: 'r3-q12',
        prompt: 'What is the IUPAC/Stock name of MnS (where S is -2)?',
        options: [
          'manganic sulfide',
          'manganese sulfide',
          'manganese (I) sulfide',
          'manganese (II) sulfide',
        ],
      },
      {
        id: 'r3-q13',
        prompt: 'What is the traditional name of CuBr2 (where Cu is +2)?',
        options: [
          'cupric bromide',
          'cuprous bromide',
          'copper dibromide',
          'copper (I) bromide',
        ],
      },
      {
        id: 'r3-q14',
        prompt: 'What is the IUPAC/Stock name of HgBr2 (where Br is -1)?',
        options: [
          'mercuric bromide',
          'mercurous bromide',
          'mercury (I) bromide',
          'mercury (II) bromide',
        ],
      },
    ],
  },
  {
    id: 4,
    caseGroup: 'CASE A: BINARY COMPOUNDS',
    caseSubtitle: 'Two kinds of elements only',
    title: 'Nonmetal + Nonmetal',
    shortLabel: '4. Nonmetal + Nonmetal',
    learningObjectives: [
      'Distinguish covalent nonmetal-nonmetal compounds from ionic metal-nonmetal salts.',
      'Apply Greek numerical prefixes (mon-, di-, tri-, tetra-, pent-, etc.) to match exact atom subscripts.',
      'Name and read molecular formulas aloud while ending the more negative nonmetal in "-ide."',
    ],
    introduction:
      'Unlike metals and nonmetals that combine in fixed charge ratios, two nonmetals share electrons and can bond in multiple proportions, such as CO and CO₂. Telling harmless exhaled carbon dioxide apart from toxic carbon monoxide depends directly on reading subscripts as Greek prefixes. This rule gives you exact atom counts directly from the compound name.',
    howToName:
      'Write the name of the more positive nonmetal (with a prefix for the number of atoms in the subscript), followed by the name of the more negative nonmetal (with a prefix for its subscript) ending in "-ide."',
    howToRead:
      'Convert each subscript into its Greek prefix and say it before the element.',
    tables: [
      {
        caption: 'Prefixes for Reading Subscripts',
        headers: ['Prefix', 'Atoms', 'Prefix', 'Atoms'],
        rows: [
          ['mon-', '1', 'hex-', '6'],
          ['di-', '2', 'hept-', '7'],
          ['tri-', '3', 'oct-', '8'],
          ['tetra-', '4', 'non-', '9'],
          ['pent-', '5', 'dec-', '10'],
        ],
      },
    ],
    examples: [
      { formula: 'CO', name: 'carbon monoxide' },
      { formula: 'CO2', name: 'carbon dioxide' },
      { formula: 'N2O5', name: 'dinitrogen pentoxide' },
    ],
    assessment: [
      {
        id: 'r4-q1',
        prompt: 'How do you name PBr5?',
        options: [
          'monophosphorus bromide',
          'phosphorus (V) bromide',
          'pentaphosphorus bromide',
          'phosphorus pentabromide',
        ],
      },
      {
        id: 'r4-q2',
        prompt: 'What is the name of SF6?',
        options: [
          'sulfur fluoride',
          'monosulfur fluoride',
          'sulfur hexafluoride',
          'sulfur heptafluoride',
        ],
      },
      {
        id: 'r4-q3',
        prompt: 'How do you name CCl4?',
        options: [
          'carbon chloride',
          'carbon (IV) chloride',
          'carbon tetrachloride',
          'monocarbon tetrachloride',
        ],
      },
      {
        id: 'r4-q4',
        prompt: 'What is the chemical formula for dinitrogen monoxide?',
        options: ['N2O', 'N2O2', 'NO', 'NO2'],
      },
      {
        id: 'r4-q5',
        prompt: 'How do you name SO3?',
        options: [
          'sulfite',
          'sulfur trioxide',
          'monosulfur oxide',
          'sulfur (VI) oxide',
        ],
      },
      {
        id: 'r4-q6',
        prompt: 'What is the name of P4O10?',
        options: [
          'phosphorus decoxide',
          'tetraphosphorus oxide',
          'pentaphosphorus octoxide',
          'tetraphosphorus decoxide',
        ],
      },
      {
        id: 'r4-q7',
        prompt: 'How do you name NO2?',
        options: [
          'nitrite',
          'nitrogen oxide',
          'nitrogen dioxide',
          'nitrogen (IV) oxide',
        ],
      },
      {
        id: 'r4-q8',
        prompt: 'What is the chemical formula for carbon disulfide?',
        options: ['C2S', 'CS', 'CS2', 'CS3'],
      },
      {
        id: 'r4-q9',
        prompt: 'How do you name SiF4?',
        options: [
          'silicon fluoride',
          'silicon (IV) fluoride',
          'silicon tetrafluoride',
          'monosilicon tetrafluoride',
        ],
      },
      {
        id: 'r4-q10',
        prompt: 'What is the name of PCl3?',
        options: [
          'phosphorus chloride',
          'phosphorus trichloride',
          'phosphorus (III) chloride',
          'triphosphorus monochloride',
        ],
      },
      {
        id: 'r4-q11',
        prompt: 'How do you name Cl2O7?',
        options: [
          'dichlorine oxide',
          'chlorine heptoxide',
          'dichlorine heptoxide',
          'dichlorine pentoxide',
        ],
      },
      {
        id: 'r4-q12',
        prompt: 'What is the chemical formula for boron trifluoride?',
        options: ['B2F3', 'B3F', 'BF', 'BF3'],
      },
      {
        id: 'r4-q13',
        prompt: 'How do you name N2O4?',
        options: [
          'dinitrogen oxide',
          'dinitrogen pentoxide',
          'dinitrogen tetroxide',
          'tetranitrogen dioxide',
        ],
      },
      {
        id: 'r4-q14',
        prompt: 'What is the name of SO2?',
        options: [
          'sulfur oxide',
          'sulfur dioxide',
          'sulfur trioxide',
          'disulfur monoxide',
        ],
      },
    ],
  },
  {
    id: 5,
    caseGroup: 'CASE A: BINARY COMPOUNDS',
    caseSubtitle: 'Two kinds of elements only',
    title: 'Binary Acids (Hydrogen + Halogen)',
    shortLabel: '5. Binary Acids',
    learningObjectives: [
      'Identify binary acids made of hydrogen paired with a halogen nonmetal (F, Cl, Br, I).',
      'Apply the "hydro-" prefix and "-ic acid" suffix pattern to name binary acids.',
      'Write the correct formula of a binary acid given its systematic name.',
    ],
    introduction:
      'When hydrogen combines with a halogen and dissolves in water, it acts as a binary acid with distinct laboratory behavior and hazards. The "hydro-...-ic acid" naming pattern signals immediately that the acid contains only two elements and no oxygen. Recognizing this pattern keeps binary acids clearly separated from oxygen-containing ternary acids in Rule 8.',
    howToName:
      'Write the prefix "hydro-" followed by the name of the negative ion/nonmetal ending in "-ic," then the word "acid."',
    howToRead: '"hydro" + stem + "ic acid."',
    tables: [
      {
        caption: 'Halogen Nonmetal Acid Stems',
        headers: ['Name of Nonmetal', 'Acid Root Name'],
        rows: [
          ['bromine', 'bromic'],
          ['chlorine', 'chloric'],
          ['fluorine', 'fluoric'],
          ['iodine', 'iodic'],
        ],
      },
    ],
    examples: [
      { formula: 'HF', name: 'hydrofluoric acid' },
      { formula: 'HBr', name: 'hydrobromic acid' },
    ],
    assessment: [
      {
        id: 'r5-q1',
        prompt: 'How is H2S named as an aqueous binary acid?',
        options: [
          'sulfuric acid',
          'sulfurous acid',
          'hydrogen sulfide',
          'hydrosulfuric acid',
        ],
      },
      {
        id: 'r5-q2',
        prompt: 'What is the chemical formula for hydroiodic acid?',
        options: ['H2I', 'HI', 'HIO', 'HIO3'],
      },
      {
        id: 'r5-q3',
        prompt: 'How is HI named as an aqueous binary acid?',
        options: [
          'iodic acid',
          'hydrogen iodate',
          'hydroiodic acid',
          'hydroiodous acid',
        ],
      },
      {
        id: 'r5-q4',
        prompt: 'What is the chemical formula for hydrosulfuric acid?',
        options: ['H2S', 'H2SO3', 'H2SO4', 'HS'],
      },
      {
        id: 'r5-q5',
        prompt: 'Which prefix always starts the name of a binary acid?',
        options: ['hydro-', 'hypo-', 'mono-', 'per-'],
      },
      {
        id: 'r5-q6',
        prompt: 'Which ending completes the halogen stem of a binary acid?',
        options: ['-ic acid', '-ate acid', '-ide acid', '-ous acid'],
      },
      {
        id: 'r5-q7',
        prompt: 'Which two kinds of elements make up a Rule 5 binary acid?',
        options: [
          'A metal and oxygen',
          'Hydrogen and a halogen',
          'Hydrogen and a polyatomic ion',
          'Two nonmetals other than hydrogen',
        ],
      },
      {
        id: 'r5-q8',
        prompt: 'Which acid formula represents a binary acid rather than an oxyacid?',
        options: ['H2S', 'HClO3', 'HIO3', 'HNO3'],
      },
      {
        id: 'r5-q9',
        prompt: 'How is HI read aloud as a binary acid?',
        options: [
          '"iodic acid"',
          '"hydrogen iodide"',
          '"hydroiodic acid"',
          '"hydroiodous acid"',
        ],
      },
      {
        id: 'r5-q10',
        prompt: 'Why does hydroiodic acid contain the "hydro-" prefix?',
        options: [
          'It is a binary acid with no oxygen',
          'Hydrogen has a -1 charge in the acid',
          'It contains three different elements',
          'Iodine forms a three-element oxyanion',
        ],
      },
      {
        id: 'r5-q11',
        prompt: 'Which halogen-acid root corresponds to chlorine in binary acid naming?',
        options: ['chlorate', 'chloric', 'chloride', 'chlorite'],
      },
      {
        id: 'r5-q12',
        prompt: 'Which halogen-acid root corresponds to iodine in binary acid naming?',
        options: ['iodate', 'iodic', 'iodide', 'iodite'],
      },
      {
        id: 'r5-q13',
        prompt: 'Which pair correctly distinguishes a binary acid from its oxyacid relative?',
        options: [
          'H2S (hydrosulfuric) vs. H2SO3 (sulfurous)',
          'HI (iodic acid) vs. HIO3 (hydroiodic acid)',
          'H2S (sulfuric acid) vs. H2SO4 (hydrosulfuric)',
          'H2SO3 (hydrosulfuric) vs. H2S (sulfurous acid)',
        ],
      },
      {
        id: 'r5-q14',
        prompt: 'Which pair correctly matches a binary acid formula with its name?',
        options: [
          'HI = iodic acid',
          'H2S = sulfuric acid',
          'HI = hydroiodic acid',
          'H2S = hydrogen sulfate',
        ],
      },
    ],
  },
  {
    id: 6,
    caseGroup: 'CASE B: COMPLEX COMPOUNDS',
    caseSubtitle: 'Contains a polyatomic ion',
    title: 'Metal (1 oxidation no.) + Polyatomic Ion',
    shortLabel: '6. Metal (1 ox.) + Polyatomic Ion',
    learningObjectives: [
      'Recognize polyatomic ions acting as intact multi-atom charged groups inside complex formulas.',
      'Name fixed-metal polyatomic salts using the metal name followed directly by the polyatomic ion name.',
      'Read formulas with parentheses and outer subscripts aloud without saying prefixes or parentheses.',
    ],
    introduction:
      'Many real-world salts, minerals, and fertilizers contain tightly bonded polyatomic ions such as nitrate, sulfate, carbonate, and phosphate rather than single-atom anions. Keeping each polyatomic ion name intact ensures you distinguish sodium nitrate (NaNO₃) from sodium nitrite (NaNO₂) or sodium nitride (Na₃N). This rule bridges simple binary compounds with complex multi-element chemistry.',
    howToName: 'Write the name of the metal followed by the name of the polyatomic ion.',
    howToRead:
      'Say the metal name, then the polyatomic ion\'s name; the parentheses and subscripts are not read.',
    tables: [
      {
        caption: 'Naming Pattern',
        headers: ['Component', 'Rule'],
        rows: [
          ['Cation (Metal)', 'Write the English name of the metal (no Roman numeral needed)'],
          ['Anion (Polyatomic Ion)', 'Follow with the exact name of the polyatomic ion (e.g. nitrate, phosphate)'],
        ],
      },
    ],
    examples: [
      { formula: 'NaNO3', name: 'sodium nitrate' },
      { formula: 'Ca3(PO4)2', name: 'calcium phosphate' },
    ],
    assessment: [
      {
        id: 'r6-q1',
        prompt: 'How do you name K2SO4?',
        options: [
          'potassium sulfate',
          'potassium sulfide',
          'potassium sulfite',
          'dipotassium sulfate',
        ],
      },
      {
        id: 'r6-q2',
        prompt: 'Which formula represents aluminum hydroxide?',
        options: ['Al(OH)3', 'Al3OH', 'AlO3H3', 'AlOH'],
      },
      {
        id: 'r6-q3',
        prompt: 'How do you name MgCO3?',
        options: [
          'magnesium carbide',
          'magnesium carbonate',
          'magnesium carbonite',
          'magnesium (II) carbonate',
        ],
      },
      {
        id: 'r6-q4',
        prompt: 'What is the name of Zn(NO2)2?',
        options: [
          'zinc nitrate',
          'zinc nitride',
          'zinc nitrite',
          'zinc (II) nitrite',
        ],
      },
      {
        id: 'r6-q5',
        prompt: 'How do you name Li2SO3?',
        options: [
          'lithium sulfate',
          'lithium sulfide',
          'lithium sulfite',
          'dilithium sulfite',
        ],
      },
      {
        id: 'r6-q6',
        prompt: 'Which formula represents calcium oxalate?',
        options: ['Ca(C2O4)2', 'Ca2C2O4', 'CaC2O4', 'CaCO3'],
      },
      {
        id: 'r6-q7',
        prompt: 'How do you read Al2(SO4)3 aloud?',
        options: [
          'aluminum sulfate',
          'aluminum sulfite',
          'dialuminum trisulfate',
          'aluminum (III) sulfate',
        ],
      },
      {
        id: 'r6-q8',
        prompt: 'What is the name of Ba(NO3)2?',
        options: [
          'barium nitrate',
          'barium nitride',
          'barium nitrite',
          'barium dinitrate',
        ],
      },
      {
        id: 'r6-q9',
        prompt: 'How do you name K2CrO4?',
        options: [
          'potassium chromate',
          'potassium chromite',
          'dipotassium chromate',
          'potassium dichromate',
        ],
      },
      {
        id: 'r6-q10',
        prompt: 'What is the name of Ba3(PO4)2?',
        options: [
          'barium phosphate',
          'barium phosphide',
          'barium phosphite',
          'tribarium diphosphate',
        ],
      },
      {
        id: 'r6-q11',
        prompt: 'How do you name Na2CO3?',
        options: [
          'sodium carbide',
          'sodium carbonate',
          'sodium carbonite',
          'disodium carbonate',
        ],
      },
      {
        id: 'r6-q12',
        prompt: 'Which formula represents lithium hydroxide?',
        options: ['Li(OH)2', 'Li2OH', 'LiH', 'LiOH'],
      },
      {
        id: 'r6-q13',
        prompt: 'What is the name of Ca(ClO3)2?',
        options: [
          'calcium chlorate',
          'calcium chloride',
          'calcium chlorite',
          'calcium dichlorate',
        ],
      },
      {
        id: 'r6-q14',
        prompt: 'How do you name KMnO4?',
        options: [
          'potassium manganate',
          'potassium manganese',
          'potassium permanganate',
          'potassium (I) manganate',
        ],
      },
    ],
  },
  {
    id: 7,
    caseGroup: 'CASE B: COMPLEX COMPOUNDS',
    caseSubtitle: 'Contains a polyatomic ion',
    title: 'Metal (variable) + Polyatomic Ion',
    shortLabel: '7. Metal (var.) + Polyatomic Ion',
    learningObjectives: [
      'Calculate the oxidation number of a variable metal paired with a polyatomic ion and outer subscripts.',
      'Name variable-metal polyatomic compounds using the IUPAC/Stock method first and the Traditional method second.',
      'Compare Stock Roman numeral names against Traditional (-ous / -ic) names for complex salts.',
    ],
    introduction:
      'Combining a variable-charge metal with a polyatomic ion brings together two core skills: inferring metal oxidation states from outer subscripts and keeping polyatomic ion names intact. Writing the IUPAC/Stock name first specifies the metal charge unambiguously, while learning the Traditional "-ous" and "-ic" names helps you interpret older reagent labels. Mastering both methods completes your command of ionic salt nomenclature.',
    howToName:
      '1. IUPAC / Stock Method (First): English name of the metal with its oxidation number in Roman numerals in parentheses, followed by the polyatomic ion\'s name. 2. Traditional / Common Method: Latin name of the metal ending in "-ous" (lower oxidation number) or "-ic" (higher oxidation number), followed by the polyatomic ion\'s name.',
    dualMethodHowToName: {
      stock:
        'Write the English name of the metal with its oxidation number in Roman numerals in parentheses, followed by the polyatomic ion\'s name.',
      traditional:
        'Write the Latin stem of the metal ending in "-ous" (lower oxidation number) or "-ic" (higher oxidation number), followed by the polyatomic ion\'s name.',
    },
    howToRead:
      'Stock (first): say "lead two nitrate" for Pb(NO₃)₂. Traditional: say "plumbous nitrate."',
    tables: [
      {
        caption: 'Variable Metal Dual Nomenclature Guide',
        headers: ['Symbol', 'Oxidation Numbers', 'Stock Name (IUPAC)', 'Traditional (Latin) Name'],
        rows: [
          ['Cu', '+1, +2', 'copper (I) / copper (II)', 'cuprous (+1) / cupric (+2) [cuprum]'],
          ['Fe', '+2, +3', 'iron (II) / iron (III)', 'ferrous (+2) / ferric (+3) [ferrum]'],
          ['Co', '+2, +3', 'cobalt (II) / cobalt (III)', 'cobaltous (+2) / cobaltic (+3)'],
          ['Mn', '+2, +3', 'manganese (II) / manganese (III)', 'manganous (+2) / manganic (+3)'],
          ['Hg', '+1, +2', 'mercury (I) / mercury (II)', 'mercurous (+1) / mercuric (+2)'],
          ['Sn', '+2, +4', 'tin (II) / tin (IV)', 'stannous (+2) / stannic (+4) [stannum]'],
          ['Pb', '+2, +4', 'lead (II) / lead (IV)', 'plumbous (+2) / plumbic (+4) [plumbum]'],
          ['As', '+3, +5', 'arsenic (III) / arsenic (V)', 'arsenous (+3) / arsenic (+5)'],
          ['Sb', '+3, +5', 'antimony (III) / antimony (V)', 'antimonous (+3) / antimonic (+5)'],
        ],
      },
    ],
    methodComparison: {
      caption: 'Method Comparison: IUPAC / Stock vs. Traditional / Common',
      rows: [
        {
          formula: 'Pb(NO3)2',
          stockName: 'lead (II) nitrate',
          traditionalName: 'plumbous nitrate',
          methodClue: 'Pb is +2 (lower state): Roman (II) vs. -ous',
        },
        {
          formula: 'Pb(NO3)4',
          stockName: 'lead (IV) nitrate',
          traditionalName: 'plumbic nitrate',
          methodClue: 'Pb is +4 (higher state): Roman (IV) vs. -ic',
        },
        {
          formula: 'Fe(NO3)2',
          stockName: 'iron (II) nitrate',
          traditionalName: 'ferrous nitrate',
          methodClue: 'Fe is +2 (lower state): Roman (II) vs. -ous',
        },
        {
          formula: 'Fe2(SO4)3',
          stockName: 'iron (III) sulfate',
          traditionalName: 'ferric sulfate',
          methodClue: 'Fe is +3 (higher state): Roman (III) vs. -ic',
        },
      ],
    },
    examples: [
      { formula: 'Pb(NO3)2', name: 'lead (II) nitrate', altName: 'plumbous nitrate' },
      { formula: 'Pb(NO3)4', name: 'lead (IV) nitrate', altName: 'plumbic nitrate' },
    ],
    assessment: [
      {
        id: 'r7-q1',
        prompt: 'How do you name Cu(NO3)2 using the IUPAC/Stock method?',
        options: [
          'copper nitrate',
          'cuprous nitrate',
          'copper (I) nitrate',
          'copper (II) nitrate',
        ],
      },
      {
        id: 'r7-q2',
        prompt: 'What is the traditional name of CuNO3 (where Cu is +1)?',
        options: [
          'copper nitrate',
          'cupric nitrate',
          'cuprous nitrate',
          'cuprous nitrite',
        ],
      },
      {
        id: 'r7-q3',
        prompt: 'What is the traditional name of Sn(SO4)2 (where Sn is +4, higher state)?',
        options: [
          'plumbic sulfate',
          'stannic sulfate',
          'stannic sulfite',
          'stannous sulfate',
        ],
      },
      {
        id: 'r7-q4',
        prompt: 'What is the IUPAC/Stock name of FePO4 (where PO4 is -3)?',
        options: [
          'ferrous phosphate',
          'iron (II) phosphate',
          'iron (IV) phosphate',
          'iron (III) phosphate',
        ],
      },
      {
        id: 'r7-q5',
        prompt: 'Which formula matches mercurous nitrate (Hg +1)?',
        options: ['Hg(NO2)2', 'Hg(NO3)2', 'Hg2NO3', 'HgNO3'],
      },
      {
        id: 'r7-q6',
        prompt: 'What is the IUPAC/Stock name of FeCO3?',
        options: [
          'iron carbonate',
          'ferric carbonate',
          'iron (II) carbonate',
          'iron (III) carbonate',
        ],
      },
      {
        id: 'r7-q7',
        prompt: 'What is the traditional name of FeCO3 (where Fe is +2)?',
        options: [
          'ferric carbonate',
          'ferrous carbonate',
          'ferrous carbonite',
          'iron (II) carbonate',
        ],
      },
      {
        id: 'r7-q8',
        prompt: 'How do you name Cu2CO3 using the IUPAC/Stock method?',
        options: [
          'cuprous carbonate',
          'dicopper carbonate',
          'copper (I) carbonate',
          'copper (II) carbonate',
        ],
      },
      {
        id: 'r7-q9',
        prompt: 'What is the IUPAC/Stock name of Sn(NO3)2?',
        options: [
          'tin dinitrate',
          'stannic nitrate',
          'tin (II) nitrate',
          'tin (IV) nitrate',
        ],
      },
      {
        id: 'r7-q10',
        prompt: 'What is the traditional name of PbSO4 (where Pb is +2)?',
        options: [
          'plumbic sulfate',
          'plumbous sulfate',
          'plumbous sulfite',
          'stannous sulfate',
        ],
      },
      {
        id: 'r7-q11',
        prompt: 'How do you name Pb(CO3)2 using the IUPAC/Stock method?',
        options: [
          'lead dicarbonate',
          'plumbic carbonate',
          'lead (II) carbonate',
          'lead (IV) carbonate',
        ],
      },
      {
        id: 'r7-q12',
        prompt: 'What is the traditional name of Hg(NO3)2 (where Hg is +2)?',
        options: [
          'mercuric nitrate',
          'mercuric nitrite',
          'mercurous nitrate',
          'mercury (I) nitrate',
        ],
      },
      {
        id: 'r7-q13',
        prompt: 'How do you name Co(NO3)2 using the IUPAC/Stock method?',
        options: [
          'cobalt nitrate',
          'cobalt dinitrate',
          'cobalt (II) nitrate',
          'cobalt (III) nitrate',
        ],
      },
      {
        id: 'r7-q14',
        prompt: 'What is the traditional name of Fe(OH)3 (where Fe is +3)?',
        options: [
          'ferric hydroxide',
          'ferrous hydroxide',
          'iron trihydroxide',
          'iron (II) hydroxide',
        ],
      },
    ],
  },
  {
    id: 8,
    caseGroup: 'CASE B: COMPLEX COMPOUNDS',
    caseSubtitle: 'Contains a polyatomic ion',
    title: 'Ternary Acids (Hydrogen + Polyatomic Ion)',
    shortLabel: '8. Ternary Acids',
    learningObjectives: [
      'Convert polyatomic oxyanion suffixes from "-ite" to "-ous acid" and from "-ate" to "-ic acid" when paired with hydrogen.',
      'Distinguish ternary oxyacids from Rule 5 binary acids by checking for the absence of the "hydro-" prefix.',
      'Recognize H₂O as water, a neutral exception outside acid nomenclature.',
    ],
    introduction:
      'Ternary acids—also known as oxyacids—form when hydrogen ions balance oxygen-containing polyatomic ions such as nitrite, nitrate, sulfite, and sulfate. Changing "-ite" to "-ous" and "-ate" to "-ic" without adding "hydro-" distinguishes oxyacids like sulfuric acid (H₂SO₄) from binary acids like HCl. Mastering this rule equips you to read laboratory acid reagents safely and accurately.',
    howToName:
      'Write the name of the negative polyatomic ion, changing "-ite" to "-ous" or "-ate" to "-ic," then the word "acid."',
    howToRead: '"-ite" becomes "-ous acid," "-ate" becomes "-ic acid."',
    note: 'H2O is named water, a neutral substance, and does NOT follow how acids are named.',
    tables: [
      {
        caption: 'Polyatomic Ion to Ternary Acid Name Table',
        headers: ['Polyatomic Ion Formula', 'Polyatomic Ion Name', 'Acid Root Name'],
        rows: [
          ['NO2-', 'nitrite', 'nitrous'],
          ['NO3-', 'nitrate', 'nitric'],
          ['C2O4^2-', 'oxalate', 'oxalic'],
          ['IO2-', 'iodite', 'iodous'],
          ['IO3-', 'iodate', 'iodic'],
          ['SO3^2-', 'sulfite', 'sulfurous'],
          ['SO4^2-', 'sulfate', 'sulfuric'],
        ],
      },
    ],
    examples: [
      { formula: 'HNO2', name: 'nitrous acid' },
      { formula: 'HNO3', name: 'nitric acid' },
      { formula: 'H2SO3', name: 'sulfurous acid' },
      { formula: 'H2SO4', name: 'sulfuric acid' },
    ],
    assessment: [
      {
        id: 'r8-q1',
        prompt: 'How is H2C2O4 named from the oxalate ion (C2O4^2-)?',
        options: [
          'oxalic acid',
          'oxalous acid',
          'carbonic acid',
          'hydrooxalic acid',
        ],
      },
      {
        id: 'r8-q2',
        prompt: 'How is HIO3 named from the iodate ion (IO3-)?',
        options: [
          'iodic acid',
          'iodine acid',
          'iodous acid',
          'hydroiodic acid',
        ],
      },
      {
        id: 'r8-q3',
        prompt: 'How is HIO2 named from the iodite ion (IO2-)?',
        options: [
          'iodic acid',
          'iodous acid',
          'hydroiodic acid',
          'hydroiodous acid',
        ],
      },
      {
        id: 'r8-q4',
        prompt: 'How is H2CO3 named from the carbonate ion (CO3^2-)?',
        options: [
          'carbic acid',
          'carbonic acid',
          'carbonous acid',
          'hydrocarbonic acid',
        ],
      },
      {
        id: 'r8-q5',
        prompt: 'What is the name of H3PO4 (from phosphate, PO4^3-)?',
        options: [
          'phosphoric acid',
          'phosphorous acid',
          'hydrogen phosphide',
          'hydrophosphoric acid',
        ],
      },
      {
        id: 'r8-q6',
        prompt: 'How is H3PO3 named from the phosphite ion (PO3^3-)?',
        options: [
          'phosphoric acid',
          'phosphorous acid',
          'hydrophosphoric acid',
          'hydrophosphorous acid',
        ],
      },
      {
        id: 'r8-q7',
        prompt: 'How is HClO3 named from the chlorate ion (ClO3-)?',
        options: [
          'chloric acid',
          'chlorous acid',
          'perchloric acid',
          'hydrochloric acid',
        ],
      },
      {
        id: 'r8-q8',
        prompt: 'What is the name of HClO2 (from chlorite, ClO2-)?',
        options: [
          'chloric acid',
          'chlorite acid',
          'chlorous acid',
          'hydrochlorous acid',
        ],
      },
      {
        id: 'r8-q9',
        prompt: 'How is HBrO3 named from the bromate ion (BrO3-)?',
        options: [
          'bromic acid',
          'bromous acid',
          'perbromic acid',
          'hydrobromic acid',
        ],
      },
      {
        id: 'r8-q10',
        prompt: 'What is the name of H2CrO4 (from chromate, CrO4^2-)?',
        options: [
          'chromic acid',
          'chromous acid',
          'dichromic acid',
          'hydrochromic acid',
        ],
      },
      {
        id: 'r8-q11',
        prompt: 'What is the chemical formula for chloric acid (from ClO3-)?',
        options: ['HCl', 'HClO', 'HClO2', 'HClO3'],
      },
      {
        id: 'r8-q12',
        prompt: 'What is the chemical formula for phosphoric acid (from PO4^3-)?',
        options: ['H2PO4', 'H3P', 'H3PO3', 'H3PO4'],
      },
      {
        id: 'r8-q13',
        prompt: 'What is the chemical formula for carbonic acid (from CO3^2-)?',
        options: ['H2C2O4', 'H2CO2', 'H2CO3', 'HCO3'],
      },
      {
        id: 'r8-q14',
        prompt: 'When naming a ternary acid, what happens to a polyatomic ion ending in "-ite"?',
        options: [
          'It stays "-ite acid"',
          'It changes to "-ic acid"',
          'It adds "hydro-" in front',
          'It changes to "-ous acid"',
        ],
      },
    ],
  },
];
