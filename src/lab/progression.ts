export type RuleLockStatus =
  | 'passed'
  | 'unlocked'
  | 'locked-next-day'
  | 'locked-previous'
  | 'locked-sheet';

export type SheetRuleOverride = 'unlocked' | 'locked' | 'passed' | 'auto';
export type SheetRuleOverrides = Partial<Record<number, SheetRuleOverride>>;

export interface RuleScoreRecord {
  ruleId: number;
  score: number;
  total: number;
  passed: boolean;
  date: string;
  timestamp: string;
}

export interface ProgressionState {
  /** Maps ruleId (1..8) -> local calendar date string "YYYY-MM-DD" when passed */
  passedRules: Record<number, string>;
  /** Maps ruleId (1..8) -> latest/best recorded assessment attempt */
  ruleScores?: Record<number, RuleScoreRecord>;
}

export interface RuleAccessInfo {
  ruleId: number;
  status: RuleLockStatus;
  canOpen: boolean;
  passedDate: string | null;
  unlockDate: string | null;
  reason: string;
  controlledBySheet?: boolean;
}

export const PROGRESSION_STORAGE_KEY = 'chem_lab_rule_progression_v1';
export const TOTAL_RULES = 8;

/**
 * Formats a Date into local calendar date "YYYY-MM-DD".
 */
export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns the next local calendar date "YYYY-MM-DD" after a given dateKey.
 */
export function getNextLocalDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const next = new Date(y, (m || 1) - 1, (d || 1) + 1);
  return toLocalDateKey(next);
}

/**
 * Returns milliseconds remaining until the next local midnight from `now`.
 */
export function getMsUntilNextDay(now: Date): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function createInitialProgression(): ProgressionState {
  return { passedRules: {}, ruleScores: {} };
}

export function loadProgressionState(): ProgressionState {
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return createInitialProgression();
    const parsed = JSON.parse(raw) as Partial<ProgressionState>;
    if (!parsed || typeof parsed.passedRules !== 'object' || !parsed.passedRules) {
      return createInitialProgression();
    }
    const clean: Record<number, string> = {};
    for (let id = 1; id <= TOTAL_RULES; id++) {
      const val = (parsed.passedRules as Record<string, unknown>)[String(id)];
      if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        clean[id] = val;
      }
    }

    const cleanScores: Record<number, RuleScoreRecord> = {};
    if (parsed.ruleScores && typeof parsed.ruleScores === 'object') {
      for (let id = 1; id <= TOTAL_RULES; id++) {
        const rec = (parsed.ruleScores as Record<string, unknown>)[String(id)] as
          | Partial<RuleScoreRecord>
          | undefined;
        if (
          rec &&
          typeof rec.score === 'number' &&
          typeof rec.total === 'number' &&
          rec.total > 0 &&
          typeof rec.passed === 'boolean' &&
          typeof rec.date === 'string'
        ) {
          cleanScores[id] = {
            ruleId: id,
            score: rec.score,
            total: rec.total,
            passed: rec.passed,
            date: rec.date,
            timestamp: typeof rec.timestamp === 'string' ? rec.timestamp : rec.date,
          };
        }
      }
    }

    return { passedRules: clean, ruleScores: cleanScores };
  } catch {
    return createInitialProgression();
  }
}

