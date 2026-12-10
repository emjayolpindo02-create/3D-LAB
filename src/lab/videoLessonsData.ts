export type VideoKey = 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7' | 'v8';

/**
 * When true, a video is available only when its subtopic is unlocked
 * (reusing the app's existing client-side lock status with ZERO extra server calls).
 * When false, all 8 videos are always available.
 */
export const VIDEOS_FOLLOW_RULE_LOCKS = true;

/**
 * Main lesson video uploaded by the teacher/user (plays directly in the Video Lessons section).
 */
export const FEATURED_LESSON_VIDEO_SRC = '/assets/aistudio/Untitled_design_82605304.mp4';

export interface FeaturedVideoChapter {
  id: string;
  timeSec: number;
  timeLabel: string;
  title: string;
  subtitle: string;
  formula?: string;
  ruleId?: number;
}

export const FEATURED_VIDEO_CHAPTERS: FeaturedVideoChapter[] = [
  {
    id: 'ch-intro',
    timeSec: 0,
    timeLabel: '0:00',
    title: 'Intro: Criss-Cross & Chemical Naming',
    subtitle: 'Build formulas and learn 7 practical naming rules.',
    ruleId: 1,
  },
  {
    id: 'ch-crisscross',
    timeSec: 8,
    timeLabel: '0:08',
    title: 'The Criss-Cross Method',
    subtitle: 'Balance the ionic charges by crossing oxidation numbers.',
    formula: 'Al2O3',
    ruleId: 1,
  },
  {
    id: 'ch-simplify',
    timeSec: 20,
    timeLabel: '0:20',
    title: 'Criss-Cross / Simplify Ratio',
    subtitle: 'Reduce to the lowest whole-number ion ratio.',
    formula: 'CaO',
    ruleId: 1,
  },
  {
    id: 'ch-poly-cc',
    timeSec: 30,
    timeLabel: '0:30',
    title: 'Criss-Cross / Polyatomic Ions',
    subtitle: 'Wrap polyatomic ions in parentheses without changing inner subscripts.',
    formula: 'Ca3(PO4)2',
    ruleId: 1,
  },
  {
    id: 'ch-r1',
    timeSec: 40,
    timeLabel: '0:40',
    title: 'Naming Rule 01: Identify Compound Type',
    subtitle: 'Distinguish ionic (metal + nonmetal) vs. molecular (two nonmetals).',
    ruleId: 2,
  },
  {
    id: 'ch-r2',
    timeSec: 50,
    timeLabel: '0:50',
    title: 'Naming Rule 02: Positive Ion First',
    subtitle: 'Say the cation name first, then the anion name (no prefixes).',
    formula: 'NaCl',
    ruleId: 2,
  },
  {
    id: 'ch-r3',
    timeSec: 60,
    timeLabel: '1:00',
    title: 'Naming Rule 03: Change Ending to -ide',
    subtitle: 'Single-element anions end in -ide (oxygen becomes oxide).',
    formula: 'MgO',
    ruleId: 2,
  },
  {
    id: 'ch-r4',
    timeSec: 70,
    timeLabel: '1:10',
    title: 'Naming Rule 04: Keep Polyatomic Ion Names',
    subtitle: 'Keep established polyatomic endings like carbonate intact.',
    formula: 'CaCO3',
    ruleId: 6,
  },
  {
    id: 'ch-r5',
    timeSec: 80,
    timeLabel: '1:20',
    title: 'Naming Rule 05: Variable Metal Charges',
    subtitle: 'Use Roman numerals for metals with multiple possible charges.',
    formula: 'FeCl3',
    ruleId: 3,
  },
  {
    id: 'ch-r6',
    timeSec: 90,
    timeLabel: '1:30',
    title: 'Naming Rule 06: Prefixes for Molecular',
    subtitle: 'Count nonmetal atoms using mono-, di-, tri-, tetra-, penta-.',
    formula: 'CO2',
    ruleId: 4,
  },
  {
    id: 'ch-r7',
    timeSec: 100,
    timeLabel: '1:40',
    title: 'Naming Rule 07: Finish Molecular Names',
    subtitle: 'Drop mono- on the first element; keep prefix on the second.',
    formula: 'CO',
    ruleId: 4,
  },
  {
    id: 'ch-recap',
    timeSec: 110,
    timeLabel: '1:50',
    title: 'Quick Recap: Balance. Identify. Name.',
    subtitle: 'Ionic uses charges & ion names; Molecular uses prefixes & counts.',
  },
];

export function getFeaturedChapterForRule(
  ruleId: number | null | undefined,
): FeaturedVideoChapter {
  if (ruleId === 1) return FEATURED_VIDEO_CHAPTERS[1]; // 0:08 Criss-Cross
  if (ruleId === 2) return FEATURED_VIDEO_CHAPTERS[5]; // 0:50 Ionic positive ion first
  if (ruleId === 3 || ruleId === 7) return FEATURED_VIDEO_CHAPTERS[8]; // 1:20 Variable metals
  if (ruleId === 4) return FEATURED_VIDEO_CHAPTERS[9]; // 1:30 Molecular prefixes
  if (ruleId === 6) return FEATURED_VIDEO_CHAPTERS[7]; // 1:10 Polyatomic ions
  return FEATURED_VIDEO_CHAPTERS[0];
}

/**
 * Optional external video URLs (YouTube link or direct .mp4 link).
 * When an entry is non-empty, the subtopic slide slot embeds that video instead of the built-in Dr. Nomen animation.
 */
export const VIDEO_URLS: Record<VideoKey, string> = {
  v1: '',
  v2: '',
  v3: '',
  v4: '',
  v5: '',
  v6: '',
  v7: '',
  v8: '',
};

