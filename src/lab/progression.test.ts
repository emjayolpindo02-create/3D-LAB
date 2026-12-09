import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialProgression,
  getNextLocalDateKey,
  getRuleAccessInfo,
  recordRulePassed,
  toLocalDateKey,
} from './progression.ts';

test('initial state unlocks only Rule 1 and locks Rules 2-8 behind previous rule', () => {
  const state = createInitialProgression();
  const day1 = new Date(2026, 10, 27, 10, 0, 0);

  const r1 = getRuleAccessInfo(1, state, day1);
  assert.equal(r1.status, 'unlocked');
  assert.equal(r1.canOpen, true);

  for (let id = 2; id <= 8; id++) {
    const r = getRuleAccessInfo(id, state, day1);
    assert.equal(r.status, 'locked-previous');
    assert.equal(r.canOpen, false);
  }
});

test('passing Rule 1 keeps Rule 2 locked for the rest of the same day and unlocks it the next day', () => {
  const day1Morning = new Date(2026, 10, 27, 9, 0, 0);
  const day1Night = new Date(2026, 10, 27, 23, 55, 0);
  const day2Morning = new Date(2026, 10, 28, 0, 1, 0);

  let state = createInitialProgression();
  state = recordRulePassed(state, 1, day1Morning);

  assert.equal(getRuleAccessInfo(1, state, day1Night).status, 'passed');

  // Same calendar day -> still locked waiting for next day
  const r2SameDay = getRuleAccessInfo(2, state, day1Night);
  assert.equal(r2SameDay.status, 'locked-next-day');
  assert.equal(r2SameDay.canOpen, false);
  assert.equal(r2SameDay.unlockDate, getNextLocalDateKey(toLocalDateKey(day1Morning)));

  // Next calendar day -> Rule 2 unlocks, Rule 3 still locked-previous
  const r2NextDay = getRuleAccessInfo(2, state, day2Morning);
  assert.equal(r2NextDay.status, 'unlocked');
  assert.equal(r2NextDay.canOpen, true);

  const r3NextDay = getRuleAccessInfo(3, state, day2Morning);
  assert.equal(r3NextDay.status, 'locked-previous');
  assert.equal(r3NextDay.canOpen, false);
});

test('locked rule cannot be recorded as passed early', () => {
  const day1 = new Date(2026, 10, 27, 12, 0, 0);
  let state = createInitialProgression();
  state = recordRulePassed(state, 1, day1);
  const attempted = recordRulePassed(state, 2, day1);
  assert.equal(attempted.passedRules[2], undefined);
});
