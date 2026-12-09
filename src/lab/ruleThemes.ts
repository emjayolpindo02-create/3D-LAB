export interface RuleColorTheme {
  id: number;
  hex: number;
  coverHex: number;
  primaryHex: string;
  lightHex: string;
  cardRgba: string;
  badgeBgClass: string;
  borderClass: string;
  cardBgClass: string;
  kickerTextClass: string;
  headerGradientClass: string;
}

export const RULE_THEMES: Record<number, RuleColorTheme> = {
  1: {
    id: 1,
    hex: 0x0284c7,
    coverHex: 0x0369a1,
    primaryHex: '#0284c7',
    lightHex: '#38bdf8',
    cardRgba: 'rgba(10, 38, 68, 0.96)',
    badgeBgClass: 'bg-sky-600 text-white',
    borderClass: 'border-sky-400/70',
    cardBgClass: 'bg-sky-950/45 hover:bg-sky-900/55 border-sky-400/60',
    kickerTextClass: 'text-sky-300',
    headerGradientClass: 'from-sky-950/80 via-slate-900 to-slate-900',
  },
  2: {
    id: 2,
    hex: 0x0891b2,
    coverHex: 0x0e7490,
    primaryHex: '#0891b2',
    lightHex: '#22d3ee',
    cardRgba: 'rgba(8, 45, 58, 0.96)',
    badgeBgClass: 'bg-cyan-600 text-white',
    borderClass: 'border-cyan-400/70',
    cardBgClass: 'bg-cyan-950/40 hover:bg-cyan-900/50 border-cyan-400/55',
    kickerTextClass: 'text-cyan-300',
    headerGradientClass: 'from-cyan-950/80 via-slate-900 to-slate-900',
  },
  3: {
    id: 3,
    hex: 0x7c3aed,
    coverHex: 0x6d28d9,
    primaryHex: '#7c3aed',
    lightHex: '#a78bfa',
    cardRgba: 'rgba(38, 20, 74, 0.96)',
    badgeBgClass: 'bg-violet-600 text-white',
    borderClass: 'border-violet-400/70',
    cardBgClass: 'bg-violet-950/40 hover:bg-violet-900/50 border-violet-400/55',
    kickerTextClass: 'text-violet-300',
    headerGradientClass: 'from-violet-950/80 via-slate-900 to-slate-900',
  },
  4: {
    id: 4,
    hex: 0xdb2777,
    coverHex: 0xbe185d,
    primaryHex: '#db2777',
    lightHex: '#f472b6',
    cardRgba: 'rgba(62, 16, 46, 0.96)',
    badgeBgClass: 'bg-pink-600 text-white',
    borderClass: 'border-pink-400/70',
    cardBgClass: 'bg-pink-950/40 hover:bg-pink-900/50 border-pink-400/55',
    kickerTextClass: 'text-pink-300',
    headerGradientClass: 'from-pink-950/80 via-slate-900 to-slate-900',
  },
  5: {
    id: 5,
    hex: 0xea580c,
    coverHex: 0xc2410c,
    primaryHex: '#ea580c',
    lightHex: '#fb923c',
    cardRgba: 'rgba(62, 26, 12, 0.96)',
    badgeBgClass: 'bg-orange-600 text-white',
    borderClass: 'border-orange-400/70',
    cardBgClass: 'bg-orange-950/40 hover:bg-orange-900/50 border-orange-400/55',
    kickerTextClass: 'text-orange-300',
    headerGradientClass: 'from-orange-950/80 via-slate-900 to-slate-900',
  },
  6: {
    id: 6,
    hex: 0x0d9488,
    coverHex: 0x0f766e,
    primaryHex: '#0d9488',
    lightHex: '#2dd4bf',
    cardRgba: 'rgba(10, 48, 46, 0.96)',
    badgeBgClass: 'bg-teal-600 text-white',
    borderClass: 'border-teal-400/70',
    cardBgClass: 'bg-teal-950/40 hover:bg-teal-900/50 border-teal-400/55',
    kickerTextClass: 'text-teal-300',
    headerGradientClass: 'from-teal-950/80 via-slate-900 to-slate-900',
  },
  7: {
    id: 7,
    hex: 0x4f46e5,
    coverHex: 0x4338ca,
    primaryHex: '#4f46e5',
    lightHex: '#818cf8',
    cardRgba: 'rgba(24, 24, 72, 0.96)',
    badgeBgClass: 'bg-indigo-600 text-white',
    borderClass: 'border-indigo-400/70',
    cardBgClass: 'bg-indigo-950/40 hover:bg-indigo-900/50 border-indigo-400/55',
    kickerTextClass: 'text-indigo-300',
    headerGradientClass: 'from-indigo-950/80 via-slate-900 to-slate-900',
  },
  8: {
    id: 8,
    hex: 0xd97706,
    coverHex: 0xb45309,
    primaryHex: '#d97706',
    lightHex: '#fbbf24',
    cardRgba: 'rgba(58, 36, 10, 0.96)',
    badgeBgClass: 'bg-amber-600 text-white',
    borderClass: 'border-amber-400/70',
    cardBgClass: 'bg-amber-950/40 hover:bg-amber-900/50 border-amber-400/55',
    kickerTextClass: 'text-amber-300',
    headerGradientClass: 'from-amber-950/80 via-slate-900 to-slate-900',
  },
};

export function getRuleTheme(ruleId: number): RuleColorTheme {
  return RULE_THEMES[ruleId] ?? RULE_THEMES[1];
}
