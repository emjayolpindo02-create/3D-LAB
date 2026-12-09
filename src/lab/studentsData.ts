export interface LabStudent {
  id: string;
  name: string;
  station: 'Left Table' | 'Right Table';
  seatLabel: string;
  focusRuleId: number;
  topic: string;
  shirtHex: number;
  hairHex: number;
  skinHex: number;
  hasPonytail: boolean;
  /** World coordinates (x, y, z) on floor where the stool sits */
  position: [number, number, number];
  /** Yaw rotation so student faces inward toward their table */
  rotationY: number;
  experimentExample: string;
  studyTip: string;
}

export const LAB_STUDENTS: LabStudent[] = [
  {
    id: 'maya',
    name: 'Maya',
    station: 'Left Table',
    seatLabel: 'Left Bench · Station A',
    focusRuleId: 1,
    topic: 'Rule 1: Criss-Cross Method',
    shirtHex: 0x0284c7,
    hairHex: 0x2b1d14,
    skinHex: 0xe6b48a,
    hasPonytail: true,
    position: [-2.31, 0, -0.95],
    rotationY: Math.PI / 2,
    experimentExample: 'Mg^2+ + PO4^3- -> Mg3(PO4)2',
    studyTip:
      'Swap oxidation charges into subscripts, wrap polyatomic ions in parentheses when the outside subscript is > 1, and never change the inner digits of PO4!',
  },
  {
    id: 'liam',
    name: 'Liam',
    station: 'Left Table',
    seatLabel: 'Left Bench · Station B',
    focusRuleId: 3,
    topic: 'Rules 2 & 3: Binary Metals',
    shirtHex: 0xd97706,
    hairHex: 0x1c1917,
    skinHex: 0xf0c7a4,
    hasPonytail: false,
    position: [-2.31, 0, -1.60],
    rotationY: Math.PI / 2,
    experimentExample: 'Fe2S3 = iron (III) sulfide / ferric sulfide',
    studyTip:
      'Fixed-charge metals like Zn and Li skip Roman numerals (Rule 2), while variable metals like Fe and Cu use Stock Roman numerals or -ous/-ic Latin stems (Rule 3).',
  },
  {
    id: 'sofia',
    name: 'Sofia',
    station: 'Right Table',
    seatLabel: 'Right Bench · Station A',
    focusRuleId: 5,
    topic: 'Rules 5 & 8: Binary & Ternary Acids',
    shirtHex: 0x0d9488,
    hairHex: 0x3f2314,
    skinHex: 0xd9a074,
    hasPonytail: true,
    position: [2.31, 0, -0.95],
    rotationY: -Math.PI / 2,
    experimentExample: 'HCl = hydrochloric acid · H2SO4 = sulfuric acid',
    studyTip:
      'Binary acids (H + halogen) begin with "hydro-" (Rule 5), while ternary oxyacids (H + polyatomic ion) omit "hydro-" and change -ite to -ous or -ate to -ic (Rule 8)!',
  },
  {
    id: 'noah',
    name: 'Noah',
    station: 'Right Table',
    seatLabel: 'Right Bench · Station B',
    focusRuleId: 6,
    topic: 'Rules 6 & 7: Polyatomic Salts',
    shirtHex: 0x7c3aed,
    hairHex: 0x18181b,
    skinHex: 0xc58c63,
    hasPonytail: false,
    position: [2.31, 0, -1.60],
    rotationY: -Math.PI / 2,
    experimentExample: 'Ca3(PO4)2 = calcium phosphate',
    studyTip:
      'Use the Modern Periodic Table to check whether the metal has one oxidation state (Rule 6) or multiple oxidation states (Rule 7) before naming a polyatomic salt.',
  },
];