export type ExternalVideoEmbed =
  | { kind: 'youtube'; embedUrl: string; videoId: string }
  | { kind: 'mp4'; src: string };

export function parseExternalVideoUrl(rawUrl: string): ExternalVideoEmbed | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Allow safe same-origin local video assets (e.g. /assets/aistudio/*.mp4), rejecting // protocol-relative URLs
  if (/^(\/[^/]|(\.\/))/.test(trimmed) && /\.(mp4|webm|ogg)(?:$|\?)/i.test(trimmed)) {
    return { kind: 'mp4', src: trimmed };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return {
        kind: 'youtube',
        videoId: id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      };
    }
    return null;
  }

  if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
    let id = parsed.searchParams.get('v') ?? '';
    if (!id && parsed.pathname.startsWith('/shorts/')) {
      id = parsed.pathname.replace('/shorts/', '').split('/')[0];
    }
    if (!id && parsed.pathname.startsWith('/embed/')) {
      id = parsed.pathname.replace('/embed/', '').split('/')[0];
    }
    if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return {
        kind: 'youtube',
        videoId: id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      };
    }
    return null;
  }

  if (/\.(mp4|webm|ogg)(?:$|\?)/i.test(trimmed)) {
    return { kind: 'mp4', src: trimmed };
  }

  return null;
}

export type DrNomenGesture = 'idle' | 'wave' | 'point' | 'thumbsUp';

export type VideoSceneVisualKind =
  | 'hook'
  | 'rule'
  | 'example'
  | 'ide-table'
  | 'prefix-table'
  | 'dual-method'
  | 'recap';

export interface VideoSceneToken {
  label: string;
  value: string;
  isFormula?: boolean;
  tone: 'cation' | 'anion' | 'stock' | 'traditional' | 'neutral' | 'result';
}

export interface VideoScene {
  id: string;
  label: string;
  visualKind: VideoSceneVisualKind;
  gesture: DrNomenGesture;
  headline: string;
  narration: string;
  highlightRule?: string;
  formula?: string;
  formulaCaption?: string;
  tokens?: VideoSceneToken[];
  arrowNote?: string;
  recapPoints?: [string, string, string];
}

export interface VideoLessonSpec {
  id: VideoKey;
  ruleId: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  caseBadge: string;
  accentHex: string;
  accentBgHex: string;
  thumbnailFormula: string;
  scenes: VideoScene[];
}

/**
 * Every formula highlighted inside Dr. Nomen's 8 explainer videos.
 * Tested against all 8×14 = 112 assessment questions to guarantee zero assessment reuse.
 */
export const VIDEO_LESSON_FORMULAS: readonly string[] = [
  'KCl',
  'Mg3(PO4)2',
  'CaO',
  'Ca2O2',
  'NaCl',
  'MgCl2',
  'Hg2Cl2',
  'HgCl2',
  'Fe2O3',
  'FeO',
  'CO',
  'CO2',
  'PCl5',
  'N2O3',
  'HCl',
  'HBr',
  'HF',
  'Ca(NO3)2',
  'K3PO4',
  'FeSO4',
  'CuSO4',
  'H2SO4',
  'HNO2',
  'H2O',
];

export const VIDEO_IDE_CHART: Array<{ nonmetal: string; ionName: string }> = [
  { nonmetal: 'bromine', ionName: 'bromide' },
  { nonmetal: 'carbon', ionName: 'carbide' },
  { nonmetal: 'chlorine', ionName: 'chloride' },
  { nonmetal: 'fluorine', ionName: 'fluoride' },
  { nonmetal: 'hydrogen', ionName: 'hydride' },
  { nonmetal: 'iodine', ionName: 'iodide' },
  { nonmetal: 'nitrogen', ionName: 'nitride' },
  { nonmetal: 'oxygen', ionName: 'oxide' },
  { nonmetal: 'phosphorus', ionName: 'phosphide' },
  { nonmetal: 'sulfur', ionName: 'sulfide' },
];

export const VIDEO_PREFIX_CHART: Array<{ atoms: number; prefix: string }> = [
  { atoms: 1, prefix: 'mon-' },
  { atoms: 2, prefix: 'di-' },
  { atoms: 3, prefix: 'tri-' },
  { atoms: 4, prefix: 'tetra-' },
  { atoms: 5, prefix: 'pent-' },
  { atoms: 6, prefix: 'hex-' },
  { atoms: 7, prefix: 'hept-' },
  { atoms: 8, prefix: 'oct-' },
  { atoms: 9, prefix: 'non-' },
  { atoms: 10, prefix: 'dec-' },
];

export function isVideoLocked(
  ruleId: number,
  lockedRuleMap?: Record<number, boolean>,
): boolean {
  if (!VIDEOS_FOLLOW_RULE_LOCKS) return false;
  if (lockedRuleMap && typeof lockedRuleMap[ruleId] === 'boolean') {
    return lockedRuleMap[ruleId];
  }
  return ruleId !== 1;
}

export const VIDEO_LESSONS: VideoLessonSpec[] = [
  {
    id: 'v1',
    ruleId: 1,
    title: 'Subtopic 1: Criss-Cross Method (Writing Formulas)',
    shortTitle: '1. Criss-Cross Method',
    subtitle: 'Crossing charges, wrapping polyatomic ions, and reducing subscripts cleanly.',
    caseBadge: 'FOUNDATION',
    accentHex: '#2f80ed',
    accentBgHex: '#e6f4ff',
    thumbnailFormula: 'Mg3(PO4)2',
    scenes: [
      {
        id: 'v1-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Why KCl has no subscripts, while Mg3(PO4)2 has 3, 4, and 2!',
        narration:
          'Hello, future chemist! I am Dr. Nomen. Ever wonder why KCl needs no subscripts at all, while Mg3(PO4)2 has a 3, a 4, and an outside 2? The criss-cross method answers this in seconds.',
        tokens: [
          { label: 'Simple 1:1', value: 'KCl', isFormula: true, tone: 'cation' },
          { label: 'Multi-atom salt', value: 'Mg3(PO4)2', isFormula: true, tone: 'result' },
        ],
      },
      {
        id: 'v1-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'Cross Charges Down, Drop 1, Wrap Parentheses, Reduce',
        narration:
          'Here is the one-sentence rule: cross each ion charge number diagonally to become the partner subscript, drop any 1, wrap polyatomic ions in parentheses if their subscript is 2 or more, and reduce to the lowest ratio.',
        highlightRule:
          'Cross each ion charge number diagonally to become the partner subscript, drop 1, wrap polyatomic ions if > 1, and reduce.',
      },
      {
        id: 'v1-s3',
        label: 'KCl',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Quick Warm-Up: K+ + Cl- → KCl',
        narration:
          'Let us test K+ and Cl-. Both charges have magnitude 1, so crossing them gives 1 and 1. Since we never write a subscript of 1, the clean formula is KCl.',
        formula: 'KCl',
        formulaCaption: 'K⁺ (1) and Cl⁻ (1) balance one-to-one',
        tokens: [
          { label: 'Cation', value: 'K+', isFormula: true, tone: 'cation' },
          { label: 'Anion', value: 'Cl-', isFormula: true, tone: 'anion' },
          { label: 'Formula', value: 'KCl', isFormula: true, tone: 'result' },
        ],
        arrowNote: 'Both charges are 1 → subscripts of 1 are hidden',
      },
      {
        id: 'v1-s4',
        label: 'Mg3(PO4)2',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: Mg2+ + PO4^3- → Mg3(PO4)2',
        narration:
          'Now watch Mg2+ meet the polyatomic ion PO4 3-. The 3 crosses down under Mg, and the 2 crosses outside PO4 inside parentheses, giving Mg3(PO4)2 without ever changing the 4 inside phosphate.',
        formula: 'Mg3(PO4)2',
        formulaCaption: 'Outside 2 wraps all of (PO₄), keeping 4 intact',
        tokens: [
          { label: 'Mg charge → 2', value: 'Mg^2+', isFormula: true, tone: 'cation' },
          { label: 'PO₄ charge → 3', value: 'PO4^3-', isFormula: true, tone: 'anion' },
          { label: 'Result', value: 'Mg3(PO4)2', isFormula: true, tone: 'result' },
        ],
        arrowNote: '3 moves to Mg · 2 wraps (PO4)2',
      },
      {
        id: 'v1-s5',
        label: 'Ca2O2 → CaO',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Simplify Ratio: Ca2+ + O^2- → Ca2O2 → CaO',
        narration:
          'Finally, check Ca2+ with O 2-. Crossing 2 and 2 gives Ca2O2, and both subscripts divide by 2 cleanly to become CaO, calcium oxide.',
        formula: 'CaO',
        formulaCaption: 'Always reduce ionic subscripts to lowest whole ratio',
        tokens: [
          { label: 'Before reducing', value: 'Ca2O2', isFormula: true, tone: 'neutral' },
          { label: 'Divide by 2', value: '÷ 2', tone: 'stock' },
          { label: 'Final', value: 'CaO', isFormula: true, tone: 'result' },
        ],
        arrowNote: 'Ca2O2 simplifies directly to CaO',
      },
      {
        id: 'v1-s6',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Criss-Cross Summary & Assessment Ready',
        narration:
          'Great work! Remember three points: cross charge numbers only, protect polyatomic ions with parentheses when needed, and simplify ratios like Ca2O2 to CaO. Now try the assessment!',
        recapPoints: [
          'Cross charge numbers diagonally and drop any subscript of 1.',
          'Put parentheses around polyatomic ions like (PO4)2 before adding an outer subscript.',
          'Reduce subscripts to the lowest whole-number ratio (Ca2O2 → CaO).',
        ],
      },
    ],
  },
  {
    id: 'v2',
    ruleId: 2,
    title: 'Subtopic 2: Metal (1 oxidation no.) + Nonmetal',
    shortTitle: '2. Fixed Metal + Nonmetal',
    subtitle: 'Why fixed-charge salts skip Roman numerals and switch endings to -ide.',
    caseBadge: 'CASE A · BINARY',
    accentHex: '#129864',
    accentBgHex: '#e7f9f1',
    thumbnailFormula: 'NaCl',
    scenes: [
      {
        id: 'v2-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Table Salt NaCl: No Roman Numerals, No "Di-" Prefixes!',
        narration:
          'Welcome back! Look at everyday table salt, NaCl, and white chalky MgCl2. Even though MgCl2 has a 2, we never call it magnesium dichloride or magnesium two chloride.',
        tokens: [
          { label: 'Table Salt', value: 'NaCl', isFormula: true, tone: 'cation' },
          { label: 'Bath Flakes', value: 'MgCl2', isFormula: true, tone: 'result' },
        ],
      },
      {
        id: 'v2-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'Metal Name + Nonmetal Stem + "-ide"',
        narration:
          'Here is the rule in one sentence: write the full English name of the fixed-charge metal, then follow it with the nonmetal name ending in "-ide", ignoring subscripts when reading aloud.',
        highlightRule:
          'Write the fixed metal name, then the nonmetal name ending in "-ide" — never add Roman numerals or Greek prefixes.',
      },
      {
        id: 'v2-s3',
        label: 'NaCl',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Step-by-Step: NaCl → sodium chloride',
        narration:
          'Let us name NaCl. Na is sodium, which always has one fixed +1 charge, and Cl is chlorine, which flips to chloride. Put them together: sodium chloride.',
        formula: 'NaCl',
        formulaCaption: 'Na (+1 only) + Cl (-1) → sodium chloride',
        tokens: [
          { label: 'Metal (fixed)', value: 'sodium', tone: 'cation' },
          { label: 'chlorine → -ide', value: 'chloride', tone: 'anion' },
          { label: 'Name', value: 'sodium chloride', tone: 'result' },
        ],
        arrowNote: 'Fixed-charge metal needs no Roman numeral',
      },
      {
        id: 'v2-s4',
        label: 'MgCl2',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: MgCl2 → magnesium chloride',
        narration:
          'Now check MgCl2. Magnesium is always +2, so everyone already knows it takes two chlorides. We ignore the subscript 2 aloud and say magnesium chloride.',
        formula: 'MgCl2',
        formulaCaption: 'Subscript 2 is NOT read aloud for fixed ionic salts',
        tokens: [
          { label: 'Mg (+2 fixed)', value: 'magnesium', tone: 'cation' },
          { label: 'Cl₂ (drop "di-")', value: 'chloride', tone: 'anion' },
          { label: 'Read Aloud', value: 'magnesium chloride', tone: 'result' },
        ],
        arrowNote: 'Never say "dichloride" or "(II)" here',
      },
      {
        id: 'v2-s5',
        label: '-ide Chart',
        visualKind: 'ide-table',
        gesture: 'point',
        headline: 'The 10 Nonmetal "-ide" Stems to Know',
        narration:
          'Always check this -ide chart: chlorine becomes chloride, oxygen becomes oxide, sulfur becomes sulfide, nitrogen becomes nitride, and phosphorus becomes phosphide.',
      },
      {
        id: 'v2-s6',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Fixed Metal + Nonmetal Recap',
        narration:
          'You nailed it! Keep the metal name plain, turn the nonmetal into -ide, and never say Greek prefixes on ionic salts. Now try the assessment!',
        recapPoints: [
          'Name the metal plainly without Roman numerals (Na and Mg have one fixed charge).',
          'Change the nonmetal ending to "-ide" (chlorine → chloride).',
          'Never pronounce subscripts in ionic names: MgCl2 is magnesium chloride.',
        ],
      },
    ],
  },
  {
    id: 'v3',
    ruleId: 3,
    title: 'Subtopic 3: Metal (variable oxidation no.) + Nonmetal',
    shortTitle: '3. Variable Metal + Nonmetal',
    subtitle: 'Stock Roman numerals FIRST, then Traditional -ous / -ic Latin endings.',
    caseBadge: 'CASE A · DUAL METHOD',
    accentHex: '#2f80ed',
    accentBgHex: '#e8f3ff',
    thumbnailFormula: 'Fe2O3',
    scenes: [
      {
        id: 'v3-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Rust Fe2O3 vs. Black Iron Oxide FeO — Same Elements, Different Charge!',
        narration:
          'Hello again! Both Fe2O3 and FeO contain only iron and oxygen, yet Fe2O3 is orange rust and FeO is black oxide. Why? Variable metals can carry different positive charges, so the name must tell us which charge is present.',
        tokens: [
          { label: 'Fe is +3', value: 'Fe2O3', isFormula: true, tone: 'stock' },
          { label: 'Fe is +2', value: 'FeO', isFormula: true, tone: 'traditional' },
        ],
      },
      {
        id: 'v3-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'STOCK Method First (Roman Numeral) · TRADITIONAL Second (-ous / -ic)',
        narration:
          'Remember our priority rule: use the IUPAC Stock name first by writing the metal charge as a Roman numeral in parentheses, or use the Traditional Latin name with -ous for the lower charge and -ic for the higher charge.',
        highlightRule:
          '1) STOCK (First): Metal + (Roman Numeral) + nonmetal-ide.  2) TRADITIONAL: Latin stem + -ous (lower) or -ic (higher) + nonmetal-ide.',
      },
      {
        id: 'v3-s3',
        label: 'Fe2O3',
        visualKind: 'dual-method',
        gesture: 'point',
        headline: 'Worked Example: Fe2O3 (+3 Higher Iron State)',
        narration:
          'In Fe2O3, three oxygens give -6 total, so each of the two irons must be +3. First by Stock, call it iron (III) oxide. By Traditional, +3 is the higher state of iron, giving ferric oxide.',
        formula: 'Fe2O3',
        formulaCaption: '2(+3) + 3(-2) = 0 → Fe is +3 (higher state)',
        tokens: [
          { label: 'STOCK (First)', value: 'iron (III) oxide', tone: 'stock' },
          { label: 'TRADITIONAL', value: 'ferric oxide', tone: 'traditional' },
        ],
        arrowNote: 'Read Stock aloud as "iron three oxide"',
      },
      {
        id: 'v3-s4',
        label: 'FeO',
        visualKind: 'dual-method',
        gesture: 'point',
        headline: 'Compare Lower Charge: FeO (+2 Iron State)',
        narration:
          'Now compare FeO. One oxygen is -2, so iron must be +2. By Stock it is iron (II) oxide, and by Traditional the lower +2 state ends in -ous: ferrous oxide.',
        formula: 'FeO',
        formulaCaption: '+2 and -2 balance 1:1 → Fe is +2 (lower state)',
        tokens: [
          { label: 'STOCK (First)', value: 'iron (II) oxide', tone: 'stock' },
          { label: 'TRADITIONAL', value: 'ferrous oxide', tone: 'traditional' },
        ],
        arrowNote: '+2 is lower → (II) in Stock, -ous in Traditional',
      },
      {
        id: 'v3-s5',
        label: 'Hg2Cl2 / HgCl2',
        visualKind: 'dual-method',
        gesture: 'point',
        headline: 'Another Pair: Hg2Cl2 (+1) vs. HgCl2 (+2)',
        narration:
          'Watch mercury too! Hg2Cl2 has mercury at +1: mercury (I) chloride in Stock, or mercurous chloride. HgCl2 has mercury at +2: mercury (II) chloride in Stock, or mercuric chloride.',
        formula: 'HgCl2',
        formulaCaption: 'Hg₂Cl₂ (Hg +1) vs. HgCl₂ (Hg +2)',
        tokens: [
          { label: 'Hg₂Cl₂ (Stock → Trad.)', value: 'mercury (I) / mercurous chloride', tone: 'stock' },
          { label: 'HgCl₂ (Stock → Trad.)', value: 'mercury (II) / mercuric chloride', tone: 'traditional' },
        ],
        arrowNote: 'Check Cl (-1) first to uncover the metal oxidation number',
      },
      {
        id: 'v3-s6',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Variable Metal Dual Method Recap',
        narration:
          'Awesome job! Calculate the metal charge from the anion, state the Stock Roman numeral name first, and match -ous to lower or -ic to higher charges. Now try the assessment!',
        recapPoints: [
          'Use the anion charge to solve the variable metal oxidation number first.',
          'STOCK (first): English metal + (Roman numeral) + -ide, like iron (III) oxide.',
          'TRADITIONAL: Latin stem + -ous (lower, ferrous) or -ic (higher, ferric).',
        ],
      },
    ],
  },
  {
    id: 'v4',
    ruleId: 4,
    title: 'Subtopic 4: Nonmetal + Nonmetal (Covalent Prefixes)',
    shortTitle: '4. Nonmetal + Nonmetal',
    subtitle: 'Using Greek prefixes mon- through dec- to read exact atom counts aloud.',
    caseBadge: 'CASE A · COVALENT',
    accentHex: '#d48800',
    accentBgHex: '#fff7e0',
    thumbnailFormula: 'PCl5',
    scenes: [
      {
        id: 'v4-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'CO vs. CO2: One Extra Oxygen Atom Changes Everything!',
        narration:
          'Hi scientist! Carbon and oxygen make two very different gases: toxic CO with one oxygen, and bubbly exhaled CO2 with two. With two nonmetals, prefixes tell you exact atom counts.',
        tokens: [
          { label: '1 oxygen (toxic)', value: 'CO', isFormula: true, tone: 'traditional' },
          { label: '2 oxygens', value: 'CO2', isFormula: true, tone: 'stock' },
        ],
      },
      {
        id: 'v4-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'Prefix + First Nonmetal · Prefix + Second Nonmetal-ide',
        narration:
          'Here is the rule: put a Greek prefix before each nonmetal to show its subscript, ending the second nonmetal in -ide, and drop "mon-" only when the first element has 1 atom.',
        highlightRule:
          'Add Greek prefixes for atom counts on both nonmetals and end the second in "-ide" (omit "mon-" on the first element).',
      },
      {
        id: 'v4-s3',
        label: 'Prefix Chart',
        visualKind: 'prefix-table',
        gesture: 'point',
        headline: 'Greek Prefixes from 1 (mon-) to 10 (dec-)',
        narration:
          'Learn the ten prefixes: 1 mon-, 2 di-, 3 tri-, 4 tetra-, 5 pent-, 6 hex-, 7 hept-, 8 oct-, 9 non-, and 10 dec-. Vowel endings blend smoothly into oxide, such as monoxide or pentoxide.',
      },
      {
        id: 'v4-s4',
        label: 'PCl5',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: PCl5 → phosphorus pentachloride',
        narration:
          'Look at PCl5. There is 1 phosphorus, so we omit "mon-" and just say phosphorus. There are 5 chlorines, so 5 gives "penta-" plus chloride: phosphorus pentachloride.',
        formula: 'PCl5',
        formulaCaption: '1 P (drop mon-) + 5 Cl (penta-)',
        tokens: [
          { label: '1 P atom', value: 'phosphorus', tone: 'cation' },
          { label: '5 Cl atoms', value: 'pentachloride', tone: 'anion' },
          { label: 'Name', value: 'phosphorus pentachloride', tone: 'result' },
        ],
        arrowNote: 'Both P and Cl are nonmetals → Greek prefixes apply!',
      },
      {
        id: 'v4-s5',
        label: 'N2O3 & CO',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Keep "di-" on the First Element: N2O3 → dinitrogen trioxide',
        narration:
          'When the first element has 2 atoms, keep the prefix! N2O3 becomes dinitrogen trioxide, while CO with 1 oxygen stays carbon monoxide.',
        formula: 'N2O3',
        formulaCaption: '2 nitrogens keep "di-" → dinitrogen trioxide',
        tokens: [
          { label: 'N₂ (2 atoms)', value: 'dinitrogen', tone: 'stock' },
          { label: 'O₃ (3 atoms)', value: 'trioxide', tone: 'anion' },
          { label: 'Compare 1:1', value: 'CO = carbon monoxide', tone: 'neutral' },
        ],
        arrowNote: 'Only "mon-" is omitted on the first nonmetal',
      },
      {
        id: 'v4-s6',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Covalent Prefix Naming Recap',
        narration:
          'Well done! Check that both elements are nonmetals, read every subscript with Greek prefixes 1 to 10, and never use Roman numerals here. Now try the assessment!',
        recapPoints: [
          'Use Greek prefixes ONLY for two nonmetals (never for ionic metal salts).',
          'Omit "mon-" on the first element, but keep di-, tri-, tetra-, and higher prefixes.',
          'Always end the second nonmetal in "-ide" (CO2 = carbon dioxide, PCl5 = phosphorus pentachloride).',
        ],
      },
    ],
  },
  {
    id: 'v5',
    ruleId: 5,
    title: 'Subtopic 5: Binary Acids (Hydrogen + Halogen)',
    shortTitle: '5. Binary Acids',
    subtitle: 'Spot zero oxygen atoms and apply the "hydro- + root + -ic acid" frame.',
    caseBadge: 'CASE A · BINARY ACID',
    accentHex: '#df4c4c',
    accentBgHex: '#ffecec',
    thumbnailFormula: 'HBr',
    scenes: [
      {
        id: 'v5-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Stomach Acid HCl and Etching Acid HF — Only Two Elements Each!',
        narration:
          'Welcome back to the lab! HCl is inside your stomach helping digest food, and HF etches glass. Both start with hydrogen, have zero oxygen atoms, and end with one halogen.',
        tokens: [
          { label: 'Zero Oxygen', value: 'HCl', isFormula: true, tone: 'traditional' },
          { label: 'Glass Etcher', value: 'HF', isFormula: true, tone: 'stock' },
        ],
      },
      {
        id: 'v5-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'hydro- + Halogen Root + -ic acid',
        narration:
          'Here is the one-sentence rule: for an aqueous binary acid with no oxygen, write the prefix "hydro-", add the nonmetal root ending in "-ic", and finish with the word "acid".',
        highlightRule:
          'Write "hydro-" + nonmetal root + "-ic" + "acid" whenever hydrogen pairs with a halogen and NO oxygen.',
      },
      {
        id: 'v5-s3',
        label: 'HCl & HBr',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: HBr → hydrobromic acid (like HCl)',
        narration:
          'Let us decode HBr step by step. Hydrogen gives "hydro-", bromine turns into the root "brom-", plus "-ic acid" gives hydrobromic acid. By the same pattern, HCl is hydrochloric acid.',
        formula: 'HBr',
        formulaCaption: 'hydro- + brom + -ic acid → hydrobromic acid',
        tokens: [
          { label: 'Prefix (no O)', value: 'hydro-', tone: 'cation' },
          { label: 'Halogen stem', value: 'brom-', tone: 'anion' },
          { label: 'Full Name', value: 'hydrobromic acid', tone: 'result' },
        ],
        arrowNote: 'HCl follows the exact same frame → hydrochloric acid',
      },
      {
        id: 'v5-s4',
        label: 'HF Comparison',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Second Check: HF → hydrofluoric acid',
        narration:
          'Check HF the same way: hydrogen starts "hydro-", fluorine supplies "fluor-", and "-ic acid" completes hydrofluoric acid. Watch out: "hydro-" belongs ONLY to oxygen-free binary acids!',
        formula: 'HF',
        formulaCaption: 'Two elements only → always starts with "hydro-"',
        tokens: [
          { label: 'H⁺ + F⁻', value: 'HF', isFormula: true, tone: 'stock' },
          { label: 'Binary Acid Name', value: 'hydrofluoric acid', tone: 'result' },
        ],
        arrowNote: 'Do NOT use "hydro-" when oxygen is inside the acid!',
      },
      {
        id: 'v5-s5',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Binary Acid Naming Recap',
        narration:
          'Super sharp! Look for hydrogen plus one nonmetal with zero oxygen, wrap the stem in hydro- and -ic acid, and save oxygen-containing acids for Rule 8. Now try the assessment!',
        recapPoints: [
          'Confirm the formula has hydrogen + one halogen/nonmetal and NO oxygen.',
          'Always begin with "hydro-" and end the nonmetal stem with "-ic acid".',
          'HCl = hydrochloric acid, HBr = hydrobromic acid, HF = hydrofluoric acid.',
        ],
      },
    ],
  },
  {
    id: 'v6',
    ruleId: 6,
    title: 'Subtopic 6: Metal (1 oxidation no.) + Polyatomic Ion',
    shortTitle: '6. Fixed Metal + Polyatomic Ion',
    subtitle: 'Keeping polyatomic ion names intact without prefixes or Roman numerals.',
    caseBadge: 'CASE B · COMPLEX',
    accentHex: '#1582b8',
    accentBgHex: '#e6f5ff',
    thumbnailFormula: 'Ca(NO3)2',
    scenes: [
      {
        id: 'v6-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Calcium Nitrate Ca(NO3)2 and Fertilizer K3PO4: Meet Three-Element Salts!',
        narration:
          'Hello, chemistry explorer! Look inside plant fertilizers like Ca(NO3)2 and K3PO4. Instead of just two elements, they carry intact multi-atom polyatomic ions wearing parentheses or subscripts.',
        tokens: [
          { label: 'De-icing & crops', value: 'Ca(NO3)2', isFormula: true, tone: 'cation' },
          { label: 'Food buffer', value: 'K3PO4', isFormula: true, tone: 'result' },
        ],
      },
      {
        id: 'v6-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'Fixed Metal Name + Exact Polyatomic Ion Name',
        narration:
          'Here is the rule: write the fixed metal name plainly, followed immediately by the exact name of the polyatomic ion—never say parentheses or subscripts aloud.',
        highlightRule:
          'Write the fixed metal name followed by the exact polyatomic ion name; never say parentheses or subscripts.',
      },
      {
        id: 'v6-s3',
        label: 'Ca(NO3)2',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: Ca(NO3)2 → calcium nitrate',
        narration:
          'Let us read Ca(NO3)2. Ca is fixed-charge calcium, and NO3- inside the parentheses is the nitrate ion. Ignore the outer 2 when speaking: it is simply calcium nitrate.',
        formula: 'Ca(NO3)2',
        formulaCaption: 'Parentheses show 2 NO₃⁻ groups, NOT "dinitrate"',
        tokens: [
          { label: 'Fixed Metal (+2)', value: 'calcium', tone: 'cation' },
          { label: 'NO₃⁻ Ion Intact', value: 'nitrate', tone: 'anion' },
          { label: 'Read Aloud', value: 'calcium nitrate', tone: 'result' },
        ],
        arrowNote: 'Do NOT change nitrate to nitride or say dinitrate!',
      },
      {
        id: 'v6-s4',
        label: 'K3PO4',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Second Example: K3PO4 → potassium phosphate',
        narration:
          'Now check K3PO4. K is fixed +1 potassium, and PO4 3- is phosphate. Ignoring the subscript 3, we read K3PO4 cleanly as potassium phosphate.',
        formula: 'K3PO4',
        formulaCaption: '3 K⁺ + PO₄³⁻ → potassium phosphate',
        tokens: [
          { label: 'K (+1 fixed)', value: 'potassium', tone: 'cation' },
          { label: 'PO₄³⁻ Ion', value: 'phosphate', tone: 'anion' },
          { label: 'Name', value: 'potassium phosphate', tone: 'result' },
        ],
        arrowNote: 'Watch -ate vs -ite vs -ide carefully',
      },
      {
        id: 'v6-s5',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Fixed Metal + Polyatomic Ion Recap',
        narration:
          'Fantastic! Keep the polyatomic ion ending intact (-ate or -ite), skip Roman numerals on fixed metals, and never read subscripts aloud. Now try the assessment!',
        recapPoints: [
          'Spot the polyatomic group (NO3-, PO4^3-, SO4^2-, CO3^2-) and keep its exact name.',
          'Never change a polyatomic ion ending to "-ide" (nitrate stays nitrate).',
          'Read Ca(NO3)2 as calcium nitrate and K3PO4 as potassium phosphate.',
        ],
      },
    ],
  },
  {
    id: 'v7',
    ruleId: 7,
    title: 'Subtopic 7: Metal (variable) + Polyatomic Ion',
    shortTitle: '7. Variable Metal + Polyatomic Ion',
    subtitle: 'Combining dual metal naming (Stock first, Traditional second) with polyatomic ions.',
    caseBadge: 'CASE B · DUAL METHOD',
    accentHex: '#2f80ed',
    accentBgHex: '#e7f2ff',
    thumbnailFormula: 'CuSO4',
    scenes: [
      {
        id: 'v7-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Blue Copper Crystals CuSO4 and Iron Salt FeSO4!',
        narration:
          'Welcome! Look at bright blue CuSO4 crystals and pale green FeSO4. Both pair a variable-charge metal with the sulfate polyatomic ion—so we combine Subtopic 3 and Subtopic 6!',
        tokens: [
          { label: 'Cu (+2) + SO₄²⁻', value: 'CuSO4', isFormula: true, tone: 'stock' },
          { label: 'Fe (+2) + SO₄²⁻', value: 'FeSO4', isFormula: true, tone: 'traditional' },
        ],
      },
      {
        id: 'v7-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: 'STOCK Name First + Polyatomic Ion · TRADITIONAL Name + Polyatomic Ion',
        narration:
          'Here is the rule: determine the variable metal charge from the polyatomic ion, write the Stock metal name with its Roman numeral first—or the Traditional -ous/-ic name—then follow with the intact polyatomic ion name.',
        highlightRule:
          '1) STOCK (First): Metal (Roman numeral) + polyatomic ion.  2) TRADITIONAL: Latin -ous/-ic + polyatomic ion.',
      },
      {
        id: 'v7-s3',
        label: 'CuSO4',
        visualKind: 'dual-method',
        gesture: 'point',
        headline: 'Worked Example: CuSO4 → copper (II) sulfate / cupric sulfate',
        narration:
          'In CuSO4, sulfate is always -2, so one copper atom must be +2, copper higher state. Stock comes first: copper (II) sulfate. Traditional is cupric sulfate.',
        formula: 'CuSO4',
        formulaCaption: 'SO₄ is -2 → Cu must be +2 (higher state of +1/+2)',
        tokens: [
          { label: 'STOCK (First)', value: 'copper (II) sulfate', tone: 'stock' },
          { label: 'TRADITIONAL', value: 'cupric sulfate', tone: 'traditional' },
        ],
        arrowNote: 'Higher copper (+2) = (II) in Stock, cupric in Traditional',
      },
      {
        id: 'v7-s4',
        label: 'FeSO4',
        visualKind: 'dual-method',
        gesture: 'point',
        headline: 'Compare FeSO4 → iron (II) sulfate / ferrous sulfate',
        narration:
          'Now check FeSO4. Because sulfate is -2, iron is +2, iron lower state. First by Stock: iron (II) sulfate. By Traditional: ferrous sulfate.',
        formula: 'FeSO4',
        formulaCaption: 'SO₄ is -2 → Fe must be +2 (lower state of +2/+3)',
        tokens: [
          { label: 'STOCK (First)', value: 'iron (II) sulfate', tone: 'stock' },
          { label: 'TRADITIONAL', value: 'ferrous sulfate', tone: 'traditional' },
        ],
        arrowNote: 'Lower iron (+2) = (II) in Stock, ferrous in Traditional',
      },
      {
        id: 'v7-s5',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Variable Metal + Polyatomic Ion Recap',
        narration:
          'Excellent mastery! Use the polyatomic ion charge to find the metal charge, give the Stock Roman numeral name first, and keep the polyatomic ion name untouched. Now try the assessment!',
        recapPoints: [
          'Use the known polyatomic ion charge (like SO4 2- = -2) to deduce the metal charge.',
          'STOCK (first): copper (II) sulfate, iron (II) sulfate.',
          'TRADITIONAL: cupric sulfate (+2 higher), ferrous sulfate (+2 lower).',
        ],
      },
    ],
  },
  {
    id: 'v8',
    ruleId: 8,
    title: 'Subtopic 8: Ternary Acids (Hydrogen + Polyatomic Ion)',
    shortTitle: '8. Ternary Acids',
    subtitle: 'Converting -ate → -ic acid and -ite → -ous acid (and spotting neutral H2O!).',
    caseBadge: 'CASE B · TERNARY ACID',
    accentHex: '#7d4cdb',
    accentBgHex: '#f1ecff',
    thumbnailFormula: 'H2SO4',
    scenes: [
      {
        id: 'v8-s1',
        label: 'Hook',
        visualKind: 'hook',
        gesture: 'wave',
        headline: 'Car Battery Acid H2SO4 Contains Oxygen — So NO "hydro-"!',
        narration:
          'Welcome to our final subtopic! Look at H2SO4 from car batteries and HNO2. Because both carry oxygen inside a polyatomic ion, they NEVER use the "hydro-" prefix!',
        tokens: [
          { label: 'From sulfate (-ate)', value: 'H2SO4', isFormula: true, tone: 'stock' },
          { label: 'From nitrite (-ite)', value: 'HNO2', isFormula: true, tone: 'traditional' },
        ],
      },
      {
        id: 'v8-s2',
        label: 'The Rule',
        visualKind: 'rule',
        gesture: 'point',
        headline: '-ate becomes -ic acid · -ite becomes -ous acid (NO hydro-)',
        narration:
          'Here is the one-sentence rule: take the polyatomic ion name inside an oxyacid, change "-ate" to "-ic acid" or "-ite" to "-ous acid", and never add "hydro-".',
        highlightRule:
          'Change the polyatomic ion "-ate" → "-ic acid" and "-ite" → "-ous acid" (NO "hydro-" prefix when oxygen is present).',
      },
      {
        id: 'v8-s3',
        label: 'H2SO4',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Worked Example: H2SO4 → sulfuric acid (sulfate → -ic)',
        narration:
          'Check H2SO4. SO4 2- is sulfate, ending in -ate. Switching -ate to -ic acid turns sulfate into sulfuric acid—notice there is zero "hydro-" at the front.',
        formula: 'H2SO4',
        formulaCaption: 'SO₄²⁻ = sulfate (-ate) → sulfuric acid',
        tokens: [
          { label: 'Polyatomic Ion', value: 'sulfate (-ate)', tone: 'cation' },
          { label: 'Conversion', value: '-ate → -ic', tone: 'stock' },
          { label: 'Acid Name', value: 'sulfuric acid', tone: 'result' },
        ],
        arrowNote: 'Memory trick: "I ATE something ICky"',
      },
      {
        id: 'v8-s4',
        label: 'HNO2',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Second Example: HNO2 → nitrous acid (nitrite → -ous)',
        narration:
          'Now compare HNO2. NO2- is nitrite, ending in -ite. Switching -ite to -ous acid makes nitrous acid. Remember: "-ite" goes with "-ous"!',
        formula: 'HNO2',
        formulaCaption: 'NO₂⁻ = nitrite (-ite) → nitrous acid',
        tokens: [
          { label: 'Polyatomic Ion', value: 'nitrite (-ite)', tone: 'cation' },
          { label: 'Conversion', value: '-ite → -ous', tone: 'traditional' },
          { label: 'Acid Name', value: 'nitrous acid', tone: 'result' },
        ],
        arrowNote: 'Memory trick: "Sprites are deliciOUS" (-ite → -ous)',
      },
      {
        id: 'v8-s5',
        label: 'H2O Trap!',
        visualKind: 'example',
        gesture: 'point',
        headline: 'Watch Out! H2O Is Neutral Water, NOT an Acid!',
        narration:
          'Watch out for a classic trick question: H2O starts with H and has oxygen, but H2O is a neutral molecule named water—it does NOT follow any acid naming rule.',
        formula: 'H2O',
        formulaCaption: 'Pure H₂O is neutral water, never an acid name!',
        tokens: [
          { label: 'Neutral Substance', value: 'H2O', isFormula: true, tone: 'neutral' },
          { label: 'Correct Name', value: 'water', tone: 'result' },
        ],
        arrowNote: 'Never call H2O "hydroxidic" or "hydroxic acid"',
      },
      {
        id: 'v8-s6',
        label: 'Recap',
        visualKind: 'recap',
        gesture: 'thumbsUp',
        headline: 'Ternary Oxyacids Complete Recap',
        narration:
          'Congratulations on finishing all 8 subtopics! Remember -ate becomes -ic acid, -ite becomes -ous acid with no hydro-, and H2O is always water. Now try the assessment!',
        recapPoints: [
          'Oxygen inside the polyatomic ion means NEVER use "hydro-".',
          'Polyatomic "-ate" → "-ic acid" (H2SO4 = sulfuric acid); "-ite" → "-ous acid" (HNO2 = nitrous acid).',
          'H2O is neutral water and does not follow acid naming rules.',
        ],
      },
    ],
  },
];
