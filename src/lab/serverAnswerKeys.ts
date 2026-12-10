/**
 * SERVER-ONLY Answer Keys for the 8 Nomenclature Rule Assessments (14-item pools, 10 sampled per attempt).
 * Never import this file from client React components.
 * Mirrored in apps-script/Code.gs (_AnswerKeys hidden sheet).
 */

export const ASSESSMENT_ITEM_COUNT = 10;

export interface AnswerSubmissionItem {
  id: string;
  answer: string;
}

export const SERVER_ANSWER_KEYS: Record<number, Record<string, string>> = {
  1: {
    'r1-q1': 'Al2O3',
    'r1-q2': 'Ba(NO3)2',
    'r1-q3': 'Ca3N2',
    'r1-q4': 'ZnSO4',
    'r1-q5': 'Al2(CO3)3',
    'r1-q6': 'PbO2',
    'r1-q7': 'Li2S',
    'r1-q8': '(NH4)3PO4',
    'r1-q9': 'Cu(OH)2',
    'r1-q10': 'Fe2(SO4)3',
    'r1-q11': 'SnS2',
    'r1-q12': 'Mg(ClO3)2',
    'r1-q13': 'Ga2S3',
    'r1-q14': 'K2Cr2O7',
  },
  2: {
    'r2-q1': 'sodium bromide',
    'r2-q2': 'sodium hydride',
    'r2-q3': 'aluminum sulfide',
    'r2-q4': 'calcium fluoride',
    'r2-q5': 'potassium nitride',
    'r2-q6': 'magnesium phosphide',
    'r2-q7': 'barium oxide',
    'r2-q8': 'aluminum nitride',
    'r2-q9': 'calcium bromide',
    'r2-q10': 'sodium phosphide',
    'r2-q11': 'potassium sulfide',
    'r2-q12': 'beryllium chloride',
    'r2-q13': 'lithium iodide',
    'r2-q14': 'aluminum carbide',
  },
  3: {
    'r3-q1': 'copper (I) sulfide',
    'r3-q2': 'plumbic oxide',
    'r3-q3': 'cuprous chloride',
    'r3-q4': 'tin (IV) oxide',
    'r3-q5': '"iron two chloride"',
    'r3-q6': 'ferric chloride',
    'r3-q7': 'mercury (I) bromide',
    'r3-q8': 'plumbous sulfide',
    'r3-q9': 'copper (II) iodide',
    'r3-q10': 'stannous bromide',
    'r3-q11': 'cobalt (III) fluoride',
    'r3-q12': 'manganese (II) sulfide',
    'r3-q13': 'cupric bromide',
    'r3-q14': 'mercury (II) bromide',
  },
  4: {
    'r4-q1': 'phosphorus pentabromide',
    'r4-q2': 'sulfur hexafluoride',
    'r4-q3': 'carbon tetrachloride',
    'r4-q4': 'N2O',
    'r4-q5': 'sulfur trioxide',
    'r4-q6': 'tetraphosphorus decoxide',
    'r4-q7': 'nitrogen dioxide',
    'r4-q8': 'CS2',
    'r4-q9': 'silicon tetrafluoride',
    'r4-q10': 'phosphorus trichloride',
    'r4-q11': 'dichlorine heptoxide',
    'r4-q12': 'BF3',
    'r4-q13': 'dinitrogen tetroxide',
    'r4-q14': 'sulfur dioxide',
  },
  5: {
    'r5-q1': 'hydrosulfuric acid',
    'r5-q2': 'HI',
    'r5-q3': 'hydroiodic acid',
    'r5-q4': 'H2S',
    'r5-q5': 'hydro-',
    'r5-q6': '-ic acid',
    'r5-q7': 'Hydrogen and a halogen',
    'r5-q8': 'H2S',
    'r5-q9': '"hydroiodic acid"',
    'r5-q10': 'It is a binary acid with no oxygen',
    'r5-q11': 'chloric',
    'r5-q12': 'iodic',
    'r5-q13': 'H2S (hydrosulfuric) vs. H2SO3 (sulfurous)',
    'r5-q14': 'HI = hydroiodic acid',
  },
  6: {
    'r6-q1': 'potassium sulfate',
    'r6-q2': 'Al(OH)3',
    'r6-q3': 'magnesium carbonate',
    'r6-q4': 'zinc nitrite',
    'r6-q5': 'lithium sulfite',
    'r6-q6': 'CaC2O4',
    'r6-q7': 'aluminum sulfate',
    'r6-q8': 'barium nitrate',
    'r6-q9': 'potassium chromate',
    'r6-q10': 'barium phosphate',
    'r6-q11': 'sodium carbonate',
    'r6-q12': 'LiOH',
    'r6-q13': 'calcium chlorate',
    'r6-q14': 'potassium permanganate',
  },
  7: {
    'r7-q1': 'copper (II) nitrate',
    'r7-q2': 'cuprous nitrate',
    'r7-q3': 'stannic sulfate',
    'r7-q4': 'iron (III) phosphate',
    'r7-q5': 'HgNO3',
    'r7-q6': 'iron (II) carbonate',
    'r7-q7': 'ferrous carbonate',
    'r7-q8': 'copper (I) carbonate',
    'r7-q9': 'tin (II) nitrate',
    'r7-q10': 'plumbous sulfate',
    'r7-q11': 'lead (IV) carbonate',
    'r7-q12': 'mercuric nitrate',
    'r7-q13': 'cobalt (II) nitrate',
    'r7-q14': 'ferric hydroxide',
  },
  8: {
    'r8-q1': 'oxalic acid',
    'r8-q2': 'iodic acid',
    'r8-q3': 'iodous acid',
    'r8-q4': 'carbonic acid',
    'r8-q5': 'phosphoric acid',
    'r8-q6': 'phosphorous acid',
    'r8-q7': 'chloric acid',
    'r8-q8': 'chlorous acid',
    'r8-q9': 'bromic acid',
    'r8-q10': 'chromic acid',
    'r8-q11': 'HClO3',
    'r8-q12': 'H3PO4',
    'r8-q13': 'H2CO3',
    'r8-q14': 'It changes to "-ous acid"',
  },
};

