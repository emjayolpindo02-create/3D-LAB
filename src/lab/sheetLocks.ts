import { SheetRuleOverride, SheetRuleOverrides, TOTAL_RULES } from './progression';

export const LOCK_SHEET_TAB_NAME = 'Rule Locks';

export const LOCK_SHEET_HEADERS = [
  'Student Email or ID',
  'Student Name',
  'Rule 1',
  'Rule 2',
  'Rule 3',
  'Rule 4',
  'Rule 5',
  'Rule 6',
  'Rule 7',
  'Rule 8',
  'Notes',
] as const;

export interface ClassLockSheetRow {
  studentKey: string;
  studentName: string;
  overrides: SheetRuleOverrides;
  notes: string;
}

export interface ResolvedStudentLocks {
  matchedRow: ClassLockSheetRow | null;
  usedDefault: boolean;
  overrides: SheetRuleOverrides;
}

/**
 * Parses a single cell from the Google Sheet Rule Locks tab.
 */
export function parseSheetLockCell(raw: string | undefined | null): SheetRuleOverride | null {
  const val = String(raw ?? '')
    .trim()
    .toUpperCase();

  if (!val || val === 'AUTO' || val === 'DEFAULT') {
    return 'auto';
  }
  if (
    val === 'UNLOCKED' ||
    val === 'OPEN' ||
    val === 'UNLOCK' ||
    val === 'YES' ||
    val === 'TRUE' ||
    val === '1'
  ) {
    return 'unlocked';
  }
  if (
    val === 'LOCKED' ||
    val === 'LOCK' ||
    val === 'CLOSED' ||
    val === 'NO' ||
    val === 'FALSE' ||
    val === '0'
  ) {
    return 'locked';
  }
  if (val === 'PASSED' || val === 'PASS' || val === 'DONE') {
    return 'passed';
  }
  return null;
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  for (const c of candidates) {
    const idx = normalized.indexOf(c.toLowerCase());
    if (idx !== -1) return idx;
  }
  for (const c of candidates) {
    const idx = normalized.findIndex((h) => h.includes(c.toLowerCase()));
    if (idx !== -1) return idx;
  }
  return -1;
}

function findRuleColumnIndex(headers: string[], ruleId: number): number {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  const exactMatches = [
    `rule ${ruleId}`,
    `rule${ruleId}`,
    `r${ruleId}`,
    String(ruleId),
  ];
  for (const m of exactMatches) {
    const idx = normalized.indexOf(m);
    if (idx !== -1) return idx;
  }
  return normalized.findIndex((h) => new RegExp(`\\brule\\s*${ruleId}\\b`).test(h));
}

/**
 * Parses 2D string rows from a Google Sheet Rule Locks tab into structured per-student rows.
 */
export function parseRuleLocksFromSheetValues(values: string[][]): ClassLockSheetRow[] {
  if (!values || values.length === 0) return [];

  const headers = values[0].map((v) => String(v ?? ''));
  const keyCol = findColumnIndex(headers, [
    'student email or id',
    'email',
    'student id',
    'login',
    'student',
  ]);
  const nameCol = findColumnIndex(headers, ['student name', 'name']);
  const notesCol = findColumnIndex(headers, ['notes', 'note', 'remarks']);

  const ruleCols: Record<number, number> = {};
  for (let id = 1; id <= TOTAL_RULES; id++) {
    const col = findRuleColumnIndex(headers, id);
    if (col !== -1) {
      ruleCols[id] = col;
    }
  }

  const effectiveKeyCol = keyCol !== -1 ? keyCol : 0;
  const effectiveNameCol = nameCol !== -1 ? nameCol : 1;

  const parsed: ClassLockSheetRow[] = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r] ?? [];
    const studentKey = String(row[effectiveKeyCol] ?? '').trim();
    const studentName = String(row[effectiveNameCol] ?? '').trim();
    if (!studentKey && !studentName) continue;

    const overrides: SheetRuleOverrides = {};
    for (let id = 1; id <= TOTAL_RULES; id++) {
      const col = ruleCols[id] ?? 1 + id;
      const cellOverride = parseSheetLockCell(row[col]);
      if (cellOverride) {
        overrides[id] = cellOverride;
      }
    }

    parsed.push({
      studentKey,
      studentName,
      overrides,
      notes: notesCol !== -1 ? String(row[notesCol] ?? '').trim() : '',
    });
  }

  return parsed;
}

/**
 * Resolves rule overrides for a logged-in student (matching Email/ID first, then Name, then DEFAULT/ALL).
 */
export function resolveStudentRuleLocks(
  rows: ClassLockSheetRow[],
  studentIdentifier: string,
  studentName?: string,
): ResolvedStudentLocks {
  const normId = studentIdentifier.trim().toLowerCase();
  const normName = (studentName ?? '').trim().toLowerCase();

  let matched: ClassLockSheetRow | null = null;
  if (normId) {
    matched =
      rows.find((r) => r.studentKey.trim().toLowerCase() === normId) ?? null;
  }
  if (!matched && normName) {
    matched =
      rows.find(
        (r) =>
          r.studentName.trim().toLowerCase() === normName ||
          r.studentKey.trim().toLowerCase() === normName,
      ) ?? null;
  }
  if (matched) {
    return {
      matchedRow: matched,
      usedDefault: false,
      overrides: matched.overrides,
    };
  }

  const fallback =
    rows.find((r) => {
      const k = r.studentKey.trim().toUpperCase();
      return k === 'DEFAULT' || k === 'ALL' || k === '*';
    }) ?? null;

  return {
    matchedRow: fallback,
    usedDefault: Boolean(fallback),
    overrides: fallback ? fallback.overrides : {},
  };
}

export function formatOverrideCell(override: SheetRuleOverride | undefined): string {
  if (override === 'unlocked') return 'UNLOCKED';
  if (override === 'locked') return 'LOCKED';
  if (override === 'passed') return 'PASSED';
  return 'AUTO';
}

export function serializeLockRowsForSheet(rows: ClassLockSheetRow[]): string[][] {
  const out: string[][] = [[...LOCK_SHEET_HEADERS]];
  for (const row of rows) {
    const cells: string[] = [row.studentKey, row.studentName];
    for (let id = 1; id <= TOTAL_RULES; id++) {
      cells.push(formatOverrideCell(row.overrides[id]));
    }
    cells.push(row.notes || '');
    out.push(cells);
  }
  return out;
}

export function buildDefaultLockSheetRows(
  studentEmailOrId?: string,
  studentName?: string,
): ClassLockSheetRow[] {
  const rows: ClassLockSheetRow[] = [
    {
      studentKey: 'DEFAULT',
      studentName: 'All Students (Default)',
      overrides: {
        1: 'unlocked',
        2: 'auto',
        3: 'auto',
        4: 'auto',
        5: 'auto',
        6: 'auto',
        7: 'auto',
        8: 'auto',
      },
      notes: 'Use UNLOCKED, LOCKED, PASSED, or AUTO per rule',
    },
  ];

  if (studentEmailOrId?.trim()) {
    rows.push({
      studentKey: studentEmailOrId.trim(),
      studentName: studentName?.trim() || studentEmailOrId.trim(),
      overrides: {
        1: 'unlocked',
        2: 'auto',
        3: 'auto',
        4: 'auto',
        5: 'auto',
        6: 'auto',
        7: 'auto',
        8: 'auto',
      },
      notes: 'Student row',
    });
  }

  return rows;
}
