import crypto from 'crypto';
import { AnswerSubmissionItem, gradeRuleAnswers, SERVER_ANSWER_KEYS } from './serverAnswerKeys';

export type RuleControlSetting = 'AUTO' | 'UNLOCKED' | 'LOCKED';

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

export interface StudentRecord {
  studentKey: string;
  fullName: string;
  section: string;
  dateRegistered: string;
  lastLogin: string;
  blocked: boolean;
}

export interface ProgressRecord {
  fullName: string;
  section: string;
  ruleId: number;
  attempts: number;
  bestScore: number; // Out of 10
  passed: boolean;
  datePassed: string;
  opensOn: string;
  studentOverride: RuleControlSetting;
  currentStatus: string;
}

export interface ScoreRow {
  timestamp: string;
  fullName: string;
  section: string;
  assessment: string;
  ruleId: number;
  score: number;
  total: number;
  percentageDecimal: number;
  passed: boolean;
  attemptNo: number;
}

export interface MonitorRow {
  fullName: string;
  section: string;
  blocked: boolean;
  passedCount: number;
  totalAttempts: number;
  ruleStatuses: Record<number, string>;
  lastLogin: string;
}

export interface SheetSettings {
  passingScore: number; // Items correct out of 10 (default 8)
  maxAttempts: number;
  unlimitedAttempts: boolean;
  daysToWait: number;
  timeZone: string;
  allowedSections: string[];
}

export interface PreviewServerStore {
  students: Record<string, StudentRecord>;
  rulesByColumn: Record<string, Record<number, RuleControlSetting>>;
  progress: Record<string, Record<number, ProgressRecord>>;
  scores: ScoreRow[];
  monitor: Record<string, MonitorRow>;
  settings: SheetSettings;
  sessionSecret: string;
  loginRateBuckets: Record<string, number>;
  submitRateBuckets: Record<string, number>;
  lastSubmitAtMs: Record<string, number>;
  assessmentViewedAtMs: Record<string, number>;
}

export const PREVIEW_RULE_TITLES: Record<number, string> = {
  1: 'Criss-Cross Method (Writing Formulas)',
  2: 'Metal (1 oxidation no.) + Nonmetal',
  3: 'Metal (variable oxidation no.) + Nonmetal',
  4: 'Nonmetal + Nonmetal',
  5: 'Binary Acids (Hydrogen + Halogen)',
  6: 'Metal (1 oxidation no.) + Polyatomic Ion',
  7: 'Metal (variable) + Polyatomic Ion',
  8: 'Ternary Acids (Hydrogen + Polyatomic Ion)',
};

const DEFAULT_TIME_ZONE = 'Asia/Manila';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
export const MIN_ASSESSMENT_TIME_MS = 5000;
export const LOGIN_MAX_ATTEMPTS_PER_MINUTE = 10;
export const SUBMIT_MAX_ATTEMPTS_PER_MINUTE_PER_RULE = 4;
export const SUBMIT_COOLDOWN_MS = 4000;

export function createPreviewStore(): PreviewServerStore {
  const defaultAutoMap = (): Record<number, RuleControlSetting> => {
    const map: Record<number, RuleControlSetting> = {};
    for (let id = 1; id <= 8; id++) {
      map[id] = 'AUTO';
    }
    return map;
  };

  return {
    students: {},
    rulesByColumn: {
      'ALL SECTIONS': defaultAutoMap(),
      '3F': defaultAutoMap(),
      '2F': defaultAutoMap(),
    },
    progress: {},
    scores: [],
    monitor: {},
    settings: {
      passingScore: 8,
      maxAttempts: 3,
      unlimitedAttempts: false,
      daysToWait: 1,
      timeZone: DEFAULT_TIME_ZONE,
      allowedSections: [],
    },
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    loginRateBuckets: {},
    submitRateBuckets: {},
    lastSubmitAtMs: {},
    assessmentViewedAtMs: {},
  };
}

