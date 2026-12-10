import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  addCalendarDays,
  createPreviewStore,
  createSessionToken,
  executeAppsScriptAction,
  formatDateYmdInTimeZone,
  getMidnightMsInTimeZone,
  getStudentKey,
  LOGIN_MAX_ATTEMPTS_PER_MINUTE,
  MIN_ASSESSMENT_TIME_MS,
  PREVIEW_RULE_TITLES,
  RuleStatusItem,
} from './appsScriptEngine';
import { shuffleAssessmentQuestions, sortOptionsForValidator } from './quizShuffle';
import { NOMENCLATURE_RULES } from './rulesData';
import { SERVER_ANSWER_KEYS } from './serverAnswerKeys';
import { VARIABLE_METAL_GUIDE_FORMULAS } from './dualNomenclatureData';
import { PART2_WORKED_EXAMPLE_FORMULAS } from './stepByStepData';
import { VIDEO_LESSON_FORMULAS } from './videoLessonsData';

function buildCorrectSubmission(ruleId: number, count = 10) {
  const key = SERVER_ANSWER_KEYS[ruleId];
  return Object.entries(key)
    .slice(0, count)
    .map(([id, answer]) => ({ id, answer }));
}

function buildWrongSubmission(ruleId: number, count = 10) {
  const rule = NOMENCLATURE_RULES.find((r) => r.id === ruleId)!;
  const key = SERVER_ANSWER_KEYS[ruleId];
  return rule.assessment.slice(0, count).map((q) => ({
    id: q.id,
    answer: q.options.find((opt) => opt !== key[q.id]) ?? 'WRONG',
  }));
}

// 2026-12-05 14:30:00 in Asia/Manila (UTC+8) = 2026-12-05T06:30:00Z
const DAY1_AFTERNOON_MANILA = Date.UTC(2026, 11, 5, 6, 30, 0);
// 2026-12-05 23:59:59 in Asia/Manila = 2026-12-05T15:59:59Z
const DAY1_2359_MANILA = Date.UTC(2026, 11, 5, 15, 59, 59);
// 2026-12-06 00:00:00 in Asia/Manila = 2026-12-05T16:00:00Z
const DAY2_MIDNIGHT_MANILA = Date.UTC(2026, 11, 5, 16, 0, 0);

function confirmAndLogin(
  store: ReturnType<typeof createPreviewStore>,
  name: string,
  section: string,
  nowMs = DAY1_AFTERNOON_MANILA,
) {
  const res = executeAppsScriptAction(
    store,
    { action: 'login', name, section, confirmed: true },
    { nowMs },
  );
  if (!res.ok) throw new Error(res.error);
  return res.data as {
    needsConfirmation: boolean;
    sessionToken: string;
    name: string;
    section: string;
    rules: RuleStatusItem[];
  };
}

