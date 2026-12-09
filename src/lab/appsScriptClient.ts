export type ServerRuleStatus =
  | 'passed'
  | 'unlocked'
  | 'locked-next-day'
  | 'locked-previous'
  | 'locked-sheet';

export interface RuleStatusItem {
  ruleId: number;
  ruleName: string;
  section: string;
  status: ServerRuleStatus;
  locked: boolean;
  passed: boolean;
  lockReason: string;
  opensOn: string | null;
  opensAtMs: number | null;
  attemptsUsed: number;
  maxAttempts: number | null;
  unlimitedAttempts: boolean;
}

export interface StudentSession {
  sessionToken: string;
  name: string;
  section: string;
}

export interface SheetConfigPayload {
  hasAllowedSections: boolean;
  maxAttempts: number | null;
  unlimitedAttempts: boolean;
  daysToWait: number;
  timeZone: string;
}

export interface RuleStatusPayload {
  name: string;
  section: string;
  serverNowMs: number;
  timeZone: string;
  daysToWait: number;
  maxAttempts: number | null;
  unlimitedAttempts: boolean;
  rules: RuleStatusItem[];
}

export type LoginResponsePayload =
  | {
      needsConfirmation: true;
      cleanName: string;
      cleanSection: string;
    }
  | (RuleStatusPayload & {
      needsConfirmation: false;
      sessionToken: string;
    });

export interface SubmitScorePayload {
  submitted: boolean;
  passed: boolean;
  attemptsExhausted: boolean;
  message: string;
  ruleId: number;
  attemptNo: number;
  maxAttempts: number | null;
  unlimitedAttempts: boolean;
  serverNowMs: number;
  rules: RuleStatusItem[];
}

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const SESSION_STORAGE_KEY = 'ilab_student_session_v3';
const API_URL_PLACEHOLDER = 'PASTE_YOUR_WEB_APP_URL_HERE';
const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwx2lP--Tr7VQFI9cY2mREhtfvIgQ5Z_7ypWVoL_sUDSbCsClTVasg4rvOdmHebGI9bRQ/exec';

export function getConfiguredApiUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_APPS_SCRIPT_URL;
  const w = window as unknown as { __ILAB_API_URL__?: string };
  const val = typeof w.__ILAB_API_URL__ === 'string' ? w.__ILAB_API_URL__.trim() : '';
  if (!val || val === API_URL_PLACEHOLDER) {
    return DEFAULT_APPS_SCRIPT_URL;
  }
  return val;
}

export function isUsingPreviewBackend(): boolean {
  const configured = getConfiguredApiUrl();
  if (configured && configured !== API_URL_PLACEHOLDER && /^https?:\/\//i.test(configured)) {
    return false;
  }
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );
}

function resolveEndpointUrl(): string | null {
  const configured = getConfiguredApiUrl();
  if (configured && configured !== API_URL_PLACEHOLDER && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ) {
    return '/api/apps-script-preview';
  }
  return null;
}

export async function callBackend<T>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<ApiResponse<T>> {
  const url = resolveEndpointUrl();
  if (!url) {
    return {
      ok: false,
      error: 'Cannot connect to the server. Check your internet connection.',
    };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...payload }),
    });

    if (!res.ok) {
      return {
        ok: false,
        error: `Server returned status ${res.status}. Please try again.`,
      };
    }

    const rawText = await res.text();
    const parsed = JSON.parse(rawText) as ApiResponse<T>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.ok !== 'boolean') {
      return {
        ok: false,
        error: 'Unexpected response from server.',
      };
    }
    return parsed;
  } catch {
    return {
      ok: false,
      error: 'Cannot connect to the server. Check your internet connection.',
    };
  }
}

export function loadSavedStudentSession(): StudentSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentSession>;
    if (
      typeof parsed.sessionToken !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.section !== 'string'
    ) {
      return null;
    }
    if (!parsed.sessionToken.trim() || !parsed.name.trim() || !parsed.section.trim()) return null;
    return {
      sessionToken: parsed.sessionToken,
      name: parsed.name,
      section: parsed.section,
    };
  } catch {
    return null;
  }
}

export function saveStudentSession(session: StudentSession | null): void {
  try {
    if (!session) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

/* Student-only API calls (Zero teacher endpoints, zero score numbers exposed) */

export function apiGetConfig() {
  return callBackend<SheetConfigPayload>('getConfig');
}

export function apiLogin(
  name: string,
  section: string,
  confirmed = false,
) {
  return callBackend<LoginResponsePayload>('login', {
    name,
    section,
    confirmed,
  });
}

export function apiGetRuleStatus(sessionToken: string, ruleId?: number) {
  return callBackend<RuleStatusPayload>(
    'getRuleStatus',
    typeof ruleId === 'number' ? { sessionToken, ruleId } : { sessionToken },
  );
}

export function apiSubmitScore(
  sessionToken: string,
  ruleId: number,
  answers: Array<{ id: string; answer: string }>,
  elapsedMs?: number,
) {
  return callBackend<SubmitScorePayload>('submitScore', {
    sessionToken,
    ruleId,
    answers,
    ...(typeof elapsedMs === 'number' ? { elapsedMs } : {}),
  });
}
