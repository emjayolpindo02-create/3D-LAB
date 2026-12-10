import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultRuleStatusList,
  normalizeRuleStatusList,
  normalizeRuleStatusPayload,
} from './appsScriptClient';

test('buildDefaultRuleStatusList returns 8 rules with only Rule 1 unlocked', () => {
  const rules = buildDefaultRuleStatusList('3F');
  assert.equal(rules.length, 8);
  assert.equal(rules[0].ruleId, 1);
  assert.equal(rules[0].locked, false);
  assert.equal(rules[0].section, '3F');
  assert.equal(rules[1].locked, true);
  assert.equal(rules[7].ruleId, 8);
});

test('normalizeRuleStatusList recovers cleanly when server omits rules or sends non-array', () => {
  const fromUndefined = normalizeRuleStatusList(undefined, '3F');
  assert.equal(fromUndefined.length, 8);
  assert.equal(fromUndefined[0].locked, false);
  assert.equal(fromUndefined[1].locked, true);

  const fromPartial = normalizeRuleStatusList(
    [{ ruleId: 1, passed: true, status: 'passed', locked: false }],
    '3F',
  );
  assert.equal(fromPartial.length, 8);
  assert.equal(fromPartial[0].passed, true);
  assert.equal(fromPartial[0].status, 'passed');
  assert.equal(fromPartial[1].locked, true);
});

test('normalizeRuleStatusPayload handles missing rules, variant keys, and non-object inputs', () => {
  const empty = normalizeRuleStatusPayload(null, 'Maya Santos', '3F');
  assert.equal(empty.name, 'Maya Santos');
  assert.equal(empty.section, '3F');
  assert.equal(Array.isArray(empty.rules), true);
  assert.equal(empty.rules.length, 8);

  const missingRules = normalizeRuleStatusPayload({
    name: 'Maya Santos',
    section: '3F',
    serverNowMs: 1700000000000,
  });
  assert.equal(missingRules.rules.length, 8);
  assert.equal(missingRules.rules.find((r) => r.ruleId === 1)?.locked, false);

  const legacyStatuses = normalizeRuleStatusPayload({
    name: 'Maya Santos',
    section: '3F',
    statuses: [{ ruleId: 2, locked: false, status: 'unlocked' }],
  });
  assert.equal(legacyStatuses.rules.find((r) => r.ruleId === 2)?.locked, false);
});
