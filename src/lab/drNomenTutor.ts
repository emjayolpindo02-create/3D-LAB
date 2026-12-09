import { ANION_CATALOG, CATION_CATALOG, combineSpecies } from './elementCombiner';
import {
  CATEGORY_LABELS,
  PERIODIC_ELEMENTS,
  POLYATOMIC_COMPOUNDS,
} from './periodicData';
import { NOMENCLATURE_RULES } from './rulesData';

export interface DrNomenReply {
  answer: string;
  formulaBadge?: string;
  relatedRuleId?: number;
  openPeriodicTable?: boolean;
}

export const DR_NOMEN_QUICK_QUESTIONS: string[] = [
  'How does the criss-cross method work?',
  'How do you name Fe2O3?',
  'What is the difference between -ite and -ate?',
  'How do I name H2SO4 and HNO2?',
  'Explain Stock vs. Traditional naming',
  'Tell me about Mg3(PO4)2',
];

interface IndexedFormula {
  formulaLower: string;
  formulaDisplay: string;
  primaryName: string;
  traditionalName?: string;
  ruleId: number;
  howToRead: string;
}

function buildFormulaIndex(): Map<string, IndexedFormula> {
  const map = new Map<string, IndexedFormula>();

  // 1. Index all pairwise combinations from CATION_CATALOG x ANION_CATALOG
  for (const cat of CATION_CATALOG) {
    for (const an of ANION_CATALOG) {
      const res = combineSpecies(cat, an);
      if (!res.valid) continue;
      const key = res.formulaPlain.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          formulaLower: key,
          formulaDisplay: res.formulaPlain,
          primaryName: res.primaryName,
          traditionalName: res.traditionalName,
          ruleId: res.ruleAppliedId,
          howToRead: res.howToRead,
        });
      }
    }
  }

  // 2. Index textbook examples & polyatomic compound examples explicitly
  for (const rule of NOMENCLATURE_RULES) {
    for (const ex of rule.examples) {
      const key = ex.formula.toLowerCase();
      map.set(key, {
        formulaLower: key,
        formulaDisplay: ex.formula,
        primaryName: ex.name,
        traditionalName: ex.altName,
        ruleId: rule.id,
        howToRead: rule.howToRead,
      });
    }
    for (const cx of rule.crissCrossExamples ?? []) {
      const key = cx.finalFormula.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          formulaLower: key,
          formulaDisplay: cx.finalFormula,
          primaryName: cx.name,
          ruleId: rule.id,
          howToRead: rule.howToRead,
        });
      }
    }
  }

  for (const poly of POLYATOMIC_COMPOUNDS) {
    const exKey = poly.exampleFormula.toLowerCase();
    if (!map.has(exKey)) {
      map.set(exKey, {
        formulaLower: exKey,
        formulaDisplay: poly.exampleFormula,
        primaryName: poly.exampleName,
        ruleId: 6,
        howToRead: `Say "${poly.exampleName}". ${poly.notes}`,
      });
    }
    if (poly.acidFormula && poly.acidName) {
      const acidKey = poly.acidFormula.toLowerCase();
      if (!map.has(acidKey)) {
        map.set(acidKey, {
          formulaLower: acidKey,
          formulaDisplay: poly.acidFormula,
          primaryName: poly.acidName,
          ruleId: 8,
          howToRead: `Say "${poly.acidName}".`,
        });
      }
    }
  }

  // Explicit binary & common textbook classics
  const extras: IndexedFormula[] = [
    {
      formulaLower: 'h2o',
      formulaDisplay: 'H2O',
      primaryName: 'water',
      ruleId: 8,
      howToRead: 'Read as "water" — neutral substance that does NOT follow acid naming.',
    },
    {
      formulaLower: 'nacl',
      formulaDisplay: 'NaCl',
      primaryName: 'sodium chloride',
      ruleId: 2,
      howToRead: 'Say "sodium chloride" (Rule 2: fixed +1 metal + nonmetal "-ide").',
    },
    {
      formulaLower: 'hcl',
      formulaDisplay: 'HCl',
      primaryName: 'hydrochloric acid',
      ruleId: 5,
      howToRead: 'Say "hydrochloric acid" (Rule 5: binary acid hydro- + chloric + acid).',
    },
    {
      formulaLower: 'co',
      formulaDisplay: 'CO',
      primaryName: 'carbon monoxide',
      ruleId: 4,
      howToRead: 'Say "carbon monoxide" (Rule 4: Greek prefix mon- for 1 oxygen).',
    },
    {
      formulaLower: 'co2',
      formulaDisplay: 'CO2',
      primaryName: 'carbon dioxide',
      ruleId: 4,
      howToRead: 'Say "carbon dioxide" (Rule 4: Greek prefix di- for 2 oxygens).',
    },
  ];
  for (const item of extras) {
    map.set(item.formulaLower, item);
  }

  return map;
}

const FORMULA_INDEX = buildFormulaIndex();