test('All 8 rules have 14-item pools, synced SERVER_ANSWER_KEYS & Code.gs keys, validator-sorted options, and zero lesson example reuse', () => {
  assert.equal(NOMENCLATURE_RULES.length, 8);
  assert.equal(PREVIEW_RULE_TITLES[1], 'Criss-Cross Method (Writing Formulas)');
  assert.equal(PREVIEW_RULE_TITLES[2], 'Metal (1 oxidation no.) + Nonmetal');
  assert.equal(PREVIEW_RULE_TITLES[8], 'Ternary Acids (Hydrogen + Polyatomic Ion)');

  const codeGsSource = fs.readFileSync(path.resolve('apps-script/Code.gs'), 'utf8');

  for (const rule of NOMENCLATURE_RULES) {
    const serverKey = SERVER_ANSWER_KEYS[rule.id];
    assert.ok(serverKey, `Missing SERVER_ANSWER_KEYS entry for rule ${rule.id}`);
    assert.equal(rule.assessment.length, 14, `Rule ${rule.id} should have a 14-item pool`);
    assert.equal(Object.keys(serverKey).length, 14, `Rule ${rule.id} server key should have 14 entries`);

    const sampled = shuffleAssessmentQuestions(rule.assessment);
    assert.equal(sampled.length, 10, `Rule ${rule.id} quiz sample must have 10 items`);

    // Collect lesson formulas for this rule to ensure zero reuse in assessment prompts or correct answers
    const lessonFormulas = new Set<string>();
    for (const ex of rule.examples) {
      lessonFormulas.add(ex.formula);
    }
    for (const cc of rule.crissCrossExamples ?? []) {
      lessonFormulas.add(cc.finalFormula);
      if (cc.rawFormula) lessonFormulas.add(cc.rawFormula);
    }
    for (const mc of rule.methodComparison?.rows ?? []) {
      lessonFormulas.add(mc.formula);
    }
    for (const guideFormula of VARIABLE_METAL_GUIDE_FORMULAS) {
      lessonFormulas.add(guideFormula);
    }
    for (const workedFormula of PART2_WORKED_EXAMPLE_FORMULAS) {
      lessonFormulas.add(workedFormula);
    }
    for (const videoFormula of VIDEO_LESSON_FORMULAS) {
      lessonFormulas.add(videoFormula);
    }

    for (const q of rule.assessment) {
      assert.ok(serverKey[q.id], `Missing answer key for ${q.id} in rule ${rule.id}`);
      assert.ok(
        q.options.includes(serverKey[q.id]),
        `Correct answer for ${q.id} must be one of the multiple-choice options`,
      );
      assert.deepEqual(
        q.options,
        sortOptionsForValidator(q.options),
        `Question ${q.id} options must match deterministic validator ordering`,
      );
      assert.ok(
        codeGsSource.includes(`'${q.id}':`),
        `Code.gs DEFAULT_ANSWER_KEYS should include ${q.id}`,
      );

      for (const formula of lessonFormulas) {
        const tokenRe = new RegExp(`\\b${formula.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`);
        assert.equal(
          tokenRe.test(q.prompt),
          false,
          `Rule ${rule.id} question ${q.id} must NOT reuse lesson example formula ${formula} in prompt`,
        );
        assert.notEqual(
          serverKey[q.id],
          formula,
          `Rule ${rule.id} question ${q.id} must NOT use lesson example ${formula} as answer`,
        );
      }
    }
  }

  // Rule 1 must be purely formula-writing questions
  const rule1 = NOMENCLATURE_RULES[0];
  for (const q of rule1.assessment) {
    assert.equal(
      q.options.every((opt) => !/\s/.test(opt)),
      true,
      `Rule 1 question ${q.id} must have chemical formula options only`,
    );
  }
});

test('Timezone math computes Asia/Manila date and exact midnight timestamp', () => {
  assert.equal(formatDateYmdInTimeZone(DAY1_2359_MANILA, 'Asia/Manila'), '2026-12-05');
  assert.equal(formatDateYmdInTimeZone(DAY2_MIDNIGHT_MANILA, 'Asia/Manila'), '2026-12-06');
  assert.equal(addCalendarDays('2026-12-05', 1), '2026-12-06');
  assert.equal(getMidnightMsInTimeZone('2026-12-06', 'Asia/Manila'), DAY2_MIDNIGHT_MANILA);
});

test('First registration prompts confirmation with cleaned Section + Full Name (no studentId); repeat login skips prompt and updates Monitor', () => {
  const store = createPreviewStore();

  // First attempt without confirmed returns needsConfirmation with cleaned Proper Case Name & uppercase Section
  const step1 = executeAppsScriptAction(
    store,
    { action: 'login', name: '  maya   SANTOS ', section: ' 3  f ' },
    { nowMs: DAY1_AFTERNOON_MANILA },
  );
  assert.equal(step1.ok, true);
  if (!step1.ok) return;
  const promptData = step1.data as {
    needsConfirmation: boolean;
    cleanName: string;
    cleanSection: string;
  };
  assert.equal(promptData.needsConfirmation, true);
  assert.equal(promptData.cleanName, 'Maya Santos');
  assert.equal(promptData.cleanSection, '3F');
  assert.equal(Object.keys(store.students).length, 0);

  // Confirming creates Student row, 8 Progress rows, Monitor row, and random sessionToken (NO studentId)
  const registered = confirmAndLogin(store, 'Maya Santos', '3F', DAY1_AFTERNOON_MANILA);
  assert.equal(registered.needsConfirmation, false);
  assert.equal('studentId' in registered, false);
  assert.equal(registered.name, 'Maya Santos');
  assert.equal(registered.section, '3F');
  assert.ok(registered.sessionToken.includes('.'));
  assert.equal(registered.rules[0].locked, false);
  assert.equal(registered.rules[1].locked, true);
  assert.equal(registered.rules[1].lockReason, 'Pass Rule 1 first');

  const sk = getStudentKey('3F', 'Maya Santos');
  assert.equal(Object.keys(store.students).length, 1);
  assert.equal(Object.keys(store.progress[sk]).length, 8);
  assert.equal(store.monitor[sk].passedCount, 0);
  assert.equal(store.monitor[sk].ruleStatuses[1], 'Open');

  // Repeat login with varied casing/spacing matches existing student directly without confirmation prompt
  const repeat = executeAppsScriptAction(
    store,
    { action: 'login', name: 'MAYA   santos', section: '3 f' },
    { nowMs: DAY1_AFTERNOON_MANILA + 60_000 },
  );
  assert.equal(repeat.ok, true);
  if (!repeat.ok) return;
  const repeatData = repeat.data as {
    needsConfirmation: boolean;
    name: string;
    section: string;
  };
  assert.equal(repeatData.needsConfirmation, false);
  assert.equal(repeatData.name, 'Maya Santos');
  assert.equal(repeatData.section, '3F');
  assert.equal(Object.keys(store.students).length, 1);
});

