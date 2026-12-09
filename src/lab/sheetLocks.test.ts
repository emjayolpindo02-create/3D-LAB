import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultLockSheetRows,
  LOCK_SHEET_HEADERS,
  parseRuleLocksFromSheetValues,
  parseSheetLockCell,
  resolveStudentRuleLocks,
  serializeLockRowsForSheet,
} from './sheetLocks';
import {
  createInitialProgression,
  getRuleAccessInfo,
  recordRulePassed,
  recordRuleScore,
} from './progression';

test('parseSheetLockCell recognizes lock, unlock, pass, and auto synonyms', () => {
  assert.equal(parseSheetLockCell('UNLOCKED'), 'unlocked');
  assert.equal(parseSheetLockCell('open'), 'unlocked');
  assert.equal(parseSheetLockCell('TRUE'), 'unlocked');
  assert.equal(parseSheetLockCell('LOCKED'), 'locked');
  assert.equal(parseSheetLockCell('closed'), 'locked');
  assert.equal(parseSheetLockCell('FALSE'), 'locked');
  assert.equal(parseSheetLockCell('PASSED'), 'passed');
  assert.equal(parseSheetLockCell('done'), 'passed');
  assert.equal(parseSheetLockCell(''), 'auto');
  assert.equal(parseSheetLockCell('AUTO'), 'auto');
  assert.equal(parseSheetLockCell('unknown_value'), null);
});

test('parseRuleLocksFromSheetValues parses header columns and per-student rule overrides', () => {
  const values: string[][] = [
    [...LOCK_SHEET_HEADERS],
    [
      'DEFAULT',
      'All Students',
      'UNLOCKED',
      'AUTO',
      'LOCKED',
      'AUTO',
      'AUTO',
      'AUTO',
      'AUTO',
      'AUTO',
      'Default policy',
    ],
    [
      'ana.santos@school.edu',
      'Ana Santos',
      'PASSED',
      'UNLOCKED',
      'UNLOCKED',
      'LOCKED',
      'AUTO',
      'AUTO',
      'AUTO',
      'AUTO',
      'Retake Rule 2 & 3',
    ],
  ];

  const rows = parseRuleLocksFromSheetValues(values);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].studentKey, 'DEFAULT');
  assert.equal(rows[0].overrides[1], 'unlocked');
  assert.equal(rows[0].overrides[3], 'locked');

  assert.equal(rows[1].studentKey, 'ana.santos@school.edu');
  assert.equal(rows[1].studentName, 'Ana Santos');
  assert.equal(rows[1].overrides[1], 'passed');
  assert.equal(rows[1].overrides[2], 'unlocked');
  assert.equal(rows[1].overrides[3], 'unlocked');
  assert.equal(rows[1].overrides[4], 'locked');
  assert.equal(rows[1].notes, 'Retake Rule 2 & 3');
});

test('resolveStudentRuleLocks matches email/ID case-insensitively, then name, then DEFAULT', () => {
  const rows = parseRuleLocksFromSheetValues([
    [...LOCK_SHEET_HEADERS],
    ['DEFAULT', 'All Students', 'UNLOCKED', 'LOCKED', 'AUTO', 'AUTO', 'AUTO', 'AUTO', 'AUTO', 'AUTO', ''],
    ['STU-104', 'Marco Reyes', 'PASSED', 'UNLOCKED', 'UNLOCKED', 'LOCKED', 'AUTO', 'AUTO', 'AUTO', 'AUTO', ''],
    ['elena@lab.edu', 'Elena Cruz', 'UNLOCKED', 'AUTO', 'AUTO', 'AUTO', 'AUTO', 'AUTO', 'AUTO', 'AUTO', ''],
  ]);

  // Match by ID (case-insensitive)
  const byId = resolveStudentRuleLocks(rows, 'stu-104', '');
  assert.equal(byId.usedDefault, false);
  assert.equal(byId.matchedRow?.studentName, 'Marco Reyes');
  assert.equal(byId.overrides[3], 'unlocked');
  assert.equal(byId.overrides[4], 'locked');

  // Match by Name when ID differs or is empty
  const byName = resolveStudentRuleLocks(rows, '', 'elena cruz');
  assert.equal(byName.usedDefault, false);
  assert.equal(byName.matchedRow?.studentKey, 'elena@lab.edu');
  assert.equal(byName.overrides[1], 'unlocked');

  // Fallback to DEFAULT
  const fallback = resolveStudentRuleLocks(rows, 'newstudent@lab.edu', 'New Student');
  assert.equal(fallback.usedDefault, true);
  assert.equal(fallback.matchedRow?.studentKey, 'DEFAULT');
  assert.equal(fallback.overrides[2], 'locked');
});

test('serializeLockRowsForSheet round-trips through parseRuleLocksFromSheetValues', () => {
  const starter = buildDefaultLockSheetRows('student01@school.edu', 'Student One');
  starter[1].overrides[2] = 'unlocked';
  starter[1].overrides[3] = 'locked';

  const sheetValues = serializeLockRowsForSheet(starter);
  const reparsed = parseRuleLocksFromSheetValues(sheetValues);

  assert.equal(reparsed.length, 2);
  assert.equal(reparsed[1].studentKey, 'student01@school.edu');
  assert.equal(reparsed[1].overrides[2], 'unlocked');
  assert.equal(reparsed[1].overrides[3], 'locked');
});

test('getRuleAccessInfo and recordRuleScore respect Google Sheet overrides', () => {
  const now = new Date(2026, 4, 10, 14, 0, 0);
  const state = createInitialProgression();
  const overrides = {
    1: 'locked' as const,
    2: 'unlocked' as const,
    3: 'passed' as const,
  };

  const r1 = getRuleAccessInfo(1, state, now, overrides);
  assert.equal(r1.status, 'locked-sheet');
  assert.equal(r1.canOpen, false);
  assert.equal(r1.controlledBySheet, true);

  // Rule 2 is normally locked-previous, but sheet unlocked it for this student
  const r2 = getRuleAccessInfo(2, state, now, overrides);
  assert.equal(r2.status, 'unlocked');
  assert.equal(r2.canOpen, true);
  assert.equal(r2.controlledBySheet, true);

  // Rule 3 is marked passed by the sheet
  const r3 = getRuleAccessInfo(3, state, now, overrides);
  assert.equal(r3.status, 'passed');
  assert.equal(r3.canOpen, true);

  // Cannot record score for sheet-locked Rule 1
  const afterLockedAttempt = recordRuleScore(state, 1, 9, 10, true, now, overrides);
  assert.equal(afterLockedAttempt.ruleScores?.[1], undefined);

  // Can record score for sheet-unlocked Rule 2
  const afterR2 = recordRuleScore(state, 2, 8, 10, true, now, overrides);
  assert.equal(afterR2.ruleScores?.[2]?.score, 8);
  assert.equal(afterR2.passedRules[2], '2026-05-10');

  // recordRulePassed ignores locked-sheet rules
  const afterPassAttempt = recordRulePassed(state, 1, now, overrides);
  assert.equal(afterPassAttempt.passedRules[1], undefined);
});
