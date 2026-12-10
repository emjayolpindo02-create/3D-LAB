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

export function buildDefaultRuleStatusList(section = ''): RuleStatusItem[] {
  const names = [
    'Criss-Cross Method (Writing Formulas)',
    'Metal (1 oxidation no.) + Nonmetal',
    'Metal (variable oxidation no.) + Nonmetal',
    'Nonmetal + Nonmetal',
    'Binary Acids (Hydrogen + Halogen)',
    'Metal (1 oxidation no.) + Polyatomic Ion',
    'Metal (variable) + Polyatomic Ion',
    'Ternary Acids (Hydrogen + Polyatomic Ion)',
  ];
  return names.map((ruleName, idx) => {
    const ruleId = idx + 1;
    const locked = ruleId !== 1;
    return {
      ruleId,
      ruleName,
      section,
      status: locked ? 'locked-previous' : 'unlocked',
      locked,
      passed: false,
      lockReason: locked ? `Pass Rule ${ruleId - 1} first` : '',
      opensOn: null,
      opensAtMs: null,
      attemptsUsed: 0,
      maxAttempts: 3,
      unlimitedAttempts: false,
    };
  });
}

export function normalizeRuleStatusList(
  rawRules: unknown,
  fallbackSection = '',
): RuleStatusItem[] {
  const defaults = buildDefaultRuleStatusList(fallbackSection);
  if (!Array.isArray(rawRules)) {
    return defaults;
  }

  return defaults.map((fallbackItem) => {
    const match = rawRules.find(
      (entry): entry is Partial<RuleStatusItem> =>
        Boolean(entry && typeof entry === 'object' && Number((entry as Partial<RuleStatusItem>).ruleId) === fallbackItem.ruleId),
    );
    if (!match) return fallbackItem;

    const validStatus =
      match.status === 'passed' ||
      match.status === 'unlocked' ||
      match.status === 'locked-next-day' ||
      match.status === 'locked-previous' ||
      match.status === 'locked-sheet'
        ? match.status
        : fallbackItem.status;

    return {
      ruleId: fallbackItem.ruleId,
      ruleName:
        typeof match.ruleName === 'string' && match.ruleName.trim()
          ? match.ruleName
          : fallbackItem.ruleName,
      section: typeof match.section === 'string' ? match.section : fallbackSection,
      status: validStatus,
      locked: typeof match.locked === 'boolean' ? match.locked : fallbackItem.locked,
      passed: typeof match.passed === 'boolean' ? match.passed : fallbackItem.passed,
      lockReason: typeof match.lockReason === 'string' ? match.lockReason : fallbackItem.lockReason,
      opensOn: typeof match.opensOn === 'string' ? match.opensOn : null,
      opensAtMs: typeof match.opensAtMs === 'number' && Number.isFinite(match.opensAtMs) ? match.opensAtMs : null,
      attemptsUsed:
        typeof match.attemptsUsed === 'number' && Number.isFinite(match.attemptsUsed)
          ? match.attemptsUsed
          : 0,
      maxAttempts:
        match.maxAttempts === null
          ? null
          : typeof match.maxAttempts === 'number' && Number.isFinite(match.maxAttempts)
            ? match.maxAttempts
            : fallbackItem.maxAttempts,
      unlimitedAttempts:
        typeof match.unlimitedAttempts === 'boolean'
          ? match.unlimitedAttempts
          : fallbackItem.unlimitedAttempts,
    };
  });
}