test('Blocked student is denied login, getRuleStatus, and submitScore', () => {
  const store = createPreviewStore();
  const s = confirmAndLogin(store, 'Leo Reyes', '3F', DAY1_AFTERNOON_MANILA);
  const sk = getStudentKey('3F', 'Leo Reyes');

  store.students[sk].blocked = true;

  for (const body of [
    { action: 'login', name: 'Leo Reyes', section: '3F' },
    { action: 'getRuleStatus', sessionToken: s.sessionToken },
    {
      action: 'submitScore',
      sessionToken: s.sessionToken,
      ruleId: 1,
      answers: buildCorrectSubmission(1),
    },
  ]) {
    const res = executeAppsScriptAction(store, body, { nowMs: DAY1_AFTERNOON_MANILA + 10_000 });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.match(res.error, /blocked/i);
    }
  }
});

test('Allowed sections enforce Settings restrictions (no section access code)', () => {
  const store = createPreviewStore();
  store.settings.allowedSections = ['3F', '2F'];

  const badSection = executeAppsScriptAction(
    store,
    { action: 'login', name: 'Ana Cruz', section: '9Z' },
    { nowMs: DAY1_AFTERNOON_MANILA },
  );
  assert.equal(badSection.ok, false);
  if (!badSection.ok) {
    assert.equal(badSection.error, 'Section not found. Please check what you typed.');
  }

  const okRes = confirmAndLogin(store, 'Ana Cruz', ' 3 f ', DAY1_AFTERNOON_MANILA);
  assert.equal(okRes.section, '3F');
});

