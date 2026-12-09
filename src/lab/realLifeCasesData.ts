export interface RealLifeCase {
  id: number;
  title: string;
  actor: string;
  formula?: string;
  secondaryFormula?: string;
  story: string;
  question: string;
  answerFromDrNomen: string;
  relatedSubtopics: number[];
  iconEmoji: string;
  accentBg: string;
  accentBorder: string;
}

export interface WaterTreatmentCompound {
  name: string;
  alternateName?: string;
  formula: string;
  role: string;
  howItWorks: string;
}

export const REAL_LIFE_CASES: RealLifeCase[] = [
  {
    id: 1,
    title: 'The Farmer',
    actor: 'Farm Fertilizer Bag',
    formula: 'KCl',
    story:
      'A farmer checks a bag of crop fertilizer at the supply store. The label reads "potassium chloride," so he needs to verify the chemical formula before mixing it for his fields.',
    question: 'What is the chemical formula of potassium chloride, and why does the exact name matter?',
    answerFromDrNomen:
      'Its formula is KCl (potassium +1 and chloride -1). Reading the exact name matters because using the wrong potassium salt or wrong compound can burn roots and harm crops instead of helping them grow.',
    relatedSubtopics: [2, 6],
    iconEmoji: '🌾',
    accentBg: '#d9f7ea',
    accentBorder: '#7fdcb8',
  },
  {
    id: 2,
    title: 'The Water Plant',
    actor: 'Drinking Water & Wastewater Facility',
    formula: 'Al2(SO4)3',
    secondaryFormula: 'Ca(OH)2',
    story:
      'At a municipal water treatment plant, workers add aluminum sulfate (Al2(SO4)3) to make tiny suspended dirt particles clump together and sink, and calcium hydroxide (Ca(OH)2) to adjust pH and treat wastewater.',
    question: 'Why must water plant operators read chemical names on labels and delivery slips accurately?',
    answerFromDrNomen:
      'Because Al2(SO4)3 (coagulant) and Ca(OH)2 (pH adjuster) perform completely different jobs in water treatment—misreading a polyatomic name or delivery slip could ruin a batch of drinking water.',
    relatedSubtopics: [1, 6],
    iconEmoji: '💧',
    accentBg: '#e8f6ff',
    accentBorder: '#8fd3ff',
  },
  {
    id: 3,
    title: 'The Pharmacy & Iron Supplements',
    actor: 'Community Pharmacy',
    formula: 'FeSO4',
    story:
      'A pharmacist stocks dietary iron tablets used to treat anemia. The bottle states "iron (II) sulfate" (ferrous sulfate, FeSO4), never iron (III) sulfate.',
    question: 'Why is the Roman numeral (II) or the "-ous" ending so important on iron medicine bottles?',
    answerFromDrNomen:
      'Iron (II) sulfate (ferrous sulfate, FeSO4) and iron (III) sulfate (ferric sulfate, Fe2(SO4)3) are two different substances with different absorption and safety in the body—the Roman numeral is essential medical information, not decoration.',
    relatedSubtopics: [3, 7],
    iconEmoji: '💊',
    accentBg: '#fff0f0',
    accentBorder: '#ffb3b3',
  },
  {
    id: 4,
    title: 'Poisonous Look-Alikes',
    actor: 'Chemical Safety Cabinet',
    formula: 'HgCl2',
    secondaryFormula: 'Hg2Cl2',
    story:
      'Two white powders sit in a chemical catalog: mercury (I) chloride (mercurous chloride) and mercury (II) chloride (mercuric chloride). Their names look almost identical at a quick glance.',
    question: 'How does one Roman numeral change the danger level between these two mercury compounds?',
    answerFromDrNomen:
      'Mercury (II) chloride (HgCl2, mercuric chloride) is far more water-soluble and dangerously toxic than mercury (I) chloride (Hg2Cl2, mercurous chloride). A single Roman numeral or -ous/-ic ending completely changes the hazard level.',
    relatedSubtopics: [3, 7],
    iconEmoji: '⚠️',
    accentBg: '#fff6df',
    accentBorder: '#ffd45e',
  },
  {
    id: 5,
    title: 'Food Labels',
    actor: 'Grocery Store Pantry',
    formula: 'NaNO2',
    secondaryFormula: 'NaNO3',
    story:
      'Reading an ingredient list on cured meats and preserved foods, you spot sodium nitrite (NaNO2) on one package and sodium nitrate (NaNO3) on another.',
    question: 'Why are "-ite" and "-ate" never interchangeable on food labels?',
    answerFromDrNomen:
      'Sodium nitrite (NaNO2, with two oxygens) and sodium nitrate (NaNO3, with three oxygens) are distinct additives with different safe-limit rules. Just changing "-ite" to "-ate" changes the ion and its chemistry.',
    relatedSubtopics: [6],
    iconEmoji: '🥫',
    accentBg: '#e6dcff',
    accentBorder: '#c5b4f7',
  },
  {
    id: 6,
    title: 'Cleaning Products',
    actor: 'Home Utility Closet',
    formula: 'NaClO',
    secondaryFormula: 'NH3',
    story:
      'Household bleach contains sodium hypochlorite (NaClO), while many glass and floor cleaners contain ammonia (NH3).',
    question: 'How does reading chemical names on household cleaners protect your family?',
    answerFromDrNomen:
      'Mixing sodium hypochlorite bleach with ammonia-based cleaners triggers a chemical reaction that releases toxic chloramine gas. Reading the chemical names on labels keeps people safe.',
    relatedSubtopics: [4, 5, 6],
    iconEmoji: '🧴',
    accentBg: '#e8f6ff',
    accentBorder: '#8fd3ff',
  },
  {
    id: 7,
    title: 'The Science Teacher',
    actor: 'School Chemistry Stockroom',
    formula: 'H2SO4',
    story:
      'Before a class experiment, a science teacher and lab technician prepare reagent bottles, safety data sheets, and student test papers.',
    question: 'Why must teachers and lab technicians double-check every chemical name and formula?',
    answerFromDrNomen:
      'Because a single typo—like writing sulfite instead of sulfate, or missing a Roman numeral—can cause students to mix up chemicals, read wrong safety warnings, or trigger unsafe reactions in the lab.',
    relatedSubtopics: [1, 3, 4, 5, 7, 8],
    iconEmoji: '👩‍🏫',
    accentBg: '#d9f7ea',
    accentBorder: '#7fdcb8',
  },
  {
    id: 8,
    title: 'Labels at Home',
    actor: 'Everyday Household Items',
    formula: 'NaCl',
    secondaryFormula: 'H2SO4',
    story:
      'Look around your house: kitchen table salt is sodium chloride (NaCl), cavity-fighting toothpaste uses sodium fluoride (NaF), stomach antacids contain calcium carbonate (CaCO3), and car batteries hold sulfuric acid (H2SO4).',
    question: 'How often do you encounter systematic chemical names outside chemistry class?',
    answerFromDrNomen:
      'Every single day! Table salt (NaCl), fluoride toothpaste (NaF), antacid tablets (CaCO3), and car battery acid (H2SO4) all follow the exact IUPAC nomenclature rules you are learning right now.',
    relatedSubtopics: [2, 6, 8],
    iconEmoji: '🏠',
    accentBg: '#fff6df',
    accentBorder: '#ffd45e',
  },
];