export function normalizeRuleStatusPayload(
  raw: unknown,
  fallbackName = '',
  fallbackSection = '',
): RuleStatusPayload {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const section = typeof obj.section === 'string' ? obj.section : fallbackSection;
  const rawRules = Array.isArray(obj.rules)
    ? obj.rules
    : Array.isArray(obj.ruleStatuses)
      ? obj.ruleStatuses
      : Array.isArray(obj.statuses)
        ? obj.statuses
        : undefined;

  return {
    name: typeof obj.name === 'string' ? obj.name : fallbackName,
    section,
    serverNowMs:
      typeof obj.serverNowMs === 'number' && Number.isFinite(obj.serverNowMs)
        ? obj.serverNowMs
        : Date.now(),
    timeZone: typeof obj.timeZone === 'string' && obj.timeZone ? obj.timeZone : 'Asia/Manila',
    daysToWait:
      typeof obj.daysToWait === 'number' && Number.isFinite(obj.daysToWait)
        ? obj.daysToWait
        : 1,
    maxAttempts:
      obj.maxAttempts === null
        ? null
        : typeof obj.maxAttempts === 'number' && Number.isFinite(obj.maxAttempts)
          ? obj.maxAttempts
          : 3,
    unlimitedAttempts: Boolean(obj.unlimitedAttempts),
    rules: normalizeRuleStatusList(rawRules, section),
  };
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
    const parsed = JSON.parse(rawText) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.ok !== 'boolean') {
      return {
        ok: false,
        error: 'Unexpected response from server.',
      };
    }
    if (!parsed.ok) {
      return {
        ok: false,
        error: typeof parsed.error === 'string' && parsed.error ? parsed.error : 'Server request failed.',
      };
    }

    const unwrapped =
      parsed.data && typeof parsed.data === 'object'
        ? (parsed.data as T)
        : (parsed as unknown as T);
    return { ok: true, data: unwrapped };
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

export async function apiLogin(
  name: string,
  section: string,
  confirmed = false,
): Promise<ApiResponse<LoginResponsePayload>> {
  const res = await callBackend<Record<string, unknown>>('login', {
    name,
    section,
    confirmed,
  });
  if (!res.ok) return res;

  const data = res.data && typeof res.data === 'object' ? res.data : {};
  if (data.needsConfirmation === true) {
    return {
      ok: true,
      data: {
        needsConfirmation: true,
        cleanName: typeof data.cleanName === 'string' ? data.cleanName : name.trim(),
        cleanSection: typeof data.cleanSection === 'string' ? data.cleanSection : section.trim(),
      },
    };
  }

  const sessionToken = typeof data.sessionToken === 'string' ? data.sessionToken.trim() : '';
  if (!sessionToken) {
    return {
      ok: false,
      error: 'Server returned an incomplete login response. Please check your deployed Code.gs.',
    };
  }

  const normalized = normalizeRuleStatusPayload(data, name.trim(), section.trim());
  return {
    ok: true,
    data: {
      ...normalized,
      needsConfirmation: false,
      sessionToken,
    },
  };
}

export async function apiGetRuleStatus(
  sessionToken: string,
  ruleId?: number,
): Promise<ApiResponse<RuleStatusPayload>> {
  const res = await callBackend<Record<string, unknown>>(
    'getRuleStatus',
    typeof ruleId === 'number' ? { sessionToken, ruleId } : { sessionToken },
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: normalizeRuleStatusPayload(res.data),
  };
}

export async function apiSubmitScore(
  sessionToken: string,
  ruleId: number,
  answers: Array<{ id: string; answer: string }>,
  elapsedMs?: number,
): Promise<ApiResponse<SubmitScorePayload>> {
  const res = await callBackend<Record<string, unknown>>('submitScore', {
    sessionToken,
    ruleId,
    answers,
    ...(typeof elapsedMs === 'number' ? { elapsedMs } : {}),
  });
  if (!res.ok) return res;

  const data = res.data && typeof res.data === 'object' ? res.data : {};
  const normalized = normalizeRuleStatusPayload(data);
  return {
    ok: true,
    data: {
      submitted: Boolean(data.submitted ?? true),
      passed: Boolean(data.passed),
      attemptsExhausted: Boolean(data.attemptsExhausted),
      message: typeof data.message === 'string' ? data.message : 'Assessment graded.',
      ruleId:
        typeof data.ruleId === 'number' && Number.isFinite(data.ruleId)
          ? data.ruleId
          : ruleId,
      attemptNo:
        typeof data.attemptNo === 'number' && Number.isFinite(data.attemptNo)
          ? data.attemptNo
          : 1,
      maxAttempts: normalized.maxAttempts,
      unlimitedAttempts: normalized.unlimitedAttempts,
      serverNowMs: normalized.serverNowMs,
      rules: normalized.rules,
    },
  };
}
