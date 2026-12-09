import type { FormulaToken } from './crissCross';

export type StepHighlightRole = 'cation' | 'anion' | 'stock' | 'traditional' | 'neutral' | 'result';

export interface StageToken {
  text: string;
  formula?: string;
  role: StepHighlightRole;
  badge?: string;
}

export interface StepVisualStage {
  headline: string;
  leftTokens?: StageToken[];
  operator?: '+' | '→' | '=' | 'vs';
  rightTokens?: StageToken[];
  showCrissCrossArrows?: boolean;
  crissCrossCation?: { symbol: string; charge: string };
  crissCrossAnion?: { symbol: string; charge: string };
  intermediateFormula?: string;
  resultFormula?: string;
  resultFormulaTokens?: FormulaToken[];
  nameBuilderParts?: Array<{ label: string; value: string; role: StepHighlightRole }>;
  stockBannerName?: string;
  traditionalBannerName?: string;
  secondaryNoteLabel?: string;
  secondaryExample?: {
    formula: string;
    name: string;
    altName?: string;
    detail?: string;
  };
  prefixChartHighlight?: number[];
  nonmetalStemExample?: { nonmetal: string; ion: string };
}

export interface LessonStep {
  stepNumber: number;
  title: string;
  caption: string;
  whyReason: string;
  stage: StepVisualStage;
}