test('Automatic day-by-day progression: 7/10 fails (<8); 8/10 passes & unlocks Rule 2 at 12:00 AM next day', () => {
  const store = createPreviewStore();
  const student = confirmAndLogin(store, 'Juan Dela Cruz', '3F', DAY1_AFTERNOON_MANILA);
  const sk = getStudentKey('3F', 'Juan Dela Cruz');

  // Attempt 1: Fail (0/10)
  const fail1 = executeAppsScriptAction(
    store,
    {
      action: 'submitScore',
      sessionToken: student.sessionToken,
      ruleId: 1,
      answers: buildWrongSubmission(1),
    },
    { nowMs: DAY1_AFTERNOON_MANILA + 10_000 },
  );
  assert.equal(fail1.ok, true);
  if (fail1.ok) {
    const d = fail1.data as { passed: boolean; message: string; rules: RuleStatusItem[] };
    assert.equal(d.passed, false);
    assert.equal(d.message, 'Not yet passed. Review the rule and try again.');
    assert.equal(d.rules[1].locked, true);
    assert.equal(d.rules[1].lockReason, 'Pass Rule 1 first');
    assert.equal('score' in d, false);
    assert.equal('percentage' in d, false);
  }

  // Attempt 2: Fail threshold check (7/10 < passingScore 8)
  const rule1 = NOMENCLATURE_RULES[0];
  const key1 = SERVER_ANSWER_KEYS[1];
  const sevenOfTen = rule1.assessment.slice(0, 10).map((q, idx) => ({
    id: q.id,
    answer: idx < 7 ? key1[q.id] : q.options.find((opt) => opt !== key1[q.id]) ?? 'WRONG',
  }));
  const fail7 = executeAppsScriptAction(
    store,
    {
      action: 'submitScore',
      sessionToken: student.sessionToken,
      ruleId: 1,
      answers: sevenOfTen,
    },
    { nowMs: DAY1_AFTERNOON_MANILA + 18_000 },
  );
  assert.equal(fail7.ok, true);
  if (fail7.ok) {
    const d = fail7.data as { passed: boolean; rules: RuleStatusItem[] };
    assert.equal(d.passed, false);
    assert.equal(d.rules[1].locked, true);
    assert.equal(store.progress[sk][1].bestScore, 7);
    assert.equal(store.monitor[sk].ruleStatuses[1], 'In Progress (7/10)');
  }

  // Attempt 3: Pass (8/10 >= passingScore 8)
  const eightOfTen = rule1.assessment.slice(4, 14).map((q, idx) => ({
    id: q.id,
    answer: idx < 8 ? key1[q.id] : q.options.find((opt) => opt !== key1[q.id]) ?? 'WRONG',
  }));
  const pass1 = executeAppsScriptAction(
    store,
    {
      action: 'submitScore',
      sessionToken: student.sessionToken,
      ruleId: 1,
      answers: eightOfTen,
    },
    { nowMs: DAY1_AFTERNOON_MANILA + 25_000 },
  );
  assert.equal(pass1.ok, true);
  if (pass1.ok) {
    const d = pass1.data as { passed: boolean; message: string; rules: RuleStatusItem[] };
    assert.equal(d.passed, true);
    assert.equal(d.message, 'You passed! The next rule opens tomorrow at 12:00 AM.');
    assert.equal(d.rules[0].status, 'passed');
    assert.equal(d.rules[0].locked, false);
    assert.equal(d.rules[1].status, 'locked-next-day');
    assert.equal(d.rules[1].locked, true);
    assert.equal(d.rules[1].lockReason, 'Opens tomorrow at 12:00 AM');
    assert.equal(d.rules[1].opensOn, '2026-12-06');
    assert.equal(d.rules[1].opensAtMs, DAY2_MIDNIGHT_MANILA);
    assert.equal(store.progress[sk][1].bestScore, 8);
    assert.equal(store.monitor[sk].passedCount, 1);
    assert.equal(store.monitor[sk].totalAttempts, 3);
    assert.equal(store.monitor[sk].ruleStatuses[1], 'Passed (8/10)');
    assert.equal(store.monitor[sk].ruleStatuses[2], 'Opens 2026-12-06');
  }

  // At 23:59:59 Manila time -> Rule 2 still locked
  const beforeMidnight = executeAppsScriptAction(
    store,
    { action: 'getRuleStatus', sessionToken: student.sessionToken },
    { nowMs: DAY1_2359_MANILA },
  );
  assert.equal(beforeMidnight.ok, true);
  if (beforeMidnight.ok) {
    const rules = (beforeMidnight.data as { rules: RuleStatusItem[] }).rules;
    assert.equal(rules[1].locked, true);
    assert.equal(rules[1].status, 'locked-next-day');
  }

  // At 00:00:00 next day Manila time -> Rule 2 opens automatically!
  const atMidnight = executeAppsScriptAction(
    store,
    { action: 'getRuleStatus', sessionToken: student.sessionToken },
    { nowMs: DAY2_MIDNIGHT_MANILA },
  );
  assert.equal(atMidnight.ok, true);
  if (atMidnight.ok) {
    const rules = (atMidnight.data as { rules: RuleStatusItem[] }).rules;
    assert.equal(rules[0].status, 'passed');
    assert.equal(rules[1].locked, false);
    assert.equal(rules[1].status, 'unlocked');
    assert.equal(rules[2].locked, true);
    assert.equal(rules[2].lockReason, 'Pass Rule 2 first');
  }
});

test('Priority order: Student Override beats Rules section/ALL SECTIONS which beats AUTO', () => {
  const store = createPreviewStore();
  const s = confirmAndLogin(store, 'Carlo Mendoza', '3F', DAY1_AFTERNOON_MANILA);
  const sk = getStudentKey('3F', 'Carlo Mendoza');

  store.rulesByColumn['3F'][1] = 'LOCKED';
  store.rulesByColumn['3F'][4] = 'UNLOCKED';
  store.rulesByColumn['ALL SECTIONS'][6] = 'UNLOCKED';

  store.progress[sk][1].studentOverride = 'UNLOCKED';
  store.progress[sk][4].studentOverride = 'LOCKED';

  const statusRes = executeAppsScriptAction(
    store,
    { action: 'getRuleStatus', sessionToken: s.sessionToken },
    { nowMs: DAY1_AFTERNOON_MANILA },
  );
  assert.equal(statusRes.ok, true);
  if (!statusRes.ok) return;
  const rules = (statusRes.data as { rules: RuleStatusItem[] }).rules;

  assert.equal(rules[0].locked, false);
  assert.equal(rules[3].locked, true);
  assert.equal(rules[3].lockReason, 'Locked by your teacher.');
  assert.equal(rules[5].locked, true);
});

