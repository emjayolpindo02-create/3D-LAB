import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GENERAL_TOPICS,
  getPortalStepForProgress,
  LAB_PORTAL_STEPS,
  NOMENCLATURE_PROPONENTS,
  SUBTOPIC_MODULES,
} from './homeTopicsData';

test('General topics include overview, IUPAC, and why standardized naming matters', () => {
  assert.equal(GENERAL_TOPICS.length, 3);
  const combined = GENERAL_TOPICS.map((t) => `${t.title} ${t.summary}`).join(' ');
  assert.match(combined, /chemical nomenclature/i);
  assert.match(combined, /IUPAC/);
  assert.match(combined, /standardized naming/i);
});

test('Proponents include Guyton de Morveau, Lavoisier, Berzelius, 1892 Geneva Congress, and IUPAC', () => {
  const namesAndYears = NOMENCLATURE_PROPONENTS.map((p) => `${p.year} ${p.name}`).join(' | ');
  assert.match(namesAndYears, /Guyton de Morveau/i);
  assert.match(namesAndYears, /Lavoisier/i);
  assert.match(namesAndYears, /Berzelius/i);
  assert.match(namesAndYears, /1892.*Geneva Congress/i);
  assert.match(namesAndYears, /IUPAC/i);
});

test('Subtopics include all 7 requested chemistry nomenclature domains', () => {
  assert.equal(SUBTOPIC_MODULES.length, 7);
  const titles = SUBTOPIC_MODULES.map((s) => s.title.toLowerCase());
  assert.ok(titles.some((t) => t.includes('binary ionic')));
  assert.ok(titles.some((t) => t.includes('covalent')));
  assert.ok(titles.some((t) => t.includes('polyatomic')));
  assert.ok(titles.some((t) => t.includes('acids') && t.includes('bases')));
  assert.ok(titles.some((t) => t.includes('organic alkanes')));
  assert.ok(titles.some((t) => t.includes('functional groups')));
  assert.ok(titles.some((t) => t.includes('common vs. systematic')));
});

test('Portal loading steps include "Loading periodic table…" and map progress monotonically', () => {
  assert.ok(LAB_PORTAL_STEPS.some((s) => s.message === 'Loading periodic table…'));
  assert.equal(getPortalStepForProgress(0).message, 'Opening laboratory portal…');
  assert.equal(getPortalStepForProgress(30).message, 'Loading periodic table…');
  assert.equal(getPortalStepForProgress(100).message, 'Entering Virtual Laboratory…');
});
