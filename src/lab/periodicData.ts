export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export interface PeriodicElement {
  number: number;
  symbol: string;
  name: string;
  mass: string;
  category: ElementCategory;
  /** Visual grid row 1..9 (rows 8-9 are lanthanides and actinides) */
  row: number;
  /** Visual grid col 1..18 */
  col: number;
  oxidationStates: string;
  nomenclatureNote: string;
}

export interface PolyatomicCompoundEntry {
  id: string;
  ionFormula: string;
  ionName: string;
  charge: string;
  acidFormula?: string;
  acidName?: string;
  exampleFormula: string;
  exampleName: string;
  notes: string;
}

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali Metals',
  'alkaline-earth': 'Alkaline Earth Metals',
  'transition-metal': 'Transition Metals',
  'post-transition': 'Post-Transition Metals',
  metalloid: 'Metalloids',
  nonmetal: 'Reactive Nonmetals',
  halogen: 'Halogens',
  'noble-gas': 'Noble Gases',
  lanthanide: 'Lanthanides',
  actinide: 'Actinides',
};

type CompactElementTuple = [
  number,
  string,
  string,
  string,
  ElementCategory,
  number,
  number,
  string,
  string,
];

const RAW_ELEMENTS: CompactElementTuple[] = [
  [1, 'H', 'Hydrogen', '1.008', 'nonmetal', 1, 1, '+1, -1', 'Forms binary acids (Rule 5), ternary acids (Rule 8), hydrides (-1), or H2O (water).'],
  [2, 'He', 'Helium', '4.0026', 'noble-gas', 1, 18, '0', 'Inert noble gas; full valence shell, rarely forms compounds.'],

  [3, 'Li', 'Lithium', '6.94', 'alkali-metal', 2, 1, '+1', 'Fixed +1 metal (Rules 2 & 6); no Roman numeral needed (e.g., Li2O).'],
  [4, 'Be', 'Beryllium', '9.0122', 'alkaline-earth', 2, 2, '+2', 'Fixed +2 alkaline earth metal (Rules 2 & 6).'],
  [5, 'B', 'Boron', '10.81', 'metalloid', 2, 13, '+3', 'Metalloid forming covalent compounds and borates.'],
  [6, 'C', 'Carbon', '12.011', 'nonmetal', 2, 14, '+4, -4, +2', 'Nonmetal forming carbides (-4), CO/CO2 (Rule 4), carbonates & oxalates.'],
  [7, 'N', 'Nitrogen', '14.007', 'nonmetal', 2, 15, '-3, +3, +5', 'Forms nitrides (-3), nitrogen oxides (Rule 4), ammonium (NH4+), nitrites & nitrates.'],
  [8, 'O', 'Oxygen', '15.999', 'nonmetal', 2, 16, '-2', 'Forms oxides (-2) across Rules 2–4 and oxyanions (Rule 6–8).'],
  [9, 'F', 'Fluorine', '18.998', 'halogen', 2, 17, '-1', 'Halogen forming fluorides (-1) and hydrofluoric acid (HF, Rule 5).'],
  [10, 'Ne', 'Neon', '20.180', 'noble-gas', 2, 18, '0', 'Inert noble gas; does not form stable ionic compounds.'],

  [11, 'Na', 'Sodium', '22.990', 'alkali-metal', 3, 1, '+1', 'Fixed +1 alkali metal (Rules 2 & 6); Latin name natrium.'],
  [12, 'Mg', 'Magnesium', '24.305', 'alkaline-earth', 3, 2, '+2', 'Fixed +2 metal (Rules 2 & 6); e.g., Mg3(PO4)2.'],
  [13, 'Al', 'Aluminum', '26.982', 'post-transition', 3, 13, '+3', 'Fixed +3 metal (Rules 2 & 6); no Roman numeral needed.'],
  [14, 'Si', 'Silicon', '28.085', 'metalloid', 3, 14, '+4, -4', 'Metalloid forming silicates (SiO4^4-) and covalent dioxides.'],
  [15, 'P', 'Phosphorus', '30.974', 'nonmetal', 3, 15, '-3, +3, +5', 'Forms phosphides (-3), P2O5 (Rule 4), and phosphates (PO4^3-).'],
  [16, 'S', 'Sulfur', '32.06', 'nonmetal', 3, 16, '-2, +4, +6', 'Forms sulfides (-2), SO2/SO3 (Rule 4), sulfites (SO3^2-) & sulfates (SO4^2-).'],
  [17, 'Cl', 'Chlorine', '35.45', 'halogen', 3, 17, '-1, +1, +3, +5, +7', 'Halogen forming chlorides (-1), HCl (Rule 5), and chlorate oxyanions.'],
  [18, 'Ar', 'Argon', '39.948', 'noble-gas', 3, 18, '0', 'Inert noble gas; zero oxidation state in standard conditions.'],

  [19, 'K', 'Potassium', '39.098', 'alkali-metal', 4, 1, '+1', 'Fixed +1 alkali metal (Rules 2 & 6); Latin name kalium.'],
  [20, 'Ca', 'Calcium', '40.078', 'alkaline-earth', 4, 2, '+2', 'Fixed +2 metal (Rules 2 & 6); e.g., Ca3(PO4)2, Ca2SiO4.'],
  [21, 'Sc', 'Scandium', '44.956', 'transition-metal', 4, 3, '+3', 'Transition metal typically +3 in ionic compounds.'],
  [22, 'Ti', 'Titanium', '47.867', 'transition-metal', 4, 4, '+2, +3, +4', 'Variable oxidation transition metal; uses Stock Roman numerals (Rules 3 & 7).'],
  [23, 'V', 'Vanadium', '50.942', 'transition-metal', 4, 5, '+2, +3, +4, +5', 'Variable oxidation transition metal; uses Stock Roman numerals (Rules 3 & 7).'],
  [24, 'Cr', 'Chromium', '51.996', 'transition-metal', 4, 6, '+2, +3, +6', 'Variable metal (+2/+3) and central atom in chromate/dichromate polyatomic ions.'],
  [25, 'Mn', 'Manganese', '54.938', 'transition-metal', 4, 7, '+2, +3, +4, +7', 'Variable oxidation metal (Rules 3 & 7: +2, +3); also forms permanganate (MnO4-).'],
  [26, 'Fe', 'Iron', '55.845', 'transition-metal', 4, 8, '+2, +3', 'Variable metal (Rules 3 & 7): ferrous (+2) / ferric (+3), iron (II) / iron (III).'],
  [27, 'Co', 'Cobalt', '58.933', 'transition-metal', 4, 9, '+2, +3', 'Variable oxidation metal (Rules 3 & 7): uses Stock Roman numerals (II) / (III).'],
  [28, 'Ni', 'Nickel', '58.693', 'transition-metal', 4, 10, '+2, +3', 'Transition metal commonly +2 (nickel (II)) in salts.'],
  [29, 'Cu', 'Copper', '63.546', 'transition-metal', 4, 11, '+1, +2', 'Variable metal (Rules 3 & 7): Latin cuprum -> cuprous (+1) / cupric (+2).'],
  [30, 'Zn', 'Zinc', '65.38', 'transition-metal', 4, 12, '+2', 'Fixed +2 metal (Rules 2 & 6); e.g., ZnS = zinc sulfide (no Roman numeral).'],
  [31, 'Ga', 'Gallium', '69.723', 'post-transition', 4, 13, '+3', 'Post-transition metal forming +3 cations.'],
  [32, 'Ge', 'Germanium', '72.630', 'metalloid', 4, 14, '+4, +2', 'Metalloid forming covalent halides and oxides.'],
  [33, 'As', 'Arsenic', '74.922', 'metalloid', 4, 15, '+3, +5, -3', 'Variable oxidation element (+3, +5 in Rules 3 & 7); uses Stock Roman numerals.'],
  [34, 'Se', 'Selenium', '78.971', 'nonmetal', 4, 16, '-2, +4, +6', 'Nonmetal forming selenides (-2) and selenate oxyanions.'],
  [35, 'Br', 'Bromine', '79.904', 'halogen', 4, 17, '-1, +1, +5', 'Halogen forming bromides (-1) and hydrobromic acid (HBr, Rule 5).'],
  [36, 'Kr', 'Krypton', '83.798', 'noble-gas', 4, 18, '0, +2', 'Noble gas; inert under standard conditions.'],

  [37, 'Rb', 'Rubidium', '85.468', 'alkali-metal', 5, 1, '+1', 'Fixed +1 alkali metal (Rules 2 & 6).'],
  [38, 'Sr', 'Strontium', '87.62', 'alkaline-earth', 5, 2, '+2', 'Fixed +2 alkaline earth metal (Rules 2 & 6).'],
  [39, 'Y', 'Yttrium', '88.906', 'transition-metal', 5, 3, '+3', 'Transition metal forming +3 ions.'],
  [40, 'Zr', 'Zirconium', '91.224', 'transition-metal', 5, 4, '+4', 'Transition metal commonly +4 in oxides and salts.'],
  [41, 'Nb', 'Niobium', '92.906', 'transition-metal', 5, 5, '+5, +3', 'Variable oxidation transition metal; uses Stock Roman numerals.'],
  [42, 'Mo', 'Molybdenum', '95.95', 'transition-metal', 5, 6, '+4, +6', 'Variable transition metal; forms molybdates (MoO4^2-).'],
  [43, 'Tc', 'Technetium', '(98)', 'transition-metal', 5, 7, '+4, +7', 'Synthetic radioactive transition metal.'],
  [44, 'Ru', 'Ruthenium', '101.07', 'transition-metal', 5, 8, '+3, +4', 'Variable oxidation platinum-group transition metal.'],
  [45, 'Rh', 'Rhodium', '102.91', 'transition-metal', 5, 9, '+3', 'Transition metal commonly +3 in salts.'],
  [46, 'Pd', 'Palladium', '106.42', 'transition-metal', 5, 10, '+2, +4', 'Variable oxidation metal; uses Stock Roman numerals.'],
  [47, 'Ag', 'Silver', '107.87', 'transition-metal', 5, 11, '+1', 'Fixed +1 metal (Rules 2 & 6); e.g., AgCl = silver chloride.'],
  [48, 'Cd', 'Cadmium', '112.41', 'transition-metal', 5, 12, '+2', 'Fixed +2 metal (Rules 2 & 6).'],
  [49, 'In', 'Indium', '114.82', 'post-transition', 5, 13, '+3', 'Post-transition metal commonly +3.'],
  [50, 'Sn', 'Tin', '118.71', 'post-transition', 5, 14, '+2, +4', 'Variable metal (Rules 3 & 7): Latin stannum -> stannous (+2) / stannic (+4).'],
  [51, 'Sb', 'Antimony', '121.76', 'metalloid', 5, 15, '+3, +5, -3', 'Variable oxidation element (+3, +5 in Rules 3 & 7); uses Stock Roman numerals.'],
  [52, 'Te', 'Tellurium', '127.60', 'metalloid', 5, 16, '-2, +4, +6', 'Metalloid forming tellurides (-2) and tellurates.'],
  [53, 'I', 'Iodine', '126.90', 'halogen', 5, 17, '-1, +1, +5, +7', 'Halogen forming iodides (-1), HI (Rule 5), iodite (IO2-) & iodate (IO3-).'],
  [54, 'Xe', 'Xenon', '131.29', 'noble-gas', 5, 18, '0, +2, +4, +6', 'Noble gas; forms fluorides only under extreme conditions.'],

  [55, 'Cs', 'Cesium', '132.91', 'alkali-metal', 6, 1, '+1', 'Fixed +1 alkali metal (Rules 2 & 6).'],
  [56, 'Ba', 'Barium', '137.33', 'alkaline-earth', 6, 2, '+2', 'Fixed +2 alkaline earth metal (Rules 2 & 6).'],
  [57, 'La', 'Lanthanum', '138.91', 'lanthanide', 8, 4, '+3', 'First lanthanide; forms +3 cations.'],
  [58, 'Ce', 'Cerium', '140.12', 'lanthanide', 8, 5, '+3, +4', 'Lanthanide with +3 and +4 oxidation states.'],
  [59, 'Pr', 'Praseodymium', '140.91', 'lanthanide', 8, 6, '+3', 'Lanthanide metal commonly +3.'],
  [60, 'Nd', 'Neodymium', '144.24', 'lanthanide', 8, 7, '+3', 'Lanthanide metal commonly +3.'],
  [61, 'Pm', 'Promethium', '(145)', 'lanthanide', 8, 8, '+3', 'Radioactive lanthanide forming +3 ions.'],
  [62, 'Sm', 'Samarium', '150.36', 'lanthanide', 8, 9, '+3, +2', 'Lanthanide metal (+3, +2).'],
  [63, 'Eu', 'Europium', '151.96', 'lanthanide', 8, 10, '+3, +2', 'Lanthanide metal (+3, +2).'],
  [64, 'Gd', 'Gadolinium', '157.25', 'lanthanide', 8, 11, '+3', 'Lanthanide metal commonly +3.'],
  [65, 'Tb', 'Terbium', '158.93', 'lanthanide', 8, 12, '+3', 'Lanthanide metal commonly +3.'],
  [66, 'Dy', 'Dysprosium', '162.50', 'lanthanide', 8, 13, '+3', 'Lanthanide metal commonly +3.'],
  [67, 'Ho', 'Holmium', '164.93', 'lanthanide', 8, 14, '+3', 'Lanthanide metal commonly +3.'],
  [68, 'Er', 'Erbium', '167.26', 'lanthanide', 8, 15, '+3', 'Lanthanide metal commonly +3.'],
  [69, 'Tm', 'Thulium', '168.93', 'lanthanide', 8, 16, '+3', 'Lanthanide metal commonly +3.'],
  [70, 'Yb', 'Ytterbium', '173.05', 'lanthanide', 8, 17, '+3, +2', 'Lanthanide metal (+3, +2).'],
  [71, 'Lu', 'Lutetium', '174.97', 'lanthanide', 8, 18, '+3', 'Final lanthanide forming +3 cations.'],
  [72, 'Hf', 'Hafnium', '178.49', 'transition-metal', 6, 4, '+4', 'Transition metal commonly +4.'],
  [73, 'Ta', 'Tantalum', '180.95', 'transition-metal', 6, 5, '+5', 'Transition metal commonly +5.'],
  [74, 'W', 'Tungsten', '183.84', 'transition-metal', 6, 6, '+4, +6', 'Variable transition metal; Latin wolfram.'],
  [75, 'Re', 'Rhenium', '186.21', 'transition-metal', 6, 7, '+4, +7', 'Variable oxidation transition metal.'],
  [76, 'Os', 'Osmium', '190.23', 'transition-metal', 6, 8, '+4, +8', 'Dense transition metal with variable oxidation states.'],
  [77, 'Ir', 'Iridium', '192.22', 'transition-metal', 6, 9, '+3, +4', 'Variable oxidation transition metal.'],
  [78, 'Pt', 'Platinum', '195.08', 'transition-metal', 6, 10, '+2, +4', 'Variable oxidation metal; uses Stock Roman numerals.'],
  [79, 'Au', 'Gold', '196.97', 'transition-metal', 6, 11, '+1, +3', 'Variable metal; Latin aurum (aurous +1 / auric +3).'],
  [80, 'Hg', 'Mercury', '200.59', 'transition-metal', 6, 12, '+1, +2', 'Variable metal (Rules 3 & 7): mercurous (+1) / mercuric (+2).'],
  [81, 'Tl', 'Thallium', '204.38', 'post-transition', 6, 13, '+1, +3', 'Variable post-transition metal (+1, +3).'],
  [82, 'Pb', 'Lead', '207.2', 'post-transition', 6, 14, '+2, +4', 'Variable metal (Rules 3 & 7): Latin plumbum -> plumbous (+2) / plumbic (+4).'],
  [83, 'Bi', 'Bismuth', '208.98', 'post-transition', 6, 15, '+3, +5', 'Variable post-transition metal (+3, +5).'],
  [84, 'Po', 'Polonium', '(209)', 'post-transition', 6, 16, '+2, +4', 'Radioactive post-transition metal.'],
  [85, 'At', 'Astatine', '(210)', 'halogen', 6, 17, '-1, +1', 'Radioactive heaviest natural halogen.'],
  [86, 'Rn', 'Radon', '(222)', 'noble-gas', 6, 18, '0', 'Radioactive inert noble gas.'],

  [87, 'Fr', 'Francium', '(223)', 'alkali-metal', 7, 1, '+1', 'Radioactive alkali metal (+1).'],
  [88, 'Ra', 'Radium', '(226)', 'alkaline-earth', 7, 2, '+2', 'Radioactive alkaline earth metal (+2).'],
  [89, 'Ac', 'Actinium', '(227)', 'actinide', 9, 4, '+3', 'First actinide (+3).'],
  [90, 'Th', 'Thorium', '232.04', 'actinide', 9, 5, '+4', 'Actinide metal commonly +4.'],
  [91, 'Pa', 'Protactinium', '231.04', 'actinide', 9, 6, '+5, +4', 'Actinide metal (+5, +4).'],
  [92, 'U', 'Uranium', '238.03', 'actinide', 9, 7, '+4, +6', 'Actinide forming uranyl (UO2^2+) and +4/+6 compounds.'],
  [93, 'Np', 'Neptunium', '(237)', 'actinide', 9, 8, '+3, +4, +5', 'Synthetic transuranic actinide.'],
  [94, 'Pu', 'Plutonium', '(244)', 'actinide', 9, 9, '+3, +4, +6', 'Transuranic actinide with variable oxidation states.'],
  [95, 'Am', 'Americium', '(243)', 'actinide', 9, 10, '+3', 'Synthetic actinide commonly +3.'],
  [96, 'Cm', 'Curium', '(247)', 'actinide', 9, 11, '+3', 'Synthetic actinide commonly +3.'],
  [97, 'Bk', 'Berkelium', '(247)', 'actinide', 9, 12, '+3, +4', 'Synthetic actinide (+3, +4).'],
  [98, 'Cf', 'Californium', '(251)', 'actinide', 9, 13, '+3', 'Synthetic actinide commonly +3.'],
  [99, 'Es', 'Einsteinium', '(252)', 'actinide', 9, 14, '+3', 'Synthetic actinide commonly +3.'],
  [100, 'Fm', 'Fermium', '(257)', 'actinide', 9, 15, '+3', 'Synthetic actinide commonly +3.'],
  [101, 'Md', 'Mendelevium', '(258)', 'actinide', 9, 16, '+3, +2', 'Synthetic actinide (+3, +2).'],
  [102, 'No', 'Nobelium', '(259)', 'actinide', 9, 17, '+2, +3', 'Synthetic actinide (+2, +3).'],
  [103, 'Lr', 'Lawrencium', '(266)', 'actinide', 9, 18, '+3', 'Final actinide (+3).'],
  [104, 'Rf', 'Rutherfordium', '(267)', 'transition-metal', 7, 4, '+4', 'Superheavy transition element.'],
  [105, 'Db', 'Dubnium', '(268)', 'transition-metal', 7, 5, '+5', 'Superheavy transition element.'],
  [106, 'Sg', 'Seaborgium', '(269)', 'transition-metal', 7, 6, '+6', 'Superheavy transition element.'],
  [107, 'Bh', 'Bohrium', '(270)', 'transition-metal', 7, 7, '+7', 'Superheavy transition element.'],
  [108, 'Hs', 'Hassium', '(277)', 'transition-metal', 7, 8, '+8', 'Superheavy transition element.'],
  [109, 'Mt', 'Meitnerium', '(278)', 'transition-metal', 7, 9, '+3', 'Superheavy transition element.'],
  [110, 'Ds', 'Darmstadtium', '(281)', 'transition-metal', 7, 10, '0, +2', 'Superheavy transition element.'],
  [111, 'Rg', 'Roentgenium', '(282)', 'transition-metal', 7, 11, '+3', 'Superheavy transition element.'],
  [112, 'Cn', 'Copernicium', '(285)', 'transition-metal', 7, 12, '+2', 'Superheavy transition element.'],
  [113, 'Nh', 'Nihonium', '(286)', 'post-transition', 7, 13, '+1', 'Superheavy post-transition element.'],
  [114, 'Fl', 'Flerovium', '(289)', 'post-transition', 7, 14, '+2', 'Superheavy post-transition element.'],
  [115, 'Mc', 'Moscovium', '(290)', 'post-transition', 7, 15, '+1, +3', 'Superheavy post-transition element.'],
  [116, 'Lv', 'Livermorium', '(293)', 'post-transition', 7, 16, '+2', 'Superheavy post-transition element.'],
  [117, 'Ts', 'Tennessine', '(294)', 'halogen', 7, 17, '-1, +1', 'Superheavy group-17 halogen-family element.'],
  [118, 'Og', 'Oganesson', '(294)', 'noble-gas', 7, 18, '0', 'Superheavy group-18 noble-gas-family element.'],
];