test('Attempt limits enforce "No attempts left. Please see your teacher." and unlimited setting works', () => {
  const store = createPreviewStore();
  store.settings.maxAttempts = 2;
  const s = confirmAndLogin(store, 'Bea Lim', '2F', DAY1_AFTERNOON_MANILA);

  const a1 = executeAppsScriptAction(
    store,
    { action: 'submitScore', sessionToken: s.sessionToken, ruleId: 1, answers: buildWrongSubmission(1) },
    { nowMs: DAY1_AFTERNOON_MANILA + 10_000 },
  );
  assert.equal(a1.ok, true);
  if (a1.ok) {
    assert.equal(
      (a1.data as { message: string }).message,
      'Not yet passed. Review the rule and try again.',
    );
  }

  const a2 = executeAppsScriptAction(
    store,
    { action: 'submitScore', sessionToken: s.sessionToken, ruleId: 1, answers: buildWrongSubmission(1) },
    { nowMs: DAY1_AFTERNOON_MANILA + 25_000 },
  );
  assert.equal(a2.ok, true);
  if (a2.ok) {
    assert.equal(
      (a2.data as { message: string }).message,
      'No attempts left. Please see your teacher.',
    );
  }

  const a3 = executeAppsScriptAction(
    store,
    { action: 'submitScore', sessionToken: s.sessionToken, ruleId: 1, answers: buildCorrectSubmission(1) },
    { nowMs: DAY1_AFTERNOON_MANILA + 40_000 },
  );
  assert.equal(a3.ok, false);
  if (!a3.ok) {
    assert.equal(a3.error, 'No attempts left. Please see your teacher.');
  }

  store.settings.unlimitedAttempts = true;
  const a4 = executeAppsScriptAction(
    store,
    { action: 'submitScore', sessionToken: s.sessionToken, ruleId: 1, answers: buildCorrectSubmission(1) },
    { nowMs: DAY1_AFTERNOON_MANILA + 55_000 },
  );
  assert.equal(a4.ok, true);
});

test('Abuse protection blocks fast submissions, rapid login bursts, and forged/expired tokens', () => {
  const store = createPreviewStore();
  const s = confirmAndLogin(store, 'Fast Student', '3F', DAY1_AFTERNOON_MANILA);
  const sk = getStudentKey('3F', 'Fast Student');

  const tooFast = executeAppsScriptAction(
    store,
    {
      action: 'submitScore',
      sessionToken: s.sessionToken,
      ruleId: 1,
      answers: buildCorrectSubmission(1),
    },
    { nowMs: DAY1_AFTERNOON_MANILA + MIN_ASSESSMENT_TIME_MS - 1000 },
  );
  assert.equal(tooFast.ok, false);
  if (!tooFast.ok) {
    assert.match(tooFast.error, /quickly/i);
  }

  const expiredToken = createSessionToken(store, sk, DAY1_AFTERNOON_MANILA, -1000);
  const expRes = executeAppsScriptAction(
    store,
    { action: 'getRuleStatus', sessionToken: expiredToken },
    { nowMs: DAY1_AFTERNOON_MANILA },
  );
  assert.equal(expRes.ok, false);

  const tamperedRes = executeAppsScriptAction(
    store,
    { action: 'getRuleStatus', sessionToken: `${s.sessionToken}tampered` },
    { nowMs: DAY1_AFTERNOON_MANILA },
  );
  assert.equal(tamperedRes.ok, false);

  for (let i = 1; i <= LOGIN_MAX_ATTEMPTS_PER_MINUTE; i++) {
    executeAppsScriptAction(
      store,
      { action: 'login', name: 'Spam Bot', section: '3F' },
      { nowMs: DAY1_AFTERNOON_MANILA + i },
    );
  }
  const blockedSpam = executeAppsScriptAction(
    store,
    { action: 'login', name: 'Spam Bot', section: '3F' },
    { nowMs: DAY1_AFTERNOON_MANILA + LOGIN_MAX_ATTEMPTS_PER_MINUTE + 1 },
  );
  assert.equal(blockedSpam.ok, false);
  if (!blockedSpam.ok) {
    assert.match(blockedSpam.error, /too many login attempts/i);
  }
});

test('Formula prefixes are neutralized in Sheets and server responses never leak scores', () => {
  const store = createPreviewStore();
  const safeStudent = confirmAndLogin(store, '=CMD("calc")', '3F', DAY1_AFTERNOON_MANILA);

  const sub = executeAppsScriptAction(
    store,
    {
      action: 'submitScore',
      sessionToken: safeStudent.sessionToken,
      ruleId: 1,
      answers: buildCorrectSubmission(1),
    },
    { nowMs: DAY1_AFTERNOON_MANILA + 10_000 },
  );
  assert.equal(sub.ok, true);
  assert.equal(store.scores[0].fullName.startsWith("'="), true);
  const json = JSON.stringify(sub);
  assert.equal(json.includes('"score"'), false);
  assert.equal(json.includes('"percentage"'), false);
});
