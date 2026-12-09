import { ProgressionState, TOTAL_RULES } from './progression';
import { NOMENCLATURE_RULES } from './rulesData';

export const SCORE_SHEET_HEADERS = [
  'Timestamp',
  'Student Name',
  'Email / Section',
  'Rule #',
  'Rule Title',
  'Score',
  'Total Items',
  'Percentage',
  'Status',
  'Total Rules Passed',
] as const;

export interface BuildScoreRowsParams {
  studentName: string;
  studentEmailOrSection: string;
  progression: ProgressionState;
  selectedRuleIds?: number[];
  now?: Date;
}

/**
 * Extracts a Google Spreadsheet ID from either a full docs.google.com URL or a raw ID.
 */
export function parseSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Escapes a single tab name for A1 notation (wraps in single quotes, doubles internal quotes).
 */
export function formatSheetRange(sheetTitle: string, a1Cell = 'A1'): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'!${a1Cell}`;
}

/**
 * Builds spreadsheet rows (1 row per rule with a recorded score or passed date).
 */
export function buildScoreSheetRows({
  studentName,
  studentEmailOrSection,
  progression,
  selectedRuleIds,
  now = new Date(),
}: BuildScoreRowsParams): (string | number)[][] {
  const cleanName = studentName.trim() || 'Student';
  const cleanContact = studentEmailOrSection.trim() || 'N/A';
  const totalPassed = Object.keys(progression.passedRules).length;
  const targetIds = selectedRuleIds?.length
    ? selectedRuleIds
    : NOMENCLATURE_RULES.map((r) => r.id);

  const rows: (string | number)[][] = [];
  const defaultStamp = now.toISOString();

  for (const ruleId of targetIds) {
    const rule = NOMENCLATURE_RULES.find((r) => r.id === ruleId);
    if (!rule) continue;

    const scoreRec = progression.ruleScores?.[ruleId];
    const passedDate = progression.passedRules[ruleId];

    if (!scoreRec && !passedDate) {
      continue;
    }

    const score = scoreRec ? scoreRec.score : 7;
    const total = scoreRec ? scoreRec.total : rule.assessment.length;
    const passed = Boolean(scoreRec?.passed || passedDate);
    const pct = total > 0 ? `${Math.round((score / total) * 100)}%` : '0%';
    const timestamp = scoreRec?.timestamp ?? passedDate ?? defaultStamp;

    rows.push([
      timestamp,
      cleanName,
      cleanContact,
      `Rule ${ruleId}`,
      rule.title,
      score,
      total,
      pct,
      passed ? 'Passed' : 'Needs Review',
      `${totalPassed} / ${TOTAL_RULES}`,
    ]);
  }

  return rows;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildScoreCsv(params: BuildScoreRowsParams): string {
  const rows = buildScoreSheetRows(params);
  const allRows: (string | number)[][] = [[...SCORE_SHEET_HEADERS], ...rows];
  return allRows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}