export interface MiniQuizQuestion {
  prompt: string;
  practiceFormula?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface SubtopicStepByStep {
  ruleId: number;
  workedExampleLabel: string;
  workedExampleFormula: string;
  steps: LessonStep[];
  tryItYourself: MiniQuizQuestion;
}

/**
 * Exact worked example formulas used across Subtopics 1-8 in Part 2.
 * None of these formulas may appear in practice exercises or 10-item assessments.
 */
export const PART2_WORKED_EXAMPLE_FORMULAS: readonly string[] = [
  'Mg3(PO4)2',
  'CaO',
  'Ca2O2',
  'MgCl2',
  'Fe2O3',
  'FeO',
  'PCl5',
  'CO',
  'N2O3',
  'HBr',
  'HF',
  'Ca(NO3)2',
  'K3PO4',
  'CuSO4',
  'H2SO4',
  'HNO2',
  'H2O',
];

export const SUBTOPIC_STEP_BY_STEP: Record<number, SubtopicStepByStep> = {
  1: {
    ruleId: 1,
    workedExampleLabel: 'Mg²⁺ + PO₄³⁻ → Mg₃(PO₄)₂ (plus Ca²⁺ + O²⁻ → CaO)',
    workedExampleFormula: 'Mg3(PO4)2',
    steps: [
      {
        stepNumber: 1,
        title: 'Write the cation first and the anion second',
        caption:
          'Always put the positive metal ion Mg2+ on the left and the negative polyatomic ion PO4 3- on the right.',
        whyReason:
          'Standard chemical formulas always list the positive cation first and the negative anion second.',
        stage: {
          headline: 'Step 1 · Place Cation Left, Anion Right',
          leftTokens: [{ text: 'Mg²⁺', formula: 'Mg^2+', role: 'cation', badge: 'Cation (+)' }],
          operator: '+',
          rightTokens: [{ text: 'PO₄³⁻', formula: 'PO4^3-', role: 'anion', badge: 'Anion (-)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Read the charge numbers on top',
        caption:
          'Look at the numbers in each top charge: magnesium has 2 and phosphate has 3. Ignore the plus and minus signs.',
        whyReason:
          'Only the magnitude of each charge crosses down to count how many ions are needed.',
        stage: {
          headline: 'Step 2 · Spot the Charge Magnitudes (2 and 3)',
          leftTokens: [{ text: '2', role: 'cation', badge: 'Mg charge = 2' }],
          operator: '+',
          rightTokens: [{ text: '3', role: 'anion', badge: 'PO₄ charge = 3' }],
        },
      },
      {
        stepNumber: 3,
        title: 'Criss-cross the numbers down as subscripts',
        caption:
          'Cross the 3 from phosphate down beside Mg, and cross the 2 from magnesium down outside phosphate.',
        whyReason:
          'Crossing charges automatically balances total positive charge (+6) with total negative charge (-6).',
        stage: {
          headline: 'Step 3 · Criss-Cross Charges to Subscripts',
          showCrissCrossArrows: true,
          crissCrossCation: { symbol: 'Mg', charge: '2+' },
          crissCrossAnion: { symbol: 'PO4', charge: '3-' },
        },
      },
      {
        stepNumber: 4,
        title: 'Put parentheses around a polyatomic ion when needed',
        caption:
          'Because 2 goes outside the polyatomic ion PO4, wrap PO4 in parentheses first so we get Mg3(PO4)2 without changing the 4.',
        whyReason:
          'Parentheses protect the subscript 4 inside phosphate while multiplying the entire ion by 2.',
        stage: {
          headline: 'Step 4 · Wrap Polyatomic Ion with Parentheses',
          resultFormula: 'Mg3(PO4)2',
          nameBuilderParts: [
            { label: 'Metal Ion (×3)', value: 'Mg₃', role: 'cation' },
            { label: 'Parentheses Protect PO₄', value: '(PO₄)', role: 'neutral' },
            { label: 'Outer Subscript', value: '₂', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Check and reduce subscripts when divisible',
        caption:
          '3 and 2 cannot be simplified further, so Mg3(PO4)2 is final. Compare Ca2+ + O2-: crossing gives Ca2O2, which reduces by 2 to CaO.',
        whyReason:
          'Ionic formulas always use the simplest whole-number ratio of ions.',
        stage: {
          headline: 'Step 5 · Simplify Subscripts When Both Divide Evenly',
          resultFormula: 'Mg3(PO4)2',
          secondaryExample: {
            formula: 'CaO',
            name: 'calcium oxide',
            detail: 'Ca²⁺ + O²⁻ → Ca₂O₂ → divide by 2 → CaO',
          },
        },
      },
      {
        stepNumber: 6,
        title: 'Check total charge and read the final formula',
        caption:
          'Three Mg2+ ions give +6 and two PO4 3- ions give -6, so total charge is zero and Mg3(PO4)2 is named magnesium phosphate.',
        whyReason:
          'Every neutral ionic compound must have zero net electrical charge.',
        stage: {
          headline: 'Step 6 · Final Check: +6 and -6 = 0 Charge',
          resultFormula: 'Mg3(PO4)2',
          nameBuilderParts: [
            { label: 'Total (+)', value: '3 × (+2) = +6', role: 'cation' },
            { label: 'Total (-)', value: '2 × (-3) = -6', role: 'anion' },
            { label: 'Compound Name', value: 'magnesium phosphate', role: 'result' },
          ],
        },
      },
    ],
    tryItYourself: {
      prompt: 'Apply the criss-cross steps to Sr^2+ and PO4^3-. Which formula do you get?',
      practiceFormula: 'Sr^2+ + PO4^3-',
      options: ['Sr2(PO4)3', 'Sr3(PO4)2', 'Sr3PO42', 'SrPO4'],
      correctAnswer: 'Sr3(PO4)2',
      explanation:
        'Crossing the 3 to Sr and the 2 outside (PO4) gives Sr3(PO4)2, using parentheses because 2 is greater than 1.',
    },
  },
  2: {
    ruleId: 2,
    workedExampleLabel: 'MgCl₂ → magnesium chloride',
    workedExampleFormula: 'MgCl2',
    steps: [
      {
        stepNumber: 1,
        title: 'Check that the compound has two elements: fixed metal + nonmetal',
        caption:
          'Look at MgCl2: it has magnesium, a metal with only one fixed +2 charge, paired with chlorine, a nonmetal.',
        whyReason:
          'Fixed-charge metals never need Roman numerals or Greek prefixes because only one ion charge exists.',
        stage: {
          headline: 'Step 1 · Spot the Fixed Metal + Nonmetal',
          leftTokens: [{ text: 'Mg', role: 'cation', badge: 'Fixed Metal (+2 only)' }],
          operator: '+',
          rightTokens: [{ text: 'Cl₂', formula: 'Cl2', role: 'anion', badge: 'Nonmetal' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Write the full name of the metal first',
        caption:
          'Copy the English name of the metal element first, which gives us magnesium.',
        whyReason:
          'Positive metal ions keep their exact element name in ionic compounds.',
        stage: {
          headline: 'Step 2 · Keep the Metal Name',
          nameBuilderParts: [
            { label: '1. Metal Name', value: 'magnesium', role: 'cation' },
            { label: '2. Next Part', value: '...', role: 'neutral' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Change the nonmetal ending to "-ide"',
        caption:
          'Take the stem of chlorine (chlor-) and attach "-ide" to form chloride.',
        whyReason:
          'Single-atom negative ions in binary compounds always end with "-ide".',
        stage: {
          headline: 'Step 3 · Convert Nonmetal to -ide',
          nonmetalStemExample: { nonmetal: 'chlorine', ion: 'chloride' },
          nameBuilderParts: [
            { label: 'Metal Name', value: 'magnesium', role: 'cation' },
            { label: 'Nonmetal Stem + -ide', value: 'chlor + ide', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Build the complete name with no prefixes or Roman numerals',
        caption:
          'Combine both parts using the rule metal name + nonmetal stem + ide to get magnesium chloride.',
        whyReason:
          'Do not say "dichloride" or "(II)" because MgCl2 is an ionic compound with a fixed-charge metal.',
        stage: {
          headline: 'Step 4 · Metal Name + Nonmetal Stem + ide',
          resultFormula: 'MgCl2',
          nameBuilderParts: [
            { label: 'Metal', value: 'magnesium', role: 'cation' },
            { label: 'Nonmetal Stem + ide', value: 'chloride', role: 'anion' },
            { label: 'Full Name', value: 'magnesium chloride', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Read MgCl2 aloud cleanly',
        caption:
          'Read MgCl2 aloud simply as magnesium chloride, ignoring the subscript 2.',
        whyReason:
          'Chemists know two chlorides are needed from magnesium’s +2 charge without saying the subscript.',
        stage: {
          headline: 'Step 5 · Say It Aloud: "magnesium chloride"',
          resultFormula: 'MgCl2',
          nameBuilderParts: [
            { label: 'Ignore Subscript 2', value: 'No "di-"', role: 'neutral' },
            { label: 'Read Aloud', value: 'magnesium chloride', role: 'result' },
          ],
        },
      },
    ],
    tryItYourself: {
      prompt: 'Use the fixed-metal binary rule to name KBr:',
      practiceFormula: 'KBr',
      options: ['potassium bromate', 'potassium bromide', 'potassium (I) bromide', 'monopotassium bromide'],
      correctAnswer: 'potassium bromide',
      explanation:
        'Potassium has a fixed +1 charge, and bromine changes to bromide, giving potassium bromide.',
    },
  },
  3: {
    ruleId: 3,
    workedExampleLabel: 'Fe₂O₃ → iron (III) oxide / ferric oxide (vs FeO)',
    workedExampleFormula: 'Fe2O3',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify the variable-charge metal and the nonmetal',
        caption:
          'In Fe2O3, iron (Fe) is a variable metal (+2 or +3) paired with oxygen, a nonmetal.',
        whyReason:
          'Because iron can form more than one positive ion, its name must show which charge is present.',
        stage: {
          headline: 'Step 1 · Spot the Variable Metal in Fe₂O₃',
          leftTokens: [{ text: 'Fe₂', formula: 'Fe2', role: 'cation', badge: 'Variable Metal (+2 or +3)' }],
          operator: '+',
          rightTokens: [{ text: 'O₃', formula: 'O3', role: 'anion', badge: 'Oxide (-2 each)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Calculate the metal’s oxidation number from the anion',
        caption:
          'Three O2- ions give -6 total charge, so two Fe ions must total +6, meaning each Fe is +3.',
        whyReason:
          'The compound must be neutral, so total positive charge equals total negative charge.',
        stage: {
          headline: 'Step 2 · Balance Charges to Find Fe = +3',
          resultFormula: 'Fe2O3',
          nameBuilderParts: [
            { label: '3 × Oxide (-2)', value: '-6', role: 'anion' },
            { label: '2 × Iron', value: '+6 → Fe³⁺ each', role: 'cation' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Name it FIRST with the STOCK method (IUPAC)',
        caption:
          'Using the Stock method first, write iron (III) oxide with the Roman numeral (III) in parentheses.',
        whyReason:
          'The Stock method uses the metal’s English name and a clear Roman numeral for exact charge.',
        stage: {
          headline: 'Step 3 · STOCK Name First (Sky Blue)',
          resultFormula: 'Fe2O3',
          stockBannerName: 'iron (III) oxide',
          nameBuilderParts: [
            { label: 'Metal', value: 'iron', role: 'stock' },
            { label: 'Charge (+3)', value: '(III)', role: 'stock' },
            { label: 'Nonmetal + ide', value: 'oxide', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Name it SECOND with the TRADITIONAL method',
        caption:
          'For the Traditional method, +3 is iron’s higher state, so Latin root ferr- takes -ic to give ferric oxide.',
        whyReason:
          'In the older Traditional system, the lower charge ends in -ous and the higher charge ends in -ic.',
        stage: {
          headline: 'Step 4 · TRADITIONAL Name Second (Coral)',
          resultFormula: 'Fe2O3',
          stockBannerName: 'iron (III) oxide',
          traditionalBannerName: 'ferric oxide',
          nameBuilderParts: [
            { label: 'Latin Root (ferrum)', value: 'ferr-', role: 'traditional' },
            { label: 'Higher State (+3)', value: '-ic', role: 'traditional' },
            { label: 'Nonmetal + ide', value: 'oxide', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Compare Fe₂O₃ (+3) with FeO (+2)',
        caption:
          'Notice the difference: Fe2O3 is iron (III) oxide or ferric oxide, while FeO (+2) is iron (II) oxide or ferrous oxide.',
        whyReason:
          'Checking the charge stops you from mixing up ferric (+3) and ferrous (+2) compounds.',
        stage: {
          headline: 'Step 5 · Compare Higher (+3) vs Lower (+2)',
          resultFormula: 'Fe2O3',
          stockBannerName: 'iron (III) oxide',
          traditionalBannerName: 'ferric oxide',
          secondaryExample: {
            formula: 'FeO',
            name: 'iron (II) oxide',
            altName: 'ferrous oxide',
            detail: 'Fe is +2 (lower charge → (II) / -ous)',
          },
        },
      },
    ],
    tryItYourself: {
      prompt: 'In FeBr3, bromine is -1 so iron is +3. What is the STOCK name of FeBr3?',
      practiceFormula: 'FeBr3',
      options: ['iron (II) bromide', 'iron (III) bromide', 'ferric bromide', 'iron tribromide'],
      correctAnswer: 'iron (III) bromide',
      explanation:
        'Stock names use Roman numerals in parentheses: Fe is +3, so FeBr3 is iron (III) bromide (Traditional: ferric bromide).',
    },
  },
  4: {
    ruleId: 4,
    workedExampleLabel: 'PCl₅ → phosphorus pentachloride (plus CO & N₂O₃)',
    workedExampleFormula: 'PCl5',
    steps: [
      {
        stepNumber: 1,
        title: 'Spot two nonmetals sharing electrons',
        caption:
          'In PCl5, phosphorus and chlorine are both nonmetals, so they form a covalent molecular compound.',
        whyReason:
          'Two nonmetals can combine in different ratios, so Greek prefixes must show exact atom counts.',
        stage: {
          headline: 'Step 1 · Two Nonmetals Require Greek Prefixes',
          leftTokens: [{ text: 'P', role: 'cation', badge: 'Nonmetal (1 atom)' }],
          operator: '+',
          rightTokens: [{ text: 'Cl₅', formula: 'Cl5', role: 'anion', badge: 'Nonmetal (5 atoms)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Look up subscripts on the Greek prefix chart (1 to 10)',
        caption:
          'Check the prefix chart: 1 is mono-, 2 is di-, 3 is tri-, 5 is penta-, and 10 is deca-.',
        whyReason:
          'Greek prefixes directly tell how many atoms of each nonmetal are inside one molecule.',
        stage: {
          headline: 'Step 2 · Check the Prefix Chart (1–10)',
          prefixChartHighlight: [1, 2, 3, 5],
        },
      },
      {
        stepNumber: 3,
        title: 'Apply the "drop mono- on the first element" rule',
        caption:
          'There is 1 phosphorus, so we omit "mono-" on the first element and simply write phosphorus.',
        whyReason:
          'Only the second element uses mono-, as in CO = carbon monoxide (never monocarbon monoxide).',
        stage: {
          headline: 'Step 3 · Omit "mono-" on Element 1 (See CO = carbon monoxide)',
          nameBuilderParts: [
            { label: '1 Phosphorus (Drop mono-)', value: 'phosphorus', role: 'cation' },
          ],
          secondaryExample: {
            formula: 'CO',
            name: 'carbon monoxide',
            detail: '1st atom drops mono-; 2nd atom keeps mono- (monoxide)',
          },
        },
      },
      {
        stepNumber: 4,
        title: 'Add penta- and "-ide" to the second element',
        caption:
          'Attach prefix penta- (for 5) to chlor- and end with "-ide" to form pentachloride.',
        whyReason:
          'The second nonmetal in every binary molecular name always ends in "-ide".',
        stage: {
          headline: 'Step 4 · Prefix + Second Nonmetal Stem + ide',
          resultFormula: 'PCl5',
          nameBuilderParts: [
            { label: 'Element 1', value: 'phosphorus', role: 'cation' },
            { label: '5 = penta- + chlor + ide', value: 'pentachloride', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Put it together and compare N₂O₃',
        caption:
          'PCl5 is phosphorus pentachloride. Notice N2O3 keeps "di-" on the first element, giving dinitrogen trioxide.',
        whyReason:
          'When the first element has 2 or more atoms, you always include its Greek prefix.',
        stage: {
          headline: 'Step 5 · Final Name + Second Example (N₂O₃)',
          resultFormula: 'PCl5',
          nameBuilderParts: [
            { label: 'PCl₅', value: 'phosphorus pentachloride', role: 'result' },
          ],
          secondaryExample: {
            formula: 'N2O3',
            name: 'dinitrogen trioxide',
            detail: '2 = di- on nitrogen; 3 = tri- on oxide',
          },
        },
      },
    ],
    tryItYourself: {
      prompt: 'Use Greek prefixes to name SiF4:',
      practiceFormula: 'SiF4',
      options: ['monosilicon fluoride', 'silicon (IV) fluoride', 'silicon tetrafluoride', 'tetrasilicon fluoride'],
      correctAnswer: 'silicon tetrafluoride',
      explanation:
        'Drop mono- on silicon (1 atom) and use tetra- for 4 fluorines with -ide: silicon tetrafluoride.',
    },
  },
  5: {
    ruleId: 5,
    workedExampleLabel: 'HBr (in water) → hydrobromic acid (plus HF)',
    workedExampleFormula: 'HBr',
    steps: [
      {
        stepNumber: 1,
        title: 'Confirm it is hydrogen + one halogen with NO oxygen',
        caption:
          'Look at HBr dissolved in water: it starts with hydrogen, has bromine, and contains zero oxygen atoms.',
        whyReason:
          'Only acids made of hydrogen and a single nonmetal (no oxygen) use the binary acid pattern.',
        stage: {
          headline: 'Step 1 · Hydrogen + Halogen (No Oxygen!)',
          leftTokens: [{ text: 'H⁺', formula: 'H+', role: 'cation', badge: 'Hydrogen' }],
          operator: '+',
          rightTokens: [{ text: 'Br⁻', formula: 'Br-', role: 'anion', badge: 'Halogen (No O!)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Start the name with "hydro-"',
        caption:
          'Write the prefix hydro- first to signal that this acid contains no oxygen.',
        whyReason:
          'The "hydro-" prefix clearly separates binary acids from oxygen-containing ternary acids.',
        stage: {
          headline: 'Step 2 · Add Prefix "hydro-"',
          nameBuilderParts: [
            { label: 'No-Oxygen Signal', value: 'hydro-', role: 'cation' },
            { label: 'Halogen Stem', value: '...', role: 'neutral' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Find the halogen’s root stem',
        caption:
          'Take bromine and shorten it to its stem brom- for the middle of the acid name.',
        whyReason:
          'Every halogen keeps a crisp root: fluor-, chlor-, brom-, or iod-.',
        stage: {
          headline: 'Step 3 · Insert Halogen Stem (brom-)',
          nonmetalStemExample: { nonmetal: 'bromine', ion: 'brom-' },
          nameBuilderParts: [
            { label: 'Prefix', value: 'hydro', role: 'cation' },
            { label: 'Halogen Stem', value: 'brom', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Attach "-ic" and finish with the word "acid"',
        caption:
          'Join hydro + brom + ic acid together to get the full aqueous name hydrobromic acid.',
        whyReason:
          'Every binary aqueous acid follows the exact pattern hydro + nonmetal stem + ic acid.',
        stage: {
          headline: 'Step 4 · Build: hydro + stem + ic acid',
          resultFormula: 'HBr',
          nameBuilderParts: [
            { label: 'Prefix', value: 'hydro', role: 'cation' },
            { label: 'Stem', value: 'brom', role: 'anion' },
            { label: 'Ending', value: 'ic acid', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Compare with HF (hydrofluoric acid)',
        caption:
          'Remember: HBr in water is hydrobromic acid, and HF in water follows the same pattern as hydrofluoric acid.',
        whyReason:
          'Practicing the second halogen acid HF confirms you know how any binary acid is built.',
        stage: {
          headline: 'Step 5 · Complete Name + Second Example (HF)',
          resultFormula: 'HBr',
          nameBuilderParts: [
            { label: 'HBr (aq)', value: 'hydrobromic acid', role: 'result' },
          ],
          secondaryExample: {
            formula: 'HF',
            name: 'hydrofluoric acid',
            detail: 'hydro + fluor + ic acid',
          },
        },
      },
    ],
    tryItYourself: {
      prompt: 'How is HI named when dissolved in water as a binary acid?',
      practiceFormula: 'HI',
      options: ['hydrogen iodate', 'hydroiodic acid', 'iodic acid', 'iodous acid'],
      correctAnswer: 'hydroiodic acid',
      explanation:
        'Since HI has hydrogen and iodine with no oxygen, use hydro + iod + ic acid → hydroiodic acid.',
    },
  },
  6: {
    ruleId: 6,
    workedExampleLabel: 'Ca(NO₃)₂ → calcium nitrate (plus K₃PO₄)',
    workedExampleFormula: 'Ca(NO3)2',
    steps: [
      {
        stepNumber: 1,
        title: 'Recognize a fixed metal and a polyatomic ion',
        caption:
          'In Ca(NO3)2, calcium (Ca2+) is a fixed +2 metal and NO3- is the polyatomic nitrate ion.',
        whyReason:
          'Polyatomic ions act as one intact group with their own special name—never change them to "-ide".',
        stage: {
          headline: 'Step 1 · Fixed Metal + Polyatomic Ion Group',
          leftTokens: [{ text: 'Ca²⁺', formula: 'Ca^2+', role: 'cation', badge: 'Fixed Metal (+2)' }],
          operator: '+',
          rightTokens: [{ text: 'NO₃⁻', formula: 'NO3-', role: 'anion', badge: 'Polyatomic Ion' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Name the metal first without Roman numerals',
        caption:
          'Calcium only ever makes a +2 ion, so we simply write calcium first.',
        whyReason:
          'Fixed metals in Groups 1 and 2 have only one possible oxidation number.',
        stage: {
          headline: 'Step 2 · Write Fixed Metal Name',
          nameBuilderParts: [
            { label: '1. Metal Name', value: 'calcium', role: 'cation' },
            { label: '2. Polyatomic Name', value: '...', role: 'neutral' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Keep the exact polyatomic ion name intact',
        caption:
          'Look inside the parentheses: NO3- is called nitrate (notice the "-ate" ending, not nitride).',
        whyReason:
          'Changing "-ate" to "-ide" or "-ite" turns it into a completely different chemical substance.',
        stage: {
          headline: 'Step 3 · Name the Intact Polyatomic Ion',
          nameBuilderParts: [
            { label: 'Metal', value: 'calcium', role: 'cation' },
            { label: 'Polyatomic (NO₃⁻)', value: 'nitrate', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Ignore parentheses and outer subscripts when naming',
        caption:
          'Combine both words with no Greek prefixes for the outer 2: Ca(NO3)2 is calcium nitrate.',
        whyReason:
          'Ionic polyatomic salts never say "di-" or "parentheses" in their compound names.',
        stage: {
          headline: 'Step 4 · Complete Name: calcium nitrate',
          resultFormula: 'Ca(NO3)2',
          nameBuilderParts: [
            { label: 'Metal', value: 'calcium', role: 'cation' },
            { label: 'Polyatomic Ion', value: 'nitrate', role: 'anion' },
            { label: 'Full Name', value: 'calcium nitrate', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Check a second polyatomic example: K₃PO₄',
        caption:
          'Notice how K3PO4 works the exact same way: potassium + phosphate gives potassium phosphate.',
        whyReason:
          'Whether the subscript is inside the formula (K3) or outside parentheses ((NO3)2), the name stays simple.',
        stage: {
          headline: 'Step 5 · Practice Check with K₃PO₄',
          resultFormula: 'Ca(NO3)2',
          nameBuilderParts: [
            { label: 'Ca(NO₃)₂', value: 'calcium nitrate', role: 'result' },
          ],
          secondaryExample: {
            formula: 'K3PO4',
            name: 'potassium phosphate',
            detail: 'Fixed metal K⁺ + PO₄³⁻ (ignore subscript 3)',
          },
        },
      },
    ],
    tryItYourself: {
      prompt: 'How do you name Ba(ClO3)2 (barium with the chlorate ion)?',
      practiceFormula: 'Ba(ClO3)2',
      options: ['barium chlorate', 'barium chloride', 'barium chlorite', 'barium dichlorate'],
      correctAnswer: 'barium chlorate',
      explanation:
        'Barium is a fixed +2 metal and ClO3- is chlorate, so ignore the outer 2 and write barium chlorate.',
    },
  },
  7: {
    ruleId: 7,
    workedExampleLabel: 'CuSO₄ → copper (II) sulfate / cupric sulfate',
    workedExampleFormula: 'CuSO4',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify a variable metal + polyatomic ion',
        caption:
          'In CuSO4, copper (Cu) can be +1 or +2, and SO4 2- is the polyatomic sulfate ion.',
        whyReason:
          'Variable metals need either a Stock Roman numeral or a Traditional -ous/-ic ending even with polyatomic ions.',
        stage: {
          headline: 'Step 1 · Spot Variable Metal + Polyatomic Ion',
          leftTokens: [{ text: 'Cu', role: 'cation', badge: 'Variable Metal (+1 or +2)' }],
          operator: '+',
          rightTokens: [{ text: 'SO₄²⁻', formula: 'SO4^2-', role: 'anion', badge: 'Sulfate (-2)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Find the metal’s oxidation number from the polyatomic charge',
        caption:
          'Because one SO4 2- ion has a -2 charge and balances one Cu atom, copper must be +2.',
        whyReason:
          'Using the known charge of the polyatomic ion reveals the variable metal’s exact charge.',
        stage: {
          headline: 'Step 2 · Balance Charges: Sulfate is -2 → Cu is +2',
          resultFormula: 'CuSO4',
          nameBuilderParts: [
            { label: 'Sulfate Ion', value: 'SO₄²⁻ (-2)', role: 'anion' },
            { label: 'Balancing Copper', value: 'Cu²⁺ (+2)', role: 'cation' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Write the STOCK name first with (II)',
        caption:
          'Put the Stock method first: copper + (II) + sulfate makes copper (II) sulfate.',
        whyReason:
          'Stock names use the English metal name plus the Roman numeral (II) and the intact polyatomic name.',
        stage: {
          headline: 'Step 3 · STOCK Method First (Sky Blue)',
          resultFormula: 'CuSO4',
          stockBannerName: 'copper (II) sulfate',
          nameBuilderParts: [
            { label: 'Metal', value: 'copper', role: 'stock' },
            { label: 'Charge (+2)', value: '(II)', role: 'stock' },
            { label: 'Polyatomic', value: 'sulfate', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Write the TRADITIONAL name second',
        caption:
          'Since +2 is copper’s higher state (above +1), Latin root cupr- takes -ic to give cupric sulfate.',
        whyReason:
          'Lower state (+1) would be cuprous, while higher state (+2) is cupric.',
        stage: {
          headline: 'Step 4 · TRADITIONAL Method Second (Coral)',
          resultFormula: 'CuSO4',
          stockBannerName: 'copper (II) sulfate',
          traditionalBannerName: 'cupric sulfate',
          nameBuilderParts: [
            { label: 'Latin Root (cuprum)', value: 'cupr-', role: 'traditional' },
            { label: 'Higher State (+2)', value: '-ic', role: 'traditional' },
            { label: 'Polyatomic', value: 'sulfate', role: 'anion' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Keep both dual names crystal clear',
        caption:
          'Remember both correct names for CuSO4: Stock is copper (II) sulfate, and Traditional is cupric sulfate.',
        whyReason:
          'Chemical bottles and pharmacy labels may show either name, so knowing both keeps you safe.',
        stage: {
          headline: 'Step 5 · Summary: Stock vs Traditional for CuSO₄',
          resultFormula: 'CuSO4',
          stockBannerName: 'copper (II) sulfate',
          traditionalBannerName: 'cupric sulfate',
        },
      },
    ],
    tryItYourself: {
      prompt: 'In Sn(CO3)2, each carbonate (CO3 2-) is -2, so tin is +4 (its higher state). What is the TRADITIONAL name?',
      practiceFormula: 'Sn(CO3)2',
      options: ['stannic carbonate', 'stannous carbonate', 'tin (II) carbonate', 'tin (IV) carbonate'],
      correctAnswer: 'stannic carbonate',
      explanation:
        'Tin +4 is its higher oxidation state (+4 vs +2), so Latin root stann- takes -ic → stannic carbonate (Stock: tin (IV) carbonate).',
    },
  },
  8: {
    ruleId: 8,
    workedExampleLabel: 'H₂SO₄ → sulfuric acid & HNO₂ → nitrous acid (H₂O = water)',
    workedExampleFormula: 'H2SO4',
    steps: [
      {
        stepNumber: 1,
        title: 'Spot hydrogen + a polyatomic ion WITH oxygen',
        caption:
          'Look at H2SO4: it starts with hydrogen and ends with the oxygen-containing polyatomic ion sulfate (SO4 2-).',
        whyReason:
          'Ternary oxyacids contain oxygen, so they NEVER use the "hydro-" prefix.',
        stage: {
          headline: 'Step 1 · Hydrogen + Polyatomic Oxyanion (Never Use hydro-!)',
          leftTokens: [{ text: 'H⁺ (×2)', role: 'cation', badge: 'Hydrogen' }],
          operator: '+',
          rightTokens: [{ text: 'SO₄²⁻', formula: 'SO4^2-', role: 'anion', badge: 'Sulfate (-ate)' }],
        },
      },
      {
        stepNumber: 2,
        title: 'Change "-ate" ions to "-ic acid" (H₂SO₄)',
        caption:
          'Because SO4 2- is sulfate ending in "-ate", change the ending to "-ic acid" to get sulfuric acid.',
        whyReason:
          'Remember the rhyme: "I ATE something icky" (-ate becomes -ic acid).',
        stage: {
          headline: 'Step 2 · -ate → -ic acid (H₂SO₄ = sulfuric acid)',
          resultFormula: 'H2SO4',
          nameBuilderParts: [
            { label: 'Sulfate (-ate)', value: 'sulfur-', role: 'anion' },
            { label: 'New Ending', value: '-ic acid', role: 'result' },
            { label: 'Full Name', value: 'sulfuric acid', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Change "-ite" ions to "-ous acid" (HNO₂)',
        caption:
          'Now check HNO2: NO2- is nitrite ending in "-ite", so it becomes "-ous acid" — nitrous acid.',
        whyReason:
          'The second part of the rhyme: "Might-ITE be danger-OUS" (-ite becomes -ous acid).',
        stage: {
          headline: 'Step 3 · -ite → -ous acid (HNO₂ = nitrous acid)',
          resultFormula: 'HNO2',
          nameBuilderParts: [
            { label: 'Nitrite (-ite)', value: 'nitr-', role: 'anion' },
            { label: 'New Ending', value: '-ous acid', role: 'result' },
            { label: 'Full Name', value: 'nitrous acid', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Special neutral reminder: H₂O is simply water',
        caption:
          'Remember that H2O is a neutral molecule named water, never called by any acid naming rule.',
        whyReason:
          'Pure H2O is neutral and is a classic test trap if confused with hydrogen acids.',
        stage: {
          headline: 'Step 4 · Neutral Substance Check: H₂O = water',
          resultFormula: 'H2O',
          nameBuilderParts: [
            { label: 'Not an Acid', value: 'H₂O', role: 'neutral' },
            { label: 'Always Named', value: 'water', role: 'result' },
          ],
        },
      },
      {
        stepNumber: 5,
        title: 'Side-by-side ternary acid check',
        caption:
          'Review both patterns: H2SO4 (sulfate) is sulfuric acid, and HNO2 (nitrite) is nitrous acid—no "hydro-" in either!',
        whyReason:
          'Checking the polyatomic suffix before naming prevents mixing up -ate/-ic and -ite/-ous.',
        stage: {
          headline: 'Step 5 · Summary: H₂SO₄ & HNO₂',
          resultFormula: 'H2SO4',
          nameBuilderParts: [
            { label: 'H₂SO₄ (-ate)', value: 'sulfuric acid', role: 'result' },
          ],
          secondaryExample: {
            formula: 'HNO2',
            name: 'nitrous acid',
            detail: 'From nitrite (NO₂⁻) · H₂O = water',
          },
        },
      },
    ],
    tryItYourself: {
      prompt: 'PO4 3- is phosphate. How is H3PO4 named as an oxyacid?',
      practiceFormula: 'H3PO4',
      options: ['hydrophosphoric acid', 'phosphoric acid', 'phosphorous acid', 'hydrogen phosphate'],
      correctAnswer: 'phosphoric acid',
      explanation:
        'Since H3PO4 has oxygen (from phosphate, ending in -ate), drop "hydro-" and change -ate to -ic acid → phosphoric acid.',
    },
  },
};

export function getStepByStepForSubtopic(ruleId: number): SubtopicStepByStep {
  return SUBTOPIC_STEP_BY_STEP[ruleId] ?? SUBTOPIC_STEP_BY_STEP[1];
}
