import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialProgression, recordRuleScore } from './progression';
import {
  buildScoreCsv,
  buildScoreSheetRows,
  formatSheetRange,
  parseSpreadsheetId,
} from './scoreExport';

test('parseSpreadsheetId extracts ID from full Google Sheets URL and raw IDs', () => {
  assert.equal(
    parseSpreadsheetId(
      'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0',
    ),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
  );
  assert.equal(
    parseSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
  );
  assert.equal(parseSpreadsheetId('invalid'), null);
  assert.equal(parseSpreadsheetId(''), null);
});

test('formatSheetRange escapes single quotes in tab names without hardcoding Sheet1', () => {
  assert.equal(formatSheetRange('I-LAB Scores'), "'I-LAB Scores'!A1");
  assert.equal(formatSheetRange("Chem'26 Scores", 'B2'), "'Chem''26 Scores'!B2");
});

test('recordRuleScore tracks attempt scores and unlocks progression on pass', () => {
  const day1 = new Date(2026, 10, 28, 10, 0, 0);
  let state = createInitialProgression();

  // Attempt with failing score (5/10) still records score without passing Rule 1
  state = recordRuleScore(state, 1, 5, 10, false, day1);
  assert.equal(state.ruleScores?.[1]?.score, 5);
  assert.equal(state.ruleScores?.[1]?.passed, false);
  assert.equal(state.passedRules[1], undefined);

  // Passing attempt (9/10) updates score and records passed date
  state = recordRuleScore(state, 1, 9, 10, true, day1);
  assert.equal(state.ruleScores?.[1]?.score, 9);
  assert.equal(state.ruleScores?.[1]?.passed, true);
  assert.equal(state.passedRules[1], '2026-11-28');

  // Cannot record score for locked Rule 2 on same day
  const unchanged = recordRuleScore(state, 2, 10, 10, true, day1);
  assert.equal(unchanged.ruleScores?.[2], undefined);
});

test('buildScoreSheetRows and buildScoreCsv format student scores cleanly', () => {
  const day1 = new Date(2026, 10, 28, 10, 30, 0);
  let state = createInitialProgression();
  state = recordRuleScore(state, 1, 8, 10, true, day1);

  const rows = buildScoreSheetRows({
    studentName: 'Maya Santos',
    studentEmailOrSection: 'maya@school.edu',
    progression: state,
    now: day1,
  });

  assert.equal(rows.length, 1);
  assert.equal(rows[0][1], 'Maya Santos');
  assert.equal(rows[0][3], 'Rule 1');
  assert.equal(rows[0][5], 8);
  assert.equal(rows[0][6], 10);
  assert.equal(rows[0][7], '80%');
  assert.equal(rows[0][8], 'Passed');
  assert.equal(rows[0][9], '1 / 8');

  const csv = buildScoreCsv({
    studentName: 'Maya, Santos',
    studentEmailOrSection: 'maya@school.edu',
    progression: state,
    now: day1,
  });
  assert.ok(csv.includes('"Maya, Santos"'));
  assert.ok(csv.includes('Rule 1'));
});