export function sanitizeText(val: unknown, maxLen: number): string {
  if (val === null || val === undefined) return '';
  const s = String(val).replace(/\s+/g, ' ').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

export function normalizeSectionKey(val: unknown): string {
  return sanitizeText(val, 60).replace(/\s+/g, '').toLowerCase();
}

export function normalizeSectionDisplay(val: unknown): string {
  return sanitizeText(val, 60).replace(/\s+/g, '').toUpperCase();
}

export function normalizeNameKey(val: unknown): string {
  return sanitizeText(val, 120).toLowerCase();
}

export function getStudentKey(section: unknown, name: unknown): string {
  return `${normalizeSectionKey(section)}|${normalizeNameKey(name)}`;
}

export function toProperCase(name: unknown): string {
  const cleaned = sanitizeText(name, 120);
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function safeSheetCellText(text: unknown): string {
  const s = String(text ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    return `'${s}`;
  }
  return s;
}

function normalizeControlState(val: unknown): RuleControlSetting {
  const s = sanitizeText(val, 30).toUpperCase();
  if (s === 'UNLOCKED') return 'UNLOCKED';
  if (s === 'LOCKED') return 'LOCKED';
  return 'AUTO';
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/* ============================================================================
 * Time Zone Date Math (matches Utilities.formatDate & parseDate in Code.gs)
 * ========================================================================== */

function getPartsInTimeZone(ms: number, timeZone: string) {
  const tz = timeZone || DEFAULT_TIME_ZONE;
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(new Date(ms));
  const lookup: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      lookup[p.type] = p.value;
    }
  }
  const hour = lookup.hour === '24' ? '00' : lookup.hour;
  return {
    year: lookup.year,
    month: lookup.month,
    day: lookup.day,
    hour,
    minute: lookup.minute,
    second: lookup.second,
  };
}

export function formatDateYmdInTimeZone(ms: number, timeZone = DEFAULT_TIME_ZONE): string {
  const p = getPartsInTimeZone(ms, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

export function formatTimestampInTimeZone(ms: number, timeZone = DEFAULT_TIME_ZONE): string {
  const p = getPartsInTimeZone(ms, timeZone);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

export function addCalendarDays(ymd: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  const y = dt.getUTCFullYear();
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

export function getMidnightMsInTimeZone(ymd: string, timeZone = DEFAULT_TIME_ZONE): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || '').trim());
  if (!m) return null;
  const targetUtcAsWall = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0);
  let guess = targetUtcAsWall;
  for (let i = 0; i < 3; i++) {
    const p = getPartsInTimeZone(guess, timeZone);
    const seenUtc = Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(p.hour),
      Number(p.minute),
      Number(p.second),
    );
    const diff = targetUtcAsWall - seenUtc;
    if (diff === 0) break;
    guess += diff;
  }
  return guess;
}

/* ============================================================================
 * Random Session Token & Abuse Protection
 * ========================================================================== */

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=+$/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function createSessionToken(
  store: PreviewServerStore,
  studentKey: string,
  nowMs = Date.now(),
  ttlMs = SESSION_TTL_MS,
): string {
  const payloadB64 = base64UrlEncode(
    JSON.stringify({
      sk: studentKey,
      jti: crypto.randomUUID(),
      iat: nowMs,
      exp: nowMs + ttlMs,
    }),
  );
  const sig = crypto.createHmac('sha256', store.sessionSecret).update(payloadB64).digest();
  return `${payloadB64}.${base64UrlEncode(sig)}`;
}