export const WATER_TREATMENT_ENRICHMENT: WaterTreatmentCompound[] = [
  {
    name: 'aluminum sulfate',
    alternateName: 'alum',
    formula: 'Al2(SO4)3',
    role: 'Primary Coagulant',
    howItWorks:
      'Dissolves in raw river or reservoir water and forms sticky aluminum hydroxide flocs that clump tiny suspended dirt particles together so they sink and filter out cleanly.',
  },
  {
    name: 'iron (III) chloride',
    alternateName: 'ferric chloride',
    formula: 'FeCl3',
    role: 'Coagulant & Phosphorus Remover',
    howItWorks:
      'Widely used in drinking water and municipal wastewater plants to bind fine cloudy solids, organic matter, and excess phosphates so effluent leaves crystal clear.',
  },
  {
    name: 'calcium hydroxide',
    alternateName: 'slaked lime',
    formula: 'Ca(OH)2',
    role: 'pH Adjuster & Water Softener',
    howItWorks:
      'Neutralizes acidic wastewater, raises pH safely before coagulation, and precipitates calcium and magnesium hardness ions as insoluble solids.',
  },
  {
    name: 'sodium carbonate',
    alternateName: 'soda ash',
    formula: 'Na2CO3',
    role: 'Alkalinity Booster & Softener',
    howItWorks:
      'Restores carbonate alkalinity during purification, keeps pipes from corroding in acidic water, and removes non-carbonate water hardness.',
  },
];

export function getRealLifeCasesForSubtopic(ruleId: number): RealLifeCase[] {
  return REAL_LIFE_CASES.filter((c) => c.relatedSubtopics.includes(ruleId));
}