export function saveProgressionState(state: ProgressionState): void {
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function getRuleAccessInfo(
  ruleId: number,
  state: ProgressionState,
  now: Date = new Date(),
  sheetOverrides?: SheetRuleOverrides,
): RuleAccessInfo {
  const today = toLocalDateKey(now);
  const passedDate = state.passedRules[ruleId] ?? null;
  const override = sheetOverrides?.[ruleId];

  if (override === 'locked') {
    return {
      ruleId,
      status: 'locked-sheet',
      canOpen: false,
      passedDate,
      unlockDate: null,
      controlledBySheet: true,
      reason: 'Locked for your student login in the connected Google Sheet.',
    };
  }

  if (override === 'passed') {
    return {
      ruleId,
      status: 'passed',
      canOpen: true,
      passedDate: passedDate ?? today,
      unlockDate: null,
      controlledBySheet: true,
      reason: 'Marked passed for your student login in the connected Google Sheet.',
    };
  }

  if (override === 'unlocked') {
    return {
      ruleId,
      status: passedDate ? 'passed' : 'unlocked',
      canOpen: true,
      passedDate,
      unlockDate: null,
      controlledBySheet: true,
      reason: passedDate
        ? `Passed on ${passedDate} (unlocked by Google Sheet).`
        : 'Unlocked for your student login via Google Sheet.',
    };
  }

  if (ruleId === 1) {
    return {
      ruleId,
      status: passedDate ? 'passed' : 'unlocked',
      canOpen: true,
      passedDate,
      unlockDate: null,
      reason: passedDate
        ? `Passed on ${passedDate}.`
        : 'Unlocked starting rule. Take the quiz at the back Assessment Table to begin unlocking Rule 2.',
    };
  }

  const prevRuleId = ruleId - 1;
  const prevPassedDate = state.passedRules[prevRuleId] ?? null;

  if (!prevPassedDate) {
    return {
      ruleId,
      status: 'locked-previous',
      canOpen: false,
      passedDate: null,
      unlockDate: null,
      reason: `Locked. Pass Rule ${prevRuleId}'s assessment at the back table first.`,
    };
  }

  if (today <= prevPassedDate) {
    const unlockDate = getNextLocalDateKey(prevPassedDate);
    return {
      ruleId,
      status: 'locked-next-day',
      canOpen: false,
      passedDate: null,
      unlockDate,
      reason: `Rule ${prevRuleId} passed! Wait until the next day (${unlockDate}) to unlock Rule ${ruleId}.`,
    };
  }

  return {
    ruleId,
    status: passedDate ? 'passed' : 'unlocked',
    canOpen: true,
    passedDate,
    unlockDate: null,
    reason: passedDate
      ? `Passed on ${passedDate}.`
      : `Unlocked! Take Rule ${ruleId}'s assessment at the back table to prepare Rule ${ruleId + 1}.`,
  };
}

export function recordRulePassed(
  state: ProgressionState,
  ruleId: number,
  now: Date = new Date(),
  sheetOverrides?: SheetRuleOverrides,
): ProgressionState {
  const access = getRuleAccessInfo(ruleId, state, now, sheetOverrides);
  if (!access.canOpen) {
    return state;
  }
  const existing = state.passedRules[ruleId];
  if (existing) {
    return state;
  }
  return {
    ...state,
    passedRules: {
      ...state.passedRules,
      [ruleId]: toLocalDateKey(now),
    },
  };
}

export function recordRuleScore(
  state: ProgressionState,
  ruleId: number,
  score: number,
  total: number,
  passed: boolean,
  now: Date = new Date(),
  sheetOverrides?: SheetRuleOverrides,
): ProgressionState {
  const access = getRuleAccessInfo(ruleId, state, now, sheetOverrides);
  if (!access.canOpen) {
    return state;
  }
  const dateKey = toLocalDateKey(now);
  const existing = state.ruleScores?.[ruleId];
  const nextScore: RuleScoreRecord = {
    ruleId,
    score: existing && existing.score > score && existing.passed && !passed ? existing.score : score,
    total,
    passed: Boolean(existing?.passed || passed),
    date: dateKey,
    timestamp: now.toISOString(),
  };

  let nextState: ProgressionState = {
    ...state,
    ruleScores: {
      ...(state.ruleScores ?? {}),
      [ruleId]: nextScore,
    },
  };

  if (passed) {
    nextState = recordRulePassed(nextState, ruleId, now, sheetOverrides);
  }

  return nextState;
}