function verifySessionToken(
  store: PreviewServerStore,
  rawToken: unknown,
  nowMs: number,
): { ok: true; studentKey: string; issuedAtMs: number } | { ok: false; error: string } {
  const token = sanitizeText(rawToken, 2048);
  if (!token) {
    return { ok: false, error: 'Session expired. Please sign in again.' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  const [payloadB64, sigB64] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', store.sessionSecret).update(payloadB64).digest(),
  );
  if (!constantTimeStringEqual(sigB64, expectedSig)) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(base64UrlDecode(payloadB64)) as Record<string, unknown>;
  } catch {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  if (typeof payload.sk !== 'string' || !payload.sk) {
    return { ok: false, error: 'Invalid session token. Please sign in again.' };
  }
  const expMs = Number(payload.exp);
  if (!expMs || Number.isNaN(expMs) || expMs <= nowMs) {
    return { ok: false, error: 'Your session expired. Please sign in again.' };
  }
  return {
    ok: true,
    studentKey: payload.sk,
    issuedAtMs: Number(payload.iat) || nowMs,
  };
}

function checkLoginRateLimit(
  store: PreviewServerStore,
  studentKey: string,
  nowMs: number,
): { ok: true } | { ok: false; error: string } {
  const minuteBucket = Math.floor(nowMs / 60_000);
  const bucketKey = `${studentKey}|${minuteBucket}`;
  const count = store.loginRateBuckets[bucketKey] ?? 0;
  if (count >= LOGIN_MAX_ATTEMPTS_PER_MINUTE) {
    return {
      ok: false,
      error: 'Too many login attempts. Please wait a minute and try again.',
    };
  }
  store.loginRateBuckets[bucketKey] = count + 1;
  return { ok: true };
}

function checkAndRecordSubmitAbuse(
  store: PreviewServerStore,
  studentKey: string,
  ruleId: number,
  sessionIssuedAtMs: number,
  nowMs: number,
  clientElapsedMs?: number,
): { ok: true } | { ok: false; error: string } {
  const idKey = `${studentKey}|${ruleId}`;
  const minuteBucket = Math.floor(nowMs / 60_000);
  const rateKey = `${idKey}|${minuteBucket}`;
  const subCount = store.submitRateBuckets[rateKey] ?? 0;
  if (subCount >= SUBMIT_MAX_ATTEMPTS_PER_MINUTE_PER_RULE) {
    return {
      ok: false,
      error: 'Too many submission attempts on this rule. Please wait a minute.',
    };
  }

  const lastSubMs = store.lastSubmitAtMs[idKey] ?? 0;
  if (lastSubMs > 0 && nowMs - lastSubMs < SUBMIT_COOLDOWN_MS) {
    return {
      ok: false,
      error: 'Please wait a few seconds before submitting again.',
    };
  }

  const viewedAtMs = store.assessmentViewedAtMs[idKey] ?? 0;
  const baselineMs = Math.max(sessionIssuedAtMs || 0, lastSubMs || 0, viewedAtMs || 0);
  if (baselineMs > 0 && nowMs - baselineMs < MIN_ASSESSMENT_TIME_MS) {
    return {
      ok: false,
      error: 'Submission sent too quickly. Please take time to review the questions first.',
    };
  }
  if (
    typeof clientElapsedMs === 'number' &&
    !Number.isNaN(clientElapsedMs) &&
    clientElapsedMs < MIN_ASSESSMENT_TIME_MS
  ) {
    return {
      ok: false,
      error: 'Submission sent too quickly. Please take time to review the questions first.',
    };
  }

  store.submitRateBuckets[rateKey] = subCount + 1;
  store.lastSubmitAtMs[idKey] = nowMs;
  store.assessmentViewedAtMs[idKey] = nowMs;
  return { ok: true };
}

/* ============================================================================
 * Access Checks & Automatic Progression Evaluation
 * ========================================================================== */

function checkAllowedSection(
  settings: SheetSettings,
  cleanSection: string,
): { ok: true } | { ok: false; error: string } {
  if (!settings.allowedSections || settings.allowedSections.length === 0) {
    return { ok: true };
  }
  const targetKey = normalizeSectionKey(cleanSection);
  const matches = settings.allowedSections.some(
    (s) => normalizeSectionKey(s) === targetKey,
  );
  if (!matches) {
    return {
      ok: false,
      error: 'Section not found. Please check what you typed.',
    };
  }
  return { ok: true };
}

function findStudentByNameAndSection(
  store: PreviewServerStore,
  cleanName: string,
  cleanSection: string,
): StudentRecord | null {
  const key = getStudentKey(cleanSection, cleanName);
  return store.students[key] ?? null;
}

function readRulesControlsForSection(
  store: PreviewServerStore,
  sectionDisplay: string,
): Record<number, RuleControlSetting> {
  const secKey = normalizeSectionKey(sectionDisplay);
  let matchingCol: Record<number, RuleControlSetting> | undefined;
  let allSectionsCol: Record<number, RuleControlSetting> | undefined;

  for (const [colHeader, colMap] of Object.entries(store.rulesByColumn)) {
    const key = normalizeSectionKey(colHeader);
    if (key === 'allsections') {
      allSectionsCol = colMap;
    } else if (key === secKey) {
      matchingCol = colMap;
    }
  }

  const out: Record<number, RuleControlSetting> = {};
  for (let id = 1; id <= 8; id++) {
    const secVal = matchingCol?.[id];
    const allVal = allSectionsCol?.[id];
    out[id] = normalizeControlState(secVal || allVal || 'AUTO');
  }
  return out;
}

function ensureAndReadStudentProgress(
  store: PreviewServerStore,
  student: StudentRecord,
  serverToday: string,
): Record<number, ProgressRecord> {
  if (!store.progress[student.studentKey]) {
    store.progress[student.studentKey] = {};
  }
  const map = store.progress[student.studentKey];
  for (let id = 1; id <= 8; id++) {
    if (!map[id]) {
      map[id] = {
        fullName: student.fullName,
        section: student.section,
        ruleId: id,
        attempts: 0,
        bestScore: 0,
        passed: false,
        datePassed: '',
        opensOn: id === 1 ? serverToday : '',
        studentOverride: 'AUTO',
        currentStatus: id === 1 ? 'Unlocked' : 'Locked',
      };
    }
  }
  return map;
}

function syncMonitorRow(
  store: PreviewServerStore,
  student: StudentRecord,
  progressByRule: Record<number, ProgressRecord>,
  evaluatedRules: RuleStatusItem[],
) {
  let passedCount = 0;
  let totalAttempts = 0;
  const ruleStatuses: Record<number, string> = {};

  for (let id = 1; id <= 8; id++) {
    const p = progressByRule[id];
    const r = evaluatedRules[id - 1];
    if (p.passed) passedCount += 1;
    totalAttempts += p.attempts;
    if (p.passed) {
      ruleStatuses[id] = `Passed (${p.bestScore}/10)`;
    } else if (r?.status === 'locked-next-day' && r.opensOn) {
      ruleStatuses[id] = `Opens ${r.opensOn}`;
    } else if (r?.locked) {
      ruleStatuses[id] = 'Locked';
    } else if (p.attempts > 0) {
      ruleStatuses[id] = `In Progress (${p.bestScore}/10)`;
    } else {
      ruleStatuses[id] = 'Open';
    }
  }

  store.monitor[student.studentKey] = {
    fullName: student.fullName,
    section: student.section,
    blocked: student.blocked,
    passedCount,
    totalAttempts,
    ruleStatuses,
    lastLogin: student.lastLogin,
  };
}

function evaluateAndSyncStudentRules(
  store: PreviewServerStore,
  student: StudentRecord,
  nowMs: number,
) {
  const tz = store.settings.timeZone || DEFAULT_TIME_ZONE;
  const serverToday = formatDateYmdInTimeZone(nowMs, tz);
  const progressByRule = ensureAndReadStudentProgress(store, student, serverToday);
  const sectionControls = readRulesControlsForSection(store, student.section);

  const rules: RuleStatusItem[] = [];
  for (let id = 1; id <= 8; id++) {
    const p = progressByRule[id];
    const overrideState = normalizeControlState(p.studentOverride);
    const sheetState = sectionControls[id] || 'AUTO';
    const effectiveControl = overrideState !== 'AUTO' ? overrideState : sheetState;

    let status: ServerRuleStatus = 'locked-previous';
    let locked = true;
    let lockReason = '';
    let opensOn = p.opensOn || '';
    let opensAtMs: number | null = null;
    let sheetStatusLabel = 'Locked';

    if (effectiveControl === 'LOCKED') {
      status = 'locked-sheet';
      locked = true;
      lockReason = 'Locked by your teacher.';
      sheetStatusLabel = 'Locked';
    } else if (effectiveControl === 'UNLOCKED') {
      locked = false;
      status = p.passed ? 'passed' : 'unlocked';
      sheetStatusLabel = 'Unlocked';
    } else {
      if (p.passed) {
        locked = false;
        status = 'passed';
        sheetStatusLabel = 'Unlocked';
      } else if (id === 1) {
        locked = false;
        status = 'unlocked';
        sheetStatusLabel = 'Unlocked';
      } else {
        const prev = progressByRule[id - 1];
        if (!prev.passed) {
          locked = true;
          status = 'locked-previous';
          lockReason = `Pass Rule ${id - 1} first`;
          sheetStatusLabel = 'Locked';
        } else {
          const prevDatePassed = prev.datePassed || serverToday;
          const computedOpensOn = addCalendarDays(prevDatePassed, store.settings.daysToWait);
          opensOn = computedOpensOn || opensOn;
          if (!opensOn || serverToday >= opensOn) {
            locked = false;
            status = 'unlocked';
            sheetStatusLabel = 'Unlocked';
          } else {
            locked = true;
            status = 'locked-next-day';
            const tomorrowYmd = addCalendarDays(serverToday, 1);
            lockReason =
              opensOn === tomorrowYmd
                ? 'Opens tomorrow at 12:00 AM'
                : `Opens on ${opensOn} at 12:00 AM`;
            opensAtMs = getMidnightMsInTimeZone(opensOn, tz);
            sheetStatusLabel = `Opens on ${opensOn}`;
          }
        }
      }
    }

    p.opensOn = opensOn;
    p.currentStatus = sheetStatusLabel;

    rules.push({
      ruleId: id,
      ruleName: PREVIEW_RULE_TITLES[id],
      section: student.section,
      status,
      locked,
      passed: p.passed,
      lockReason,
      opensOn: opensOn || null,
      opensAtMs,
      attemptsUsed: p.attempts,
      maxAttempts: store.settings.unlimitedAttempts ? null : store.settings.maxAttempts,
      unlimitedAttempts: store.settings.unlimitedAttempts,
    });
  }

  syncMonitorRow(store, student, progressByRule, rules);

  return {
    serverNowMs: nowMs,
    serverToday,
    timeZone: tz,
    daysToWait: store.settings.daysToWait,
    maxAttempts: store.settings.unlimitedAttempts ? null : store.settings.maxAttempts,
    unlimitedAttempts: store.settings.unlimitedAttempts,
    rules,
    progressByRule,
  };
}

export interface EngineOptions {
  nowMs?: number;
}

export function executeAppsScriptAction(
  store: PreviewServerStore,
  body: Record<string, unknown>,
  options: EngineOptions = {},
): { ok: true; data: unknown } | { ok: false; error: string } {
  const nowMs = options.nowMs ?? Date.now();
  const action = sanitizeText(body.action, 60);

  if (!action) {
    return { ok: false, error: 'Missing action field.' };
  }

  switch (action) {
    case 'getConfig': {
      return {
        ok: true,
        data: {
          hasAllowedSections: store.settings.allowedSections.length > 0,
          maxAttempts: store.settings.unlimitedAttempts ? null : store.settings.maxAttempts,
          unlimitedAttempts: store.settings.unlimitedAttempts,
          daysToWait: store.settings.daysToWait,
          timeZone: store.settings.timeZone,
        },
      };
    }

    case 'login': {
      const cleanSection = normalizeSectionDisplay(body.section);
      if (!cleanSection) {
        return { ok: false, error: 'Please enter your class section.' };
      }

      const cleanName = toProperCase(body.name);
      if (!cleanName || cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }

      const studentKey = getStudentKey(cleanSection, cleanName);
      const rateCheck = checkLoginRateLimit(store, studentKey, nowMs);
      if (!rateCheck.ok) return rateCheck;

      const sectionCheck = checkAllowedSection(store.settings, cleanSection);
      if (!sectionCheck.ok) return sectionCheck;

      const tz = store.settings.timeZone || DEFAULT_TIME_ZONE;
      const nowFormatted = formatTimestampInTimeZone(nowMs, tz);
      const existing = findStudentByNameAndSection(store, cleanName, cleanSection);
      let student: StudentRecord;

      if (existing) {
        if (existing.blocked) {
          return { ok: false, error: 'Your account has been blocked by your teacher.' };
        }
        existing.lastLogin = nowFormatted;
        student = existing;
      } else {
        if (!body.confirmed) {
          return {
            ok: true,
            data: {
              needsConfirmation: true,
              cleanName,
              cleanSection,
            },
          };
        }

        student = {
          studentKey,
          fullName: cleanName,
          section: cleanSection,
          dateRegistered: nowFormatted,
          lastLogin: nowFormatted,
          blocked: false,
        };
        store.students[studentKey] = student;
      }

      const evalResult = evaluateAndSyncStudentRules(store, student, nowMs);
      const sessionToken = createSessionToken(store, student.studentKey, nowMs);

      return {
        ok: true,
        data: {
          needsConfirmation: false,
          sessionToken,
          name: student.fullName,
          section: student.section,
          serverNowMs: evalResult.serverNowMs,
          timeZone: evalResult.timeZone,
          daysToWait: evalResult.daysToWait,
          maxAttempts: evalResult.maxAttempts,
          unlimitedAttempts: evalResult.unlimitedAttempts,
          rules: evalResult.rules,
        },
      };
    }

    case 'getRuleStatus': {
      const tokenRes = verifySessionToken(store, body.sessionToken, nowMs);
      if (!tokenRes.ok) return tokenRes;

      const student = store.students[tokenRes.studentKey];
      if (!student) {
        return { ok: false, error: 'Student record not found. Please sign in again.' };
      }
      if (student.blocked) {
        return { ok: false, error: 'Your account has been blocked by your teacher.' };
      }

      const openedRuleId = Number(body.ruleId);
      if (Number.isInteger(openedRuleId) && openedRuleId >= 1 && openedRuleId <= 8) {
        const viewKey = `${student.studentKey}|${openedRuleId}`;
        if (!store.assessmentViewedAtMs[viewKey]) {
          store.assessmentViewedAtMs[viewKey] = nowMs;
        }
      }

      const evalResult = evaluateAndSyncStudentRules(store, student, nowMs);
      return {
        ok: true,
        data: {
          name: student.fullName,
          section: student.section,
          serverNowMs: evalResult.serverNowMs,
          timeZone: evalResult.timeZone,
          daysToWait: evalResult.daysToWait,
          maxAttempts: evalResult.maxAttempts,
          unlimitedAttempts: evalResult.unlimitedAttempts,
          rules: evalResult.rules,
        },
      };
    }

    case 'submitScore': {
      const tokenRes = verifySessionToken(store, body.sessionToken, nowMs);
      if (!tokenRes.ok) return tokenRes;

      const student = store.students[tokenRes.studentKey];
      if (!student) {
        return { ok: false, error: 'Student record not found. Please sign in again.' };
      }
      if (student.blocked) {
        return { ok: false, error: 'Your account has been blocked by your teacher.' };
      }

      const ruleId = Number(body.ruleId);
      if (!Number.isInteger(ruleId) || ruleId < 1 || ruleId > 8) {
        return { ok: false, error: 'Invalid rule ID.' };
      }

      const abuseCheck = checkAndRecordSubmitAbuse(
        store,
        student.studentKey,
        ruleId,
        tokenRes.issuedAtMs,
        nowMs,
        typeof body.elapsedMs === 'number' ? body.elapsedMs : undefined,
      );
      if (!abuseCheck.ok) return abuseCheck;

      const tz = store.settings.timeZone || DEFAULT_TIME_ZONE;
      const preEval = evaluateAndSyncStudentRules(store, student, nowMs);
      const targetRule = preEval.rules[ruleId - 1];
      if (!targetRule || targetRule.locked) {
        return {
          ok: false,
          error: targetRule?.lockReason || 'Locked by your teacher.',
        };
      }

      const pRow = preEval.progressByRule[ruleId];
      if (!store.settings.unlimitedAttempts && pRow.attempts >= store.settings.maxAttempts) {
        return { ok: false, error: 'No attempts left. Please see your teacher.' };
      }

      const graded = gradeRuleAnswers(
        ruleId,
        (body.answers as AnswerSubmissionItem[]) ?? [],
        SERVER_ANSWER_KEYS,
      );
      if (!graded.ok) {
        return { ok: false, error: graded.error || 'Invalid answers.' };
      }

      const pctDecimal = graded.total > 0 ? graded.score / graded.total : 0;
      const passedThisAttempt = graded.score >= store.settings.passingScore;
      const attemptNo = pRow.attempts + 1;

      store.scores.push({
        timestamp: formatTimestampInTimeZone(nowMs, tz),
        fullName: safeSheetCellText(student.fullName),
        section: safeSheetCellText(student.section),
        assessment: safeSheetCellText(`Rule ${ruleId}: ${PREVIEW_RULE_TITLES[ruleId]}`),
        ruleId,
        score: graded.score,
        total: graded.total,
        percentageDecimal: pctDecimal,
        passed: passedThisAttempt,
        attemptNo,
      });

      pRow.attempts = attemptNo;
      pRow.bestScore = Math.max(pRow.bestScore || 0, graded.score);
      if (passedThisAttempt || pRow.passed) {
        pRow.passed = true;
        if (!pRow.datePassed) {
          pRow.datePassed = preEval.serverToday;
        }
      }

      let nextOpensOn = '';
      if (passedThisAttempt && ruleId < 8) {
        nextOpensOn = addCalendarDays(pRow.datePassed || preEval.serverToday, store.settings.daysToWait);
        const nextProgress = preEval.progressByRule[ruleId + 1];
        if (nextProgress && !nextProgress.opensOn) {
          nextProgress.opensOn = nextOpensOn;
        }
      }

      const postEval = evaluateAndSyncStudentRules(store, student, nowMs);
      const attemptsExhausted =
        !store.settings.unlimitedAttempts && attemptNo >= store.settings.maxAttempts;

      let message: string;
      if (passedThisAttempt) {
        if (ruleId >= 8) {
          message = 'You passed! All 8 rules completed.';
        } else if (store.settings.daysToWait === 0) {
          message = 'You passed! The next rule is now open.';
        } else if (store.settings.daysToWait === 1) {
          message = 'You passed! The next rule opens tomorrow at 12:00 AM.';
        } else {
          message = `You passed! The next rule opens on ${nextOpensOn} at 12:00 AM.`;
        }
      } else if (attemptsExhausted) {
        message = 'No attempts left. Please see your teacher.';
      } else {
        message = 'Not yet passed. Review the rule and try again.';
      }

      // Return ZERO scores, percentages, or answer keys
      return {
        ok: true,
        data: {
          submitted: true,
          passed: passedThisAttempt,
          attemptsExhausted,
          message,
          ruleId,
          attemptNo,
          maxAttempts: postEval.maxAttempts,
          unlimitedAttempts: postEval.unlimitedAttempts,
          serverNowMs: postEval.serverNowMs,
          rules: postEval.rules,
        },
      };
    }

    default:
      return { ok: false, error: 'Unsupported action.' };
  }
}