export interface GradeResult {
  ok: boolean;
  score: number;
  total: number;
  error?: string;
}

export function gradeRuleAnswers(
  ruleId: number,
  submissions: AnswerSubmissionItem[],
  keysMap: Record<number, Record<string, string>> = SERVER_ANSWER_KEYS,
): GradeResult {
  const key = keysMap[ruleId];
  if (!key) {
    return { ok: false, score: 0, total: 0, error: 'Invalid rule ID.' };
  }

  const requiredCount = Math.min(ASSESSMENT_ITEM_COUNT, Object.keys(key).length);
  if (!Array.isArray(submissions) || submissions.length !== requiredCount) {
    return {
      ok: false,
      score: 0,
      total: requiredCount,
      error: `Please answer all ${requiredCount} questions before submitting.`,
    };
  }

  const answerById = new Map<string, string>();
  for (const item of submissions) {
    if (!item || typeof item.id !== 'string' || typeof item.answer !== 'string') {
      return { ok: false, score: 0, total: requiredCount, error: 'Invalid answer payload.' };
    }
    const qId = item.id.trim();
    const ans = item.answer.trim();
    if (!key[qId] || !ans || answerById.has(qId)) {
      return {
        ok: false,
        score: 0,
        total: requiredCount,
        error: 'Incomplete or invalid question answers.',
      };
    }
    answerById.set(qId, ans);
  }

  if (answerById.size !== requiredCount) {
    return {
      ok: false,
      score: 0,
      total: requiredCount,
      error: `Please answer all ${requiredCount} questions before submitting.`,
    };
  }

  let score = 0;
  for (const [qId, ans] of answerById.entries()) {
    if (ans === key[qId]) {
      score += 1;
    }
  }

  return { ok: true, score, total: requiredCount };
}
