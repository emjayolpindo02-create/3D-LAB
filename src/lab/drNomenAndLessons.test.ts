import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeEffectiveRate,
  getOptionalRecordedAudioUrl,
  NOMEN_AUDIO,
  selectMaleEnglishVoice,
  splitIntoSentences,
  toSpeakableChemistryText,
} from './drNomenVoice';
import {
  PART2_WORKED_EXAMPLE_FORMULAS,
  SUBTOPIC_STEP_BY_STEP,
  getStepByStepForSubtopic,
} from './stepByStepData';
import {
  getRealLifeCasesForSubtopic,
  REAL_LIFE_CASES,
  WATER_TREATMENT_ENRICHMENT,
} from './realLifeCasesData';
import { VARIABLE_METAL_GUIDE_FORMULAS } from './dualNomenclatureData';
import { NOMENCLATURE_RULES } from './rulesData';
import { SERVER_ANSWER_KEYS } from './serverAnswerKeys';

test('selectMaleEnglishVoice prioritizes male English voices and sets fallback flag + pitch 0.7 when absent', () => {
  const mixedVoices = [
    { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
    { name: 'Samantha', lang: 'en-US' },
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft David - English (United States)', lang: 'en-US' },
  ];
  const maleResult = selectMaleEnglishVoice(mixedVoices);
  assert.equal(maleResult.usedFallbackVoice, false);
  assert.equal(maleResult.voice?.name, 'Microsoft David - English (United States)');
  assert.ok(maleResult.pitch >= 0.85 && maleResult.pitch <= 0.9);
  assert.equal(maleResult.baseRate, 0.95);

  // Female-only voices must avoid Female/Zira/Hazel/Samantha if another English voice exists and fall back to deeper pitch
  const femaleOnlyVoices = [
    { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
    { name: 'Microsoft Hazel - English (Great Britain)', lang: 'en-GB' },
    { name: 'English Neutral Voice', lang: 'en-US' },
  ];
  const fallbackResult = selectMaleEnglishVoice(femaleOnlyVoices);
  assert.equal(fallbackResult.usedFallbackVoice, true);
  assert.equal(fallbackResult.voice?.name, 'English Neutral Voice');
  assert.equal(fallbackResult.pitch, 0.7);
  assert.equal(fallbackResult.baseRate, 0.92);

  // Empty voices list returns clean fallback parameters
  const emptyResult = selectMaleEnglishVoice([]);
  assert.equal(emptyResult.usedFallbackVoice, true);
  assert.equal(emptyResult.voice, null);
  assert.equal(emptyResult.pitch, 0.7);
  assert.equal(emptyResult.baseRate, 0.92);

  assert.ok(computeEffectiveRate(0.95, 'slow') < computeEffectiveRate(0.95, 'normal'));
  assert.ok(computeEffectiveRate(0.95, 'fast') > computeEffectiveRate(0.95, 'normal'));
});

test('toSpeakableChemistryText reads formulas, Roman numerals, arrows, and suffixes naturally', () => {
  assert.equal(toSpeakableChemistryText('H2O'), 'H two O');
  assert.equal(toSpeakableChemistryText('Fe2O3'), 'F E two O three');
  assert.equal(toSpeakableChemistryText('iron (III) oxide'), 'iron three oxide');
  assert.equal(toSpeakableChemistryText('Ca2O2 → CaO'), 'C A two O two gives C A O');
  assert.equal(
    toSpeakableChemistryText('Keep "-ide" and "-ous/-ic" endings clear.'),
    'Keep ide and ous or ic endings clear.',
  );

  assert.deepEqual(splitIntoSentences('First step. Second step!'), ['First step.', 'Second step!']);
  assert.deepEqual(Object.keys(NOMEN_AUDIO), [
    'sub1',
    'sub2',
    'sub3',
    'sub4',
    'sub5',
    'sub6',
    'sub7',
    'sub8',
  ]);
  assert.equal(getOptionalRecordedAudioUrl(1, 0), null);
});

test('All 8 subtopics have step-by-step lessons matching expected worked examples and zero overlap with mini-quizzes or assessments', () => {
  const expectedCounts: Record<number, number> = {
    1: 6,
    2: 5,
    3: 5,
    4: 5,
    5: 5,
    6: 5,
    7: 5,
    8: 5,
  };

  const workedSet = new Set(PART2_WORKED_EXAMPLE_FORMULAS);
  const guideSet = new Set(VARIABLE_METAL_GUIDE_FORMULAS);

  for (let id = 1; id <= 8; id++) {
    const sub = getStepByStepForSubtopic(id);
    assert.equal(sub.ruleId, id);
    assert.equal(sub.steps.length, expectedCounts[id], `Subtopic ${id} should have ${expectedCounts[id]} steps`);
    sub.steps.forEach((step, idx) => {
      assert.equal(step.stepNumber, idx + 1);
      assert.ok(step.caption.length > 15);
      assert.ok(step.whyReason.length > 10);
    });

    const mini = sub.tryItYourself;
    assert.equal(mini.options.length, 4);
    assert.ok(mini.options.includes(mini.correctAnswer));
    assert.ok(mini.explanation.length > 10);

    if (mini.practiceFormula) {
      assert.equal(workedSet.has(mini.practiceFormula), false);
      assert.equal(guideSet.has(mini.practiceFormula), false);
    }
    assert.equal(workedSet.has(mini.correctAnswer), false);
    assert.equal(guideSet.has(mini.correctAnswer), false);
  }

  // Also ensure zero assessment questions across all 8 rules reuse any Part 2 worked example formula
  for (const rule of NOMENCLATURE_RULES) {
    const key = SERVER_ANSWER_KEYS[rule.id];
    for (const q of rule.assessment) {
      for (const workedFormula of PART2_WORKED_EXAMPLE_FORMULAS) {
        const tokenRe = new RegExp(`\\b${workedFormula.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`);
        assert.equal(
          tokenRe.test(q.prompt),
          false,
          `Assessment question ${q.id} must NOT reuse Part 2 worked example ${workedFormula}`,
        );
        assert.notEqual(
          key[q.id],
          workedFormula,
          `Assessment answer ${q.id} must NOT equal Part 2 worked example ${workedFormula}`,
        );
      }
    }
  }
});

test('All 8 Real-Life Cases, per-subtopic links, and 4 Water Purification enrichment compounds are complete', () => {
  assert.equal(REAL_LIFE_CASES.length, 8);
  assert.deepEqual(
    REAL_LIFE_CASES.map((c) => c.title),
    [
      'The Farmer',
      'The Water Plant',
      'The Pharmacy & Iron Supplements',
      'Poisonous Look-Alikes',
      'Food Labels',
      'Cleaning Products',
      'The Science Teacher',
      'Labels at Home',
    ],
  );

  for (const c of REAL_LIFE_CASES) {
    assert.ok(c.story.length > 20);
    assert.ok(c.question.length > 10);
    assert.ok(c.answerFromDrNomen.length > 20);
    assert.ok(c.relatedSubtopics.length >= 1);
  }

  for (let id = 1; id <= 8; id++) {
    assert.ok(
      getRealLifeCasesForSubtopic(id).length >= 1,
      `Subtopic ${id} must link to at least one Real-Life Case`,
    );
  }

  assert.equal(WATER_TREATMENT_ENRICHMENT.length, 4);
  assert.deepEqual(
    WATER_TREATMENT_ENRICHMENT.map((w) => w.formula),
    ['Al2(SO4)3', 'FeCl3', 'Ca(OH)2', 'Na2CO3'],
  );
  assert.ok(SUBTOPIC_STEP_BY_STEP[3].steps.some((s) => s.stage.stockBannerName === 'iron (III) oxide'));
  assert.ok(SUBTOPIC_STEP_BY_STEP[7].steps.some((s) => s.stage.stockBannerName === 'copper (II) sulfate'));
});
