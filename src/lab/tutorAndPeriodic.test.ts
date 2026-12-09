import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PERIODIC_ELEMENTS, POLYATOMIC_COMPOUNDS, findElementByQuery } from './periodicData.ts';
import { askDrNomen } from './drNomenTutor.ts';
import { NOMENCLATURE_RULES } from './rulesData.ts';
import { LAB_STUDENTS } from './studentsData.ts';
import { ANION_CATALOG, CATION_CATALOG, combineSpecies } from './elementCombiner.ts';

describe('Periodic table and polyatomic data', () => {
  it('contains all 118 elements with unique atomic numbers 1 to 118', () => {
    assert.equal(PERIODIC_ELEMENTS.length, 118);
    const numbers = new Set(PERIODIC_ELEMENTS.map((el) => el.number));
    assert.equal(numbers.size, 118);
    for (let z = 1; z <= 118; z++) {
      assert.equal(numbers.has(z), true, `Missing atomic number ${z}`);
    }
  });

  it('finds elements by symbol, name, or atomic number', () => {
    assert.equal(findElementByQuery('Fe')?.name, 'Iron');
    assert.equal(findElementByQuery('oxygen')?.symbol, 'O');
    assert.equal(findElementByQuery('79')?.symbol, 'Au');
  });

  it('includes common polyatomic compounds with charges and examples', () => {
    assert.ok(POLYATOMIC_COMPOUNDS.length >= 14);
    const phosphate = POLYATOMIC_COMPOUNDS.find((p) => p.id === 'phosphate');
    assert.ok(phosphate);
    assert.equal(phosphate.ionFormula, 'PO4^3-');
    assert.equal(phosphate.exampleFormula, 'Mg3(PO4)2');
  });
});

describe('Dr. Nomen tutor Q&A engine', () => {
  it('answers formula lookups with accurate nomenclature and rule reference', () => {
    const reply = askDrNomen('How do you name Fe2O3?');
    assert.match(reply.answer, /iron \(III\) oxide/i);
    assert.equal(reply.relatedRuleId, 3);
    assert.equal(reply.formulaBadge, 'Fe2O3');
  });

  it('answers criss-cross ion combination queries and explains Rule 1 criss-cross', () => {
    const reply = askDrNomen('What forms from Mg2+ and PO4^3-?');
    assert.match(reply.answer, /Mg3\(PO4\)2/);
    assert.match(reply.answer, /magnesium phosphate/i);

    const ccReply = askDrNomen('How does the criss-cross method work?');
    assert.equal(ccReply.relatedRuleId, 1);
  });

  it('explains -ite vs -ate ternary acids', () => {
    const reply = askDrNomen('What is the difference between -ite and -ate?');
    assert.match(reply.answer, /-ous acid/i);
    assert.match(reply.answer, /-ic acid/i);
    assert.equal(reply.relatedRuleId, 8);
  });

  it('answers element and polyatomic queries', () => {
    const copper = askDrNomen('Tell me about copper');
    assert.match(copper.answer, /Cu/);
    assert.equal(copper.openPeriodicTable, true);

    const nitrate = askDrNomen('What is nitrate?');
    assert.match(nitrate.answer, /NO3-/);
    assert.equal(nitrate.openPeriodicTable, true);
  });
});

describe('10-item server-graded assessments and lesson structure for all rules', () => {
  it('ensures every rule 1-8 has 10 multiple-choice items with no answer keys in client data', () => {
    assert.equal(NOMENCLATURE_RULES.length, 8);
    assert.equal(NOMENCLATURE_RULES[0].id, 1);
    assert.match(NOMENCLATURE_RULES[0].title, /Criss-Cross/i);

    for (const rule of NOMENCLATURE_RULES) {
      assert.equal(rule.assessment.length, 14, `Rule ${rule.id} should have a 14-item pool`);
      assert.ok(
        rule.learningObjectives.length >= 2 && rule.learningObjectives.length <= 3,
        `Rule ${rule.id} should have 2-3 learning objectives`,
      );
      assert.ok(rule.introduction.length >= 60, `Rule ${rule.id} should have a clear introduction`);

      for (const item of rule.assessment) {
        assert.ok(item.prompt.length > 5);
        assert.equal(item.options.length, 4);
        assert.equal('correctIndex' in item, false);
        assert.equal('explanation' in item, false);
      }
    }
  });

  it('places Stock method first and provides comparison & Variable Metal Dual Nomenclature Guide on dual-method rules (3 and 7)', () => {
    for (const ruleId of [3, 7]) {
      const rule = NOMENCLATURE_RULES.find((r) => r.id === ruleId)!;
      assert.ok(rule.dualMethodHowToName, `Rule ${ruleId} should define dualMethodHowToName`);
      assert.ok(
        rule.howToName.indexOf('Stock') < rule.howToName.indexOf('Traditional'),
        `Rule ${ruleId} should list Stock before Traditional`,
      );
      assert.ok(rule.methodComparison, `Rule ${ruleId} should include methodComparison table`);

      const guide = rule.tables.find((t) => t.caption === 'Variable Metal Dual Nomenclature Guide');
      assert.ok(guide, `Rule ${ruleId} should include Variable Metal Dual Nomenclature Guide`);
      assert.deepEqual(guide.headers, [
        'Symbol',
        'Oxidation Numbers',
        'Stock Name (IUPAC)',
        'Traditional (Latin) Name',
      ]);
      const symbols = guide.rows.map((row) => row[0]);
      for (const expected of ['Cu', 'Fe', 'As', 'Co', 'Mn', 'Hg', 'Sn', 'Pb', 'Sb']) {
        assert.ok(symbols.includes(expected), `Missing ${expected} in guide for Rule ${ruleId}`);
      }
    }

    const r3Rows = NOMENCLATURE_RULES.find((r) => r.id === 3)!.methodComparison!.rows;
    const r7Rows = NOMENCLATURE_RULES.find((r) => r.id === 7)!.methodComparison!.rows;
    const allComparisonFormulas = [...r3Rows, ...r7Rows].map((r) => r.formula);
    for (const f of ['FeS', 'Fe2S3', 'HgO', 'Pb(NO3)2']) {
      assert.ok(allComparisonFormulas.includes(f), `Comparison tables should include ${f}`);
    }
  });
});

describe('Classroom students and H+ + H- combiner fix', () => {
  it('defines 4 seated students with unique IDs and valid focus rules', () => {
    assert.equal(LAB_STUDENTS.length, 4);
    const ids = new Set(LAB_STUDENTS.map((s) => s.id));
    assert.equal(ids.size, 4);
    for (const st of LAB_STUDENTS) {
      assert.ok(st.focusRuleId >= 1 && st.focusRuleId <= 8);
      assert.ok(st.name.length > 0 && st.studyTip.length > 10);
    }
  });

  it('combines H+ and H- cleanly as H2 hydrogen gas', () => {
    const hPlus = CATION_CATALOG.find((c) => c.id === 'H+');
    const hMinus = ANION_CATALOG.find((a) => a.id === 'H-');
    assert.ok(hPlus && hMinus);
    const res = combineSpecies(hPlus, hMinus);
    assert.equal(res.valid, true);
    assert.equal(res.formulaPlain, 'H2');
    assert.match(res.primaryName, /hydrogen gas/i);
  });
});
