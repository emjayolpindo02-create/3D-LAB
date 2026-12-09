import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStudentLevel,
  getCurrentUnlockedRule,
  getPassedRuleCount,
  getProfessorMessages,
} from './lobbyState';
import { RuleStatusItem } from './appsScriptClient';
import { NOMENCLATURE_RULES } from './rulesData';

function makeStatusMap(
  passedIds: number[],
  unlockedIds: number[],
): Record<number, RuleStatusItem> {
  const map: Record<number, RuleStatusItem> = {};
  for (const r of NOMENCLATURE_RULES) {
    const passed = passedIds.includes(r.id);
    const unlocked = unlockedIds.includes(r.id);
    map[r.id] = {
      ruleId: r.id,
      ruleName: r.title,
      section: '3F',
      status: passed ? 'passed' : unlocked ? 'unlocked' : 'locked-previous',
      locked: !unlocked,
      passed,
      lockReason: unlocked ? '' : `Pass Rule ${r.id - 1} first`,
      opensOn: null,
      opensAtMs: null,
      attemptsUsed: passed ? 1 : 0,
      maxAttempts: 3,
      unlimitedAttempts: false,
    };
  }
  return map;
}

test('computeStudentLevel returns rules passed + 1 clamped from 1 to 9', () => {
  assert.equal(computeStudentLevel(0), 1);
  assert.equal(computeStudentLevel(3), 4);
  assert.equal(computeStudentLevel(8), 9);
});

test('getCurrentUnlockedRule picks the next unpassed unlocked rule for the NEW badge', () => {
  const freshMap = makeStatusMap([], [1]);
  assert.equal(getCurrentUnlockedRule(freshMap, true).id, 1);

  const midMap = makeStatusMap([1, 2], [1, 2, 3]);
  assert.equal(getPassedRuleCount(midMap), 2);
  assert.equal(getCurrentUnlockedRule(midMap, true).id, 3);

  const completedMap = makeStatusMap([1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(getCurrentUnlockedRule(completedMap, true).id, 8);
});

test('getProfessorMessages adapts greeting to student name and rule progress', () => {
  const rule3 = NOMENCLATURE_RULES.find((r) => r.id === 3)!;
  const msgs0 = getProfessorMessages('Maya Santos', 0, NOMENCLATURE_RULES[0]);
  assert.match(msgs0[0], /Welcome, Maya Santos! Ready to name some compounds\?/);

  const msgs2 = getProfessorMessages('Maya Santos', 2, rule3);
  assert.match(msgs2[0], /2 of 8 rules/);
  assert.match(msgs2[0], /Rule 3/);

  const msgs8 = getProfessorMessages('Maya Santos', 8, NOMENCLATURE_RULES[7]);
  assert.match(msgs8[0], /all 8 of 8 rules/i);
});