export function askDrNomen(question: string): DrNomenReply {
  const raw = question.trim();
  if (!raw) {
    return {
      answer:
        'Hello! I am Dr. Nomen. Ask me about any chemical formula (like Fe2O3, Mg3(PO4)2, H2SO4), an element from the periodic table, a polyatomic ion, or any of Rules 1 to 8!',
    };
  }

  const lower = raw.toLowerCase();

  // 1. Check for ion-combination questions (e.g., "Fe3+ and O2-" or "Mg2+ + PO4^3-")
  const foundCation = CATION_CATALOG.find((c) => {
    const plain = `${c.symbol}${Math.abs(c.charge) > 1 ? Math.abs(c.charge) : ''}+`.toLowerCase();
    const caret = `${c.symbol}^${Math.abs(c.charge)}+`.toLowerCase();
    return lower.includes(plain) || lower.includes(caret);
  });
  const foundAnion = ANION_CATALOG.find((a) => {
    const plain = `${a.symbol}${Math.abs(a.charge) > 1 ? Math.abs(a.charge) : ''}-`.toLowerCase();
    const caret = `${a.symbol}^${Math.abs(a.charge)}-`.toLowerCase();
    return lower.includes(plain) || lower.includes(caret);
  });

  if (foundCation && foundAnion) {
    const combined = combineSpecies(foundCation, foundAnion);
    if (combined.valid) {
      const trad = combined.traditionalName ? ` (or traditional: ${combined.traditionalName})` : '';
      return {
        answer: `Combining ${foundCation.displayName} (+${foundCation.charge}) and ${foundAnion.displayName} (${foundAnion.charge}) using the criss-cross method gives ${combined.formulaPlain}. By ${combined.ruleAppliedTitle}, it is named ${combined.primaryName}${trad}. ${combined.howToRead}`,
        formulaBadge: combined.formulaPlain,
        relatedRuleId: combined.ruleAppliedId,
      };
    }
  }

  // 2. Check for specific chemical formula tokens in the question
  const candidateTokens = raw.match(/[A-Za-z0-9()]+/g) ?? [];
  for (const tok of candidateTokens) {
    const match = FORMULA_INDEX.get(tok.toLowerCase());
    // Skip ordinary English words that happen not to be formulas; require at least 1 digit OR known short formula
    if (match && (/\d/.test(tok) || /^(?:co|hf|hi|hcl|hbr|nacl|zns|feo|hgo|cuo|naf|kcl|naoh)$/i.test(tok))) {
      const tradPart = match.traditionalName
        ? ` Traditional name: ${match.traditionalName}.`
        : '';
      return {
        answer: `${match.formulaDisplay} is named ${match.primaryName}.${tradPart} This follows Rule ${match.ruleId}. ${match.howToRead}`,
        formulaBadge: match.formulaDisplay,
        relatedRuleId: match.ruleId,
      };
    }
  }

  // 3. Direct Rule #1-8 request
  const ruleMatch = lower.match(/\brule\s*#?\s*([1-8])\b/);
  if (ruleMatch) {
    const id = Number(ruleMatch[1]);
    const rule = NOMENCLATURE_RULES.find((r) => r.id === id);
    if (rule) {
      return {
        answer: `Rule ${rule.id} (${rule.title}): ${rule.howToName} How to read: ${rule.howToRead}`,
        relatedRuleId: rule.id,
      };
    }
  }

  // 4. Concept keywords
  if (lower.includes('criss') || lower.includes('cross') || lower.includes('formula')) {
    return {
      answer:
        'Rule 1 (Criss-Cross Method): (1) Write the cation (+) then anion (−); (2) Swap oxidation numbers down as subscripts (omit 1, and wrap polyatomic ions in parentheses if subscript > 1); (3) Reduce subscripts to the lowest whole-number ratio without changing digits inside a polyatomic ion!',
      relatedRuleId: 1,
    };
  }

  if (lower.includes('-ite') || lower.includes('-ate') || lower.includes('ite') && lower.includes('ate')) {
    return {
      answer:
        'In polyatomic oxyanions, "-ite" has fewer oxygen atoms (like NO2- nitrite, SO3^2- sulfite) and "-ate" has more oxygen atoms (like NO3- nitrate, SO4^2- sulfate). When paired with H+ as ternary acids (Rule 8), "-ite" becomes "-ous acid" (nitrous acid, HNO2) and "-ate" becomes "-ic acid" (sulfuric acid, H2SO4)!',
      relatedRuleId: 8,
    };
  }

  if (lower.includes('stock') || lower.includes('traditional') || lower.includes('latin') || lower.includes('roman') || lower.includes('-ous') || lower.includes('-ic')) {
    return {
      answer:
        'For metals with variable oxidation numbers (Rules 3 & 7): IUPAC/Stock uses the English name + Roman numeral in parentheses (e.g., Fe2O3 = iron (III) oxide). Traditional uses the Latin stem ending in "-ous" for the lower oxidation state and "-ic" for the higher state (e.g., ferrous +2 vs. ferric +3, cuprous +1 vs. cupric +2, plumbous +2 vs. plumbic +4).',
      relatedRuleId: 3,
    };
  }

  if (lower.includes('prefix') || lower.includes('greek') || lower.includes('nonmetal') || lower.includes('covalent')) {
    return {
      answer:
        'For Nonmetal + Nonmetal compounds (Rule 4), convert subscripts into Greek prefixes: mono- (1, omitted on first element), di- (2), tri- (3), tetra- (4), penta- (5), hexa- (6), hepta- (7), octa- (8), nona- (9), deca- (10). End the second element with "-ide" (e.g., N2O5 = dinitrogen pentoxide).',
      relatedRuleId: 4,
    };
  }

  if (lower.includes('binary acid') || lower.includes('hydro') || lower.includes('halogen')) {
    return {
      answer:
        'Rule 5 (Binary Acids: Hydrogen + Halogen): Write "hydro-" + halogen stem ending in "-ic" + "acid". Examples: HF = hydrofluoric acid, HCl = hydrochloric acid, HBr = hydrobromic acid, HI = hydroiodic acid.',
      relatedRuleId: 5,
    };
  }

  if (lower.includes('ternary') || lower.includes('acid')) {
    return {
      answer:
        'Binary acids (Rule 5: H + halogen) start with "hydro-" and end in "-ic acid" (like HCl = hydrochloric acid). Ternary acids (Rule 8: H + polyatomic ion) drop "hydro-" and change "-ite" -> "-ous acid" or "-ate" -> "-ic acid" (like HNO2 = nitrous acid, H2SO4 = sulfuric acid). Note: H2O is neutral water!',
      relatedRuleId: 8,
    };
  }

  if (lower.includes('water') || lower.includes('neutral')) {
    return {
      answer:
        'Special exception in Rule 8: H2O is simply named "water". It is a neutral substance and does NOT follow acid naming rules.',
      formulaBadge: 'H2O',
      relatedRuleId: 8,
    };
  }

  if (lower.includes('periodic')) {
    return {
      answer:
        'You can open the Modern Periodic Table from the Menu or by tapping the Periodic Table chart on the front-left wall! It shows all 118 elements with oxidation states plus our Polyatomic Ions & Compounds guide.',
      openPeriodicTable: true,
    };
  }

  // 5. Polyatomic ion lookup by name or ion formula
  const polyMatch = POLYATOMIC_COMPOUNDS.find(
    (p) =>
      lower.includes(p.ionName.toLowerCase()) ||
      lower.includes(p.ionFormula.toLowerCase()) ||
      (p.acidName && lower.includes(p.acidName.toLowerCase())),
  );
  if (polyMatch) {
    const acidInfo =
      polyMatch.acidFormula && polyMatch.acidName
        ? ` With H+, it forms ${polyMatch.acidFormula} (${polyMatch.acidName}).`
        : '';
    return {
      answer: `The polyatomic ion ${polyMatch.ionName} (${polyMatch.ionFormula}) carries a ${polyMatch.charge} charge. Example compound: ${polyMatch.exampleFormula} (${polyMatch.exampleName}).${acidInfo} ${polyMatch.notes}`,
      formulaBadge: polyMatch.ionFormula,
      relatedRuleId: 6,
      openPeriodicTable: true,
    };
  }

  // 6. Periodic element lookup by name or atomic number (or symbol if exact word)
  const wordTokens: string[] = lower.match(/\b[a-z0-9]+\b/g) ?? [];
  const elementMatch =
    PERIODIC_ELEMENTS.find((el) => wordTokens.includes(el.name.toLowerCase())) ??
    PERIODIC_ELEMENTS.find((el) => wordTokens.includes(el.symbol.toLowerCase()) && el.symbol.length >= 2) ??
    (() => {
      const numMatch = lower.match(/(?:element|number|#)\s*(\d{1,3})\b/);
      if (numMatch) {
        const n = Number(numMatch[1]);
        return PERIODIC_ELEMENTS.find((el) => el.number === n);
      }
      return undefined;
    })();

  if (elementMatch) {
    return {
      answer: `${elementMatch.name} (${elementMatch.symbol}, atomic #${elementMatch.number}, mass ${elementMatch.mass}) is in the ${CATEGORY_LABELS[elementMatch.category]} group with common oxidation state(s): ${elementMatch.oxidationStates}. Nomenclature tip: ${elementMatch.nomenclatureNote}`,
      formulaBadge: elementMatch.symbol,
      openPeriodicTable: true,
    };
  }

  // 7. Helpful fallback
  return {
    answer:
      'Great question! Try asking me about a specific formula (like "Fe2O3", "Mg3(PO4)2", "N2O5", or "H2SO4"), an ion pair (like "Fe3+ and O2-"), an element (like "copper" or "chlorine"), a polyatomic ion (like "phosphate" or "nitrate"), or any of Rules 1 to 8.',
  };
}
