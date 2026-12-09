import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterVariableMetalElements,
  HOW_TO_TELL_CLUES,
  ROOT_NAME_NOTE_TEXT,
  SHORT_METHOD_RULE_TEXT,
  synthesizeTryItCompound,
  TRY_IT_ANIONS,
  VARIABLE_METAL_ELEMENTS,
  VARIABLE_METAL_GUIDE_FORMULAS,
  VARIABLE_METAL_ROWS,
} from './dualNomenclatureData';

test('Variable Metal Dual Nomenclature Guide defines 9 elements and 18 ordered Stock-first rows', () => {
  assert.equal(VARIABLE_METAL_ELEMENTS.length, 9);
  assert.equal(VARIABLE_METAL_ROWS.length, 18);
  assert.equal(VARIABLE_METAL_GUIDE_FORMULAS.length, 18);

  const expectedOrder = [
    ['Copper', 'Cu', '+1', 'copper (I)', 'cuprous', 'Cu2O'],
    ['Copper', 'Cu', '+2', 'copper (II)', 'cupric', 'CuO'],
    ['Iron', 'Fe', '+2', 'iron (II)', 'ferrous', 'FeS'],
    ['Iron', 'Fe', '+3', 'iron (III)', 'ferric', 'Fe2S3'],
    ['Cobalt', 'Co', '+2', 'cobalt (II)', 'cobaltous', 'CoCl2'],
    ['Cobalt', 'Co', '+3', 'cobalt (III)', 'cobaltic', 'CoCl3'],
    ['Manganese', 'Mn', '+2', 'manganese (II)', 'manganous', 'MnO'],
    ['Manganese', 'Mn', '+3', 'manganese (III)', 'manganic', 'Mn2O3'],
    ['Mercury', 'Hg', '+1', 'mercury (I)', 'mercurous', 'Hg2O'],
    ['Mercury', 'Hg', '+2', 'mercury (II)', 'mercuric', 'HgO'],
    ['Tin', 'Sn', '+2', 'tin (II)', 'stannous', 'SnCl2'],
    ['Tin', 'Sn', '+4', 'tin (IV)', 'stannic', 'SnCl4'],
    ['Lead', 'Pb', '+2', 'lead (II)', 'plumbous', 'Pb(NO3)2'],
    ['Lead', 'Pb', '+4', 'lead (IV)', 'plumbic', 'Pb(NO3)4'],
    ['Arsenic', 'As', '+3', 'arsenic (III)', 'arsenous', 'As2O3'],
    ['Arsenic', 'As', '+5', 'arsenic (V)', 'arsenic', 'As2O5'],
    ['Antimony', 'Sb', '+3', 'antimony (III)', 'antimonous', 'Sb2O3'],
    ['Antimony', 'Sb', '+5', 'antimony (V)', 'antimonic', 'Sb2O5'],
  ] as const;

  VARIABLE_METAL_ROWS.forEach((row, idx) => {
    const [elName, symbol, oxLabel, stockName, traditionalName, exampleFormula] = expectedOrder[idx];
    assert.equal(row.elementName, elName);
    assert.equal(row.symbol, symbol);
    assert.equal(row.oxidationLabel, oxLabel);
    assert.equal(row.stockName, stockName);
    assert.equal(row.traditionalName, traditionalName);
    assert.equal(row.exampleFormula, exampleFormula);
  });

  assert.equal(HOW_TO_TELL_CLUES.length, 4);
  assert.match(SHORT_METHOD_RULE_TEXT, /Stock = Roman numeral/);
  assert.match(ROOT_NAME_NOTE_TEXT, /Cu = cuprum.*Fe = ferrum.*Sn = stannum.*Pb = plumbum/);
});

test('filterVariableMetalElements matches element names, symbols, and Latin roots case-insensitively', () => {
  assert.equal(filterVariableMetalElements('').length, 9);
  assert.equal(filterVariableMetalElements('pb').map((e) => e.symbol).join(','), 'Pb');
  assert.equal(filterVariableMetalElements('mercury').map((e) => e.symbol).join(','), 'Hg');
  assert.equal(filterVariableMetalElements('ferrum').map((e) => e.symbol).join(','), 'Fe');
  assert.equal(filterVariableMetalElements('xyz').length, 0);
});

import { PART2_WORKED_EXAMPLE_FORMULAS } from './stepByStepData';

test('Interactive Try It builder computes correct formulas, Stock-first names, and never reuses guide or Part 2 example compounds', () => {
  const guideSet = new Set([...VARIABLE_METAL_GUIDE_FORMULAS, ...PART2_WORKED_EXAMPLE_FORMULAS]);

  for (const el of VARIABLE_METAL_ELEMENTS) {
    for (const state of el.states) {
      for (const anion of TRY_IT_ANIONS) {
        const res = synthesizeTryItCompound(el.symbol, state.oxidationNumber, anion.id);
        assert.ok(res, `Failed Try It synthesis for ${el.symbol} +${state.oxidationNumber} + ${anion.id}`);
        assert.equal(
          guideSet.has(res.formulaPlain),
          false,
          `Try It formula ${res.formulaPlain} must NOT duplicate any of the guide or step-by-step lesson examples`,
        );
      }
    }
  }

  const pbOx = synthesizeTryItCompound('Pb', 4, 'C2O4^2-');
  assert.ok(pbOx);
  assert.equal(pbOx.formulaPlain, 'Pb(C2O4)2');
  assert.equal(pbOx.stockCompoundName, 'lead (IV) oxalate');
  assert.equal(pbOx.traditionalCompoundName, 'plumbic oxalate');
  assert.equal(pbOx.ruleId, 7);

  const feBr = synthesizeTryItCompound('Fe', 2, 'Br-');
  assert.ok(feBr);
  assert.equal(feBr.formulaPlain, 'FeBr2');
  assert.equal(feBr.stockCompoundName, 'iron (II) bromide');
  assert.equal(feBr.traditionalCompoundName, 'ferrous bromide');
  assert.equal(feBr.ruleId, 3);
});
