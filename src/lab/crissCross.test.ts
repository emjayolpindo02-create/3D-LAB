import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCrissCross, isPolyatomicIon, tokensToPlainString } from './crissCross';

test('polyatomic ion detection handles monatomic vs polyatomic ions accurately', () => {
  assert.equal(isPolyatomicIon('Na'), false);
  assert.equal(isPolyatomicIon('Fe'), false);
  assert.equal(isPolyatomicIon('Cl'), false);
  assert.equal(isPolyatomicIon('NO3'), true);
  assert.equal(isPolyatomicIon('PO4'), true);
  assert.equal(isPolyatomicIon('OH'), true);
  assert.equal(isPolyatomicIon('NH4'), true);
});

test('criss-cross omits subscript 1 and handles monatomic binary salts', () => {
  const naf = computeCrissCross({ cationSymbol: 'Na', cationCharge: 1, anionSymbol: 'F', anionCharge: 1 });
  assert.equal(naf.valid, true);
  assert.equal(tokensToPlainString(naf.finalFormulaTokens), 'NaF');

  const fe2o3 = computeCrissCross({ cationSymbol: 'Fe', cationCharge: 3, anionSymbol: 'O', anionCharge: 2 });
  assert.equal(tokensToPlainString(fe2o3.finalFormulaTokens), 'Fe2O3');
});

test('criss-cross wraps polyatomic ions in parentheses only when subscript > 1', () => {
  const kno3 = computeCrissCross({ cationSymbol: 'K', cationCharge: 1, anionSymbol: 'NO3', anionCharge: 1 });
  assert.equal(tokensToPlainString(kno3.finalFormulaTokens), 'KNO3');

  const mg3po42 = computeCrissCross({ cationSymbol: 'Mg', cationCharge: 2, anionSymbol: 'PO4', anionCharge: 3 });
  assert.equal(tokensToPlainString(mg3po42.finalFormulaTokens), 'Mg3(PO4)2');
});

test('criss-cross reduces subscripts to lowest ratio without altering inner polyatomic subscripts', () => {
  const so3 = computeCrissCross({ cationSymbol: 'S', cationCharge: 6, anionSymbol: 'O', anionCharge: 2 });
  assert.equal(so3.wasReduced, true);
  assert.equal(tokensToPlainString(so3.rawFormulaTokens), 'S2O6');
  assert.equal(tokensToPlainString(so3.finalFormulaTokens), 'SO3');

  const ca2sio4 = computeCrissCross({ cationSymbol: 'Ca', cationCharge: 2, anionSymbol: 'SiO4', anionCharge: 4 });
  assert.equal(ca2sio4.wasReduced, true);
  assert.equal(tokensToPlainString(ca2sio4.rawFormulaTokens), 'Ca4(SiO4)2');
  assert.equal(tokensToPlainString(ca2sio4.finalFormulaTokens), 'Ca2SiO4');
});
