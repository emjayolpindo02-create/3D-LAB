import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { formatSheetRange, SCORE_SHEET_HEADERS } from './scoreExport';
import {
  buildDefaultLockSheetRows,
  ClassLockSheetRow,
  LOCK_SHEET_TAB_NAME,
  parseRuleLocksFromSheetValues,
  serializeLockRowsForSheet,
} from './sheetLocks';

export const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'] as const;

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Keep OAuth access token strictly in memory — never persist in localStorage or sessionStorage.
let cachedAccessToken: string | null = null;

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

export interface AppendScoresResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
  updatedRange: string;
  updatedRows: number;
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get Google Sheets access token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

async function parseGoogleApiError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: { message?: string } };
    if (data?.error?.message) {
      return data.error.message;
    }
  } catch {
    // ignore JSON error
  }
  return `${fallback} (HTTP ${res.status})`;
}

export function findLockSheetTab(sheetTitles: string[]): string | null {
  const exact = sheetTitles.find(
    (t) => t.trim().toLowerCase() === LOCK_SHEET_TAB_NAME.toLowerCase(),
  );
  if (exact) return exact;
  return sheetTitles.find((t) => /lock/i.test(t)) ?? null;
}

/**
 * Fetches spreadsheet title and actual tab names (never hardcodes "Sheet1").
 */
export async function fetchSpreadsheetMetadata(
  spreadsheetId: string,
  accessToken: string,
): Promise<SpreadsheetMetadata> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId,
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(
      await parseGoogleApiError(res, 'Unable to load Google Spreadsheet metadata'),
    );
  }
  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const sheetTitles = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title ?? 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ??
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
    sheetTitles,
  };
}

/**
 * Creates a classroom Google Sheet with both "I-LAB Scores" and "Rule Locks" tabs.
 */
export async function createScoreSpreadsheet(
  studentName: string,
  accessToken: string,
  studentEmailOrId?: string,
): Promise<SpreadsheetMetadata> {
  const scoresTabTitle = 'I-LAB Scores';
  const locksTabTitle = LOCK_SHEET_TAB_NAME;
  const cleanTitle = studentName.trim()
    ? `I-LAB Chemistry Classroom — ${studentName.trim()}`
    : 'I-LAB Chemistry Classroom';

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: cleanTitle },
      sheets: [
        { properties: { title: scoresTabTitle } },
        { properties: { title: locksTabTitle } },
      ],
    }),
  });

  if (!createRes.ok) {
    throw new Error(await parseGoogleApiError(createRes, 'Could not create Google Sheet'));
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const actualScoresTab = created.sheets?.[0]?.properties?.title ?? scoresTabTitle;
  const actualLocksTab = created.sheets?.[1]?.properties?.title ?? locksTabTitle;

  const scoresRange = formatSheetRange(actualScoresTab, 'A1');
  const locksRange = formatSheetRange(actualLocksTab, 'A1');
  const defaultLockRows = serializeLockRowsForSheet(
    buildDefaultLockSheetRows(studentEmailOrId, studentName),
  );

  const batchRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      created.spreadsheetId,
    )}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: scoresRange,
            majorDimension: 'ROWS',
            values: [[...SCORE_SHEET_HEADERS]],
          },
          {
            range: locksRange,
            majorDimension: 'ROWS',
            values: defaultLockRows,
          },
        ],
      }),
    },
  );

  if (!batchRes.ok) {
    throw new Error(
      await parseGoogleApiError(batchRes, 'Created sheet but failed initializing tabs'),
    );
  }

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title ?? cleanTitle,
    spreadsheetUrl:
      created.spreadsheetUrl ??
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(created.spreadsheetId)}/edit`,
    sheetTitles: [actualScoresTab, actualLocksTab],
  };
}

/**
 * Reads per-student rule lock rows from the selected tab (read-only GET).
 */
export async function fetchRuleLocksFromSheet(
  spreadsheetId: string,
  lockSheetTitle: string,
  accessToken: string,
): Promise<ClassLockSheetRow[]> {
  const range = formatSheetRange(lockSheetTitle, 'A1:K200');
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId,
  )}/values/${encodeURIComponent(range)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res, 'Failed to read Rule Locks tab'));
  }
  const data = (await res.json()) as { values?: string[][] };
  return parseRuleLocksFromSheetValues(data.values ?? []);
}

/**
 * Writes updated per-student rule locks back to the Rule Locks tab (caller must confirm first).
 */
export async function saveRuleLocksToSheet(
  spreadsheetId: string,
  lockSheetTitle: string,
  rows: ClassLockSheetRow[],
  accessToken: string,
): Promise<void> {
  const values = serializeLockRowsForSheet(rows);
  const clearRange = formatSheetRange(lockSheetTitle, 'A1:K200');
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId,
    )}/values/${encodeURIComponent(clearRange)}:clear`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );

  const writeRange = formatSheetRange(lockSheetTitle, 'A1');
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId,
    )}/values/${encodeURIComponent(writeRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: writeRange,
        majorDimension: 'ROWS',
        values,
      }),
    },
  );

  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res, 'Failed to save Rule Locks to Google Sheet'));
  }
}

/**
 * Appends student score rows into the selected sheet tab.
 */
export async function appendScoresToSheet(
  spreadsheetId: string,
  sheetTitle: string,
  rows: (string | number)[][],
  accessToken: string,
): Promise<AppendScoresResult> {
  const range = formatSheetRange(sheetTitle, 'A1');
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId,
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: rows,
      }),
    },
  );

  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res, 'Failed to append scores to Google Sheet'));
  }

  const data = (await res.json()) as {
    spreadsheetId?: string;
    updates?: {
      updatedRange?: string;
      updatedRows?: number;
    };
  };

  return {
    spreadsheetId: data.spreadsheetId ?? spreadsheetId,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
    updatedRange: data.updates?.updatedRange ?? range,
    updatedRows: data.updates?.updatedRows ?? rows.length,
  };
}
