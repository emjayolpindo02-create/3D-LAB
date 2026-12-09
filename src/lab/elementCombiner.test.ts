import test from 'node:test';
import assert from 'node:assert/strict';
import { ANION_CATALOG, CATION_CATALOG, combineSpecies } from './elementCombiner.ts';

function getCation(id: string) {
  const found = CATION_CATALOG.find((c) => c.id === id);
  if (!found) throw new Error(`Missing cation ${id}`);
  return found;
}

function getAnion(id: string) {
  const found = ANION_CATALOG.find((a) => a.id === id);
  if (!found) throw new Error(`Missing anion ${id}`);
  return found;
}

test('Rule 2 fixed metal + nonmetal combines and names ZnS and Li2O', () => {
  const znS = combineSpecies(getCation('Zn2+'), getAnion('S2-'));
  assert.equal(znS.formulaPlain, 'ZnS');
  assert.equal(znS.primaryName, 'zinc sulfide');
  assert.equal(znS.ruleAppliedId, 2);

  const li2O = combineSpecies(getCation('Li+'), getAnion('O2-'));
  assert.equal(li2O.formulaPlain, 'Li2O');
  assert.equal(li2O.primaryName, 'lithium oxide');
});

test('Rule 3 variable metal + nonmetal returns Stock and traditional names', () => {
  const fe2O3 = combineSpecies(getCation('Fe3+'), getAnion('O2-'));
  assert.equal(fe2O3.formulaPlain, 'Fe2O3');
  assert.equal(fe2O3.primaryName, 'iron (III) oxide');
  assert.equal(fe2O3.traditionalName, 'ferric oxide');
  assert.equal(fe2O3.ruleAppliedId, 3);
});

test('Rule 4 nonmetal + nonmetal uses Greek prefixes and elides vowels cleanly', () => {
  const co2 = combineSpecies(getCation('C4+'), getAnion('O2-'));
  assert.equal(co2.formulaPlain, 'CO2');
  assert.equal(co2.primaryName, 'carbon dioxide');
  assert.equal(co2.ruleAppliedId, 4);

  const n2o5 = combineSpecies(getCation('N5+'), getAnion('O2-'));
  assert.equal(n2o5.formulaPlain, 'N2O5');
  assert.equal(n2o5.primaryName, 'dinitrogen pentoxide');
});

test('Rules 5-8 cover binary acids, polyatomic salts, ternary acids, and H2O exception', () => {
  const hf = combineSpecies(getCation('H+'), getAnion('F-'));
  assert.equal(hf.formulaPlain, 'HF');
  assert.equal(hf.primaryName, 'hydrofluoric acid');
  assert.equal(hf.ruleAppliedId, 5);

  const mgPo4 = combineSpecies(getCation('Mg2+'), getAnion('PO4^3-'));
  assert.equal(mgPo4.formulaPlain, 'Mg3(PO4)2');
  assert.equal(mgPo4.primaryName, 'magnesium phosphate');
  assert.equal(mgPo4.ruleAppliedId, 6);

  const pbNo3 = combineSpecies(getCation('Pb4+'), getAnion('NO3-'));
  assert.equal(pbNo3.formulaPlain, 'Pb(NO3)4');
  assert.equal(pbNo3.primaryName, 'lead (IV) nitrate');
  assert.equal(pbNo3.traditionalName, 'plumbic nitrate');
  assert.equal(pbNo3.ruleAppliedId, 7);

  const h2so4 = combineSpecies(getCation('H+'), getAnion('SO4^2-'));
  assert.equal(h2so4.formulaPlain, 'H2SO4');
  assert.equal(h2so4.primaryName, 'sulfuric acid');
  assert.equal(h2so4.ruleAppliedId, 8);

  const water = combineSpecies(getCation('H+'), getAnion('O2-'));
  assert.equal(water.formulaPlain, 'H2O');
  assert.equal(water.primaryName, 'water');
});