export const PERIODIC_ELEMENTS: PeriodicElement[] = RAW_ELEMENTS.map(
  ([number, symbol, name, mass, category, row, col, oxidationStates, nomenclatureNote]) => ({
    number,
    symbol,
    name,
    mass,
    category,
    row,
    col,
    oxidationStates,
    nomenclatureNote,
  }),
);

export const POLYATOMIC_COMPOUNDS: PolyatomicCompoundEntry[] = [
  {
    id: 'ammonium',
    ionFormula: 'NH4+',
    ionName: 'ammonium',
    charge: '+1',
    exampleFormula: 'NH4Cl',
    exampleName: 'ammonium chloride',
    notes: 'Only common polyatomic cation (+1); acts like a fixed +1 metal in salts.',
  },
  {
    id: 'hydroxide',
    ionFormula: 'OH-',
    ionName: 'hydroxide',
    charge: '-1',
    exampleFormula: 'NaOH',
    exampleName: 'sodium hydroxide',
    notes: 'Forms basic hydroxides with metals; H+ + OH- yields neutral H2O (water).',
  },
  {
    id: 'nitrite',
    ionFormula: 'NO2-',
    ionName: 'nitrite',
    charge: '-1',
    acidFormula: 'HNO2',
    acidName: 'nitrous acid',
    exampleFormula: 'KNO2',
    exampleName: 'potassium nitrite',
    notes: 'Lower-oxygen "-ite" oxyanion of nitrogen; becomes "-ous acid" with H+.',
  },
  {
    id: 'nitrate',
    ionFormula: 'NO3-',
    ionName: 'nitrate',
    charge: '-1',
    acidFormula: 'HNO3',
    acidName: 'nitric acid',
    exampleFormula: 'Pb(NO3)4',
    exampleName: 'lead (IV) nitrate / plumbic nitrate',
    notes: 'Higher-oxygen "-ate" oxyanion of nitrogen; becomes "-ic acid" with H+.',
  },
  {
    id: 'iodite',
    ionFormula: 'IO2-',
    ionName: 'iodite',
    charge: '-1',
    acidFormula: 'HIO2',
    acidName: 'iodous acid',
    exampleFormula: 'NaIO2',
    exampleName: 'sodium iodite',
    notes: 'Lower-oxygen "-ite" oxyanion of iodine; becomes iodous acid with H+.',
  },
  {
    id: 'iodate',
    ionFormula: 'IO3-',
    ionName: 'iodate',
    charge: '-1',
    acidFormula: 'HIO3',
    acidName: 'iodic acid',
    exampleFormula: 'KIO3',
    exampleName: 'potassium iodate',
    notes: 'Higher-oxygen "-ate" oxyanion of iodine; becomes iodic acid with H+.',
  },
  {
    id: 'sulfite',
    ionFormula: 'SO3^2-',
    ionName: 'sulfite',
    charge: '-2',
    acidFormula: 'H2SO3',
    acidName: 'sulfurous acid',
    exampleFormula: 'CaSO3',
    exampleName: 'calcium sulfite',
    notes: 'Lower-oxygen "-ite" oxyanion of sulfur; becomes sulfurous acid with H+.',
  },
  {
    id: 'sulfate',
    ionFormula: 'SO4^2-',
    ionName: 'sulfate',
    charge: '-2',
    acidFormula: 'H2SO4',
    acidName: 'sulfuric acid',
    exampleFormula: 'Fe2(SO4)3',
    exampleName: 'iron (III) sulfate / ferric sulfate',
    notes: 'Higher-oxygen "-ate" oxyanion of sulfur; becomes sulfuric acid with H+.',
  },
  {
    id: 'carbonate',
    ionFormula: 'CO3^2-',
    ionName: 'carbonate',
    charge: '-2',
    acidFormula: 'H2CO3',
    acidName: 'carbonic acid',
    exampleFormula: 'CaCO3',
    exampleName: 'calcium carbonate',
    notes: 'Common mineral & salt oxyanion; encloses in parentheses when subscript > 1.',
  },
  {
    id: 'oxalate',
    ionFormula: 'C2O4^2-',
    ionName: 'oxalate',
    charge: '-2',
    acidFormula: 'H2C2O4',
    acidName: 'oxalic acid',
    exampleFormula: 'CaC2O4',
    exampleName: 'calcium oxalate',
    notes: 'Never reduce inner subscripts C2O4 when criss-crossing with a cation.',
  },
  {
    id: 'phosphate',
    ionFormula: 'PO4^3-',
    ionName: 'phosphate',
    charge: '-3',
    acidFormula: 'H3PO4',
    acidName: 'phosphoric acid',
    exampleFormula: 'Mg3(PO4)2',
    exampleName: 'magnesium phosphate',
    notes: 'Requires parentheses whenever paired with a subscript > 1 (e.g., Ca3(PO4)2).',
  },
  {
    id: 'silicate',
    ionFormula: 'SiO4^4-',
    ionName: 'silicate',
    charge: '-4',
    acidFormula: 'H4SiO4',
    acidName: 'silicic acid',
    exampleFormula: 'Ca2SiO4',
    exampleName: 'calcium silicate',
    notes: 'With Ca2+, Ca4(SiO4)2 reduces by 2 to Ca2SiO4 (Rule 1 ratio reduction).',
  },
  {
    id: 'acetate',
    ionFormula: 'C2H3O2-',
    ionName: 'acetate',
    charge: '-1',
    acidFormula: 'HC2H3O2',
    acidName: 'acetic acid',
    exampleFormula: 'Pb(C2H3O2)2',
    exampleName: 'lead (II) acetate / plumbous acetate',
    notes: 'Polyatomic -1 ion found in vinegar (acetic acid) and acetate salts.',
  },
  {
    id: 'permanganate',
    ionFormula: 'MnO4-',
    ionName: 'permanganate',
    charge: '-1',
    acidFormula: 'HMnO4',
    acidName: 'permanganic acid',
    exampleFormula: 'KMnO4',
    exampleName: 'potassium permanganate',
    notes: 'Deep purple oxidizing polyatomic ion with -1 charge.',
  },
  {
    id: 'chromate',
    ionFormula: 'CrO4^2-',
    ionName: 'chromate',
    charge: '-2',
    acidFormula: 'H2CrO4',
    acidName: 'chromic acid',
    exampleFormula: 'K2CrO4',
    exampleName: 'potassium chromate',
    notes: 'Yellow chromium oxyanion (-2); pairs 1:1 with +2 cations.',
  },
  {
    id: 'dichromate',
    ionFormula: 'Cr2O7^2-',
    ionName: 'dichromate',
    charge: '-2',
    acidFormula: 'H2Cr2O7',
    acidName: 'dichromic acid',
    exampleFormula: 'Na2Cr2O7',
    exampleName: 'sodium dichromate',
    notes: 'Orange chromium oxyanion (-2); keep Cr2O7 intact inside parentheses.',
  },
];

export function findElementByQuery(query: string): PeriodicElement | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return PERIODIC_ELEMENTS.find(
    (el) =>
      el.symbol.toLowerCase() === q ||
      el.name.toLowerCase() === q ||
      String(el.number) === q,
  );
}
