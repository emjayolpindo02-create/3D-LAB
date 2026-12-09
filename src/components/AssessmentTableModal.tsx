import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Loader2,
  Lock,
  LockOpen,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import { NOMENCLATURE_RULES, NomenclatureRule } from '../lab/rulesData';
import { shuffleAssessmentQuestions } from '../lab/quizShuffle';
import { getRuleTheme } from '../lab/ruleThemes';
import {
  RuleStatusItem,
  StudentSession,
  SubmitScorePayload,
} from '../lab/appsScriptClient';
import { formatCountdown } from '../lab/progression';
import { ChemFormula, ChemProse } from './ChemFormula';
import { loadVoicePreferences, speakAsDrNomen } from '../lab/drNomenVoice';

interface AssessmentTableModalProps {
  open: boolean;
  initialRuleId?: number | null;
  studentSession: StudentSession | null;
  ruleStatusMap: Record<number, RuleStatusItem>;
  serverClockOffsetMs: number;
  onSubmitAssessment: (
    ruleId: number,
    answers: Array<{ id: string; answer: string }>,
    elapsedMs: number,
  ) => Promise<
    | { ok: true; data: SubmitScorePayload }
    | { ok: false; message: string }
  >;
  onSelectRuleTab?: (ruleId: number) => void;
  onCountdownElapsed?: () => void;
  onClose: () => void;
}

function isChemicalCell(cell: string): boolean {
  return /^(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)*(?:\^\d*[+-]|[+-])?$/.test(
    cell.trim(),
  );
}

function NextDayCountdown({
  opensAtMs,
  serverClockOffsetMs,
  onElapsed,
}: {
  opensAtMs: number;
  serverClockOffsetMs: number;
  onElapsed?: () => void;
}) {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, opensAtMs - (Date.now() + serverClockOffsetMs)),
  );

  useEffect(() => {
    let triggered = false;
    const update = () => {
      const rem = Math.max(0, opensAtMs - (Date.now() + serverClockOffsetMs));
      setRemainingMs(rem);
      if (rem === 0 && !triggered) {
        triggered = true;
        onElapsed?.();
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [opensAtMs, serverClockOffsetMs, onElapsed]);

  return (
    <p
      data-testid="assessment-next-day-countdown"
      className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
    >
      Unlocks in: {formatCountdown(remainingMs)}
    </p>
  );
}

function QuizPanel({
  rule,
  ruleStatus,
  serverClockOffsetMs,
  onSubmitAssessment,
  onCountdownElapsed,
}: {
  rule: NomenclatureRule;
  ruleStatus: RuleStatusItem;
  serverClockOffsetMs: number;
  onSubmitAssessment: AssessmentTableModalProps['onSubmitAssessment'];
  onCountdownElapsed?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    passed: boolean;
    attemptsExhausted: boolean;
    message: string;
  } | null>(null);
  const [lockedMidQuizNotice, setLockedMidQuizNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const quizOpenedAtRef = useRef<number>(Date.now());

  const shuffledQuestions = useMemo(
    () => shuffleAssessmentQuestions(rule.assessment),
    [rule],
  );

  if (lockedMidQuizNotice) {
    return (
      <div
        role="alert"
        data-testid="assessment-midquiz-locked-notice"
        className="rounded-xl bg-rose-950/55 border border-rose-500/55 p-8 text-center space-y-3"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-rose-950 text-rose-300 border border-rose-500/40">
          <Lock className="w-6 h-6" />
        </div>
        <p className="text-base sm:text-lg font-semibold text-white">
          {lockedMidQuizNotice}
        </p>
      </div>
    );
  }

  if (ruleStatus.locked) {
    const isNextDayWait = ruleStatus.status === 'locked-next-day';
    return (
      <div
        data-testid="assessment-locked-notice"
        className={`rounded-xl bg-slate-900/95 border p-8 text-center space-y-3 ${
          isNextDayWait ? 'border-amber-500/50' : 'border-rose-500/45'
        }`}
      >
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-xl border ${
            isNextDayWait
              ? 'bg-amber-950 text-amber-300 border-amber-500/40'
              : 'bg-rose-950 text-rose-300 border-rose-500/40'
          }`}
        >
          {isNextDayWait ? <Clock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
        </div>
        <p className="text-base sm:text-lg font-semibold text-white">
          {ruleStatus.lockReason || 'Locked by your teacher.'}
        </p>
        {isNextDayWait && ruleStatus.opensAtMs !== null && (
          <NextDayCountdown
            opensAtMs={ruleStatus.opensAtMs}
            serverClockOffsetMs={serverClockOffsetMs}
            onElapsed={onCountdownElapsed}
          />
        )}
      </div>
    );
  }

  if (submittedResult) {
    const tone = submittedResult.passed
      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
      : submittedResult.attemptsExhausted
        ? 'bg-rose-950/60 border-rose-500/50 text-rose-100'
        : 'bg-amber-950/55 border-amber-500/50 text-amber-100';

    const iconTone = submittedResult.passed
      ? 'bg-emerald-900 text-emerald-300 border-emerald-400/50'
      : submittedResult.attemptsExhausted
        ? 'bg-rose-900 text-rose-300 border-rose-400/50'
        : 'bg-amber-900 text-amber-300 border-amber-400/50';

    return (
      <div
        role="status"
        data-testid="assessment-submitted-notice"
        className={`rounded-xl border p-8 text-center space-y-4 ${tone}`}
      >
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-xl border ${iconTone}`}
        >
          {submittedResult.passed ? (
            <CheckCircle2 className="w-6 h-6" />
          ) : submittedResult.attemptsExhausted ? (
            <Lock className="w-6 h-6" />
          ) : (
            <AlertCircle className="w-6 h-6" />
          )}
        </div>
        <p className="text-lg font-semibold">{submittedResult.message}</p>

        {!submittedResult.passed && !submittedResult.attemptsExhausted && (
          <div>
            <button
              type="button"
              data-testid="assessment-retry-button"
              onClick={() => {
                quizOpenedAtRef.current = Date.now();
                setSubmittedResult(null);
                setAnswers({});
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const attemptsExhausted =
    !ruleStatus.unlimitedAttempts &&
    ruleStatus.maxAttempts !== null &&
    ruleStatus.attemptsUsed >= ruleStatus.maxAttempts;

  if (attemptsExhausted) {
    if (ruleStatus.passed) {
      return (
        <div
          data-testid="assessment-already-submitted-notice"
          className="rounded-xl bg-slate-900/95 border border-emerald-500/45 p-8 text-center space-y-3"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-500/40">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-base sm:text-lg font-semibold text-white">
            You passed this assessment!
          </p>
        </div>
      );
    }

    return (
      <div
        data-testid="assessment-no-attempts-notice"
        className="rounded-xl bg-rose-950/55 border border-rose-500/45 p-8 text-center space-y-3"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-rose-950 text-rose-300 border border-rose-500/40">
          <Lock className="w-6 h-6" />
        </div>
        <p className="text-base sm:text-lg font-semibold text-white">
          No attempts left. Please see your teacher.
        </p>
      </div>
    );
  }

  const answeredCount = shuffledQuestions.filter((q) => Boolean(answers[q.id])).length;

  const handleSubmitClick = async () => {
    if (answeredCount < shuffledQuestions.length) {
      setErrorMsg(
        `Please select an answer for all ${shuffledQuestions.length} items before submitting.`,
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    const payload = shuffledQuestions.map((q) => ({
      id: q.id,
      answer: answers[q.id],
    }));
    const elapsedMs = Math.max(0, Date.now() - quizOpenedAtRef.current);
    const res = await onSubmitAssessment(rule.id, payload, elapsedMs);
    setSubmitting(false);

    if (!res.ok) {
      if (/locked|pass rule|opens/i.test(res.message)) {
        setLockedMidQuizNotice(res.message);
      } else {
        setErrorMsg(res.message);
      }
      return;
    }

    setSubmittedResult({
      passed: res.data.passed,
      attemptsExhausted: res.data.attemptsExhausted,
      message: res.data.message,
    });

    if (res.data.passed) {
      const prefs = loadVoicePreferences();
      speakAsDrNomen('Congratulations! You passed this nomenclature assessment!', {
        speed: prefs.speed,
        muted: prefs.muted,
      });
    }
  };

  return (
    <section
      aria-label={`Rule ${rule.id} Assessment`}
      data-testid="rule-assessment-section"
      className="rounded-xl border border-sky-500/40 bg-slate-900/95 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-700/80">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-sky-300">
            Rule {rule.id} Assessment: {rule.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            {ruleStatus.passed
              ? 'Already passed — retakes record automatically in your teacher’s sheet.'
              : `Answer all ${shuffledQuestions.length} items. Your teacher’s sheet tracks your progress.`}
          </p>
        </div>
        <span className="text-xs text-slate-300 tabular-nums">
          {ruleStatus.unlimitedAttempts
            ? `Attempt ${ruleStatus.attemptsUsed + 1} (Unlimited)`
            : `Attempt ${ruleStatus.attemptsUsed + 1} of ${ruleStatus.maxAttempts}`}
        </span>
      </div>

      <div className="space-y-5">
        {shuffledQuestions.map((q, qIdx) => {
          const picked = answers[q.id];

          return (
            <fieldset key={q.id} className="space-y-2">
              <legend className="text-sm sm:text-base font-medium text-white">
                {qIdx + 1}. <ChemProse text={q.prompt} />
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === opt;
                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={submitting}
                      data-testid={`assessment-q${qIdx + 1}-opt${optIdx + 1}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setErrorMsg(null);
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                      }}
                      className={`text-left px-3.5 py-2.5 min-h-[44px] rounded-lg border text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60 ${
                        selected
                          ? 'bg-sky-600/35 border-sky-400 text-white font-semibold'
                          : 'bg-slate-950/80 hover:bg-slate-800 border-slate-700 text-slate-200'
                      }`}
                    >
                      {isChemicalCell(opt) ? <ChemFormula formula={opt} /> : opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      {errorMsg && (
        <div
          role="alert"
          data-testid="assessment-error-banner"
          className="mt-4 rounded-lg bg-rose-950/75 border border-rose-500/60 px-3.5 py-2.5 text-sm text-rose-100 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-sm text-slate-400 tabular-nums">
          Answered: {answeredCount} / {shuffledQuestions.length}
        </span>

        <button
          type="button"
          data-testid="submit-assessment-button"
          disabled={submitting}
          onClick={() => void handleSubmitClick()}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{submitting ? 'Submitting...' : 'Submit Assessment'}</span>
        </button>
      </div>
    </section>
  );
}

export function AssessmentTableModal({
  open,
  initialRuleId,
  studentSession,
  ruleStatusMap,
  serverClockOffsetMs,
  onSubmitAssessment,
  onSelectRuleTab,
  onCountdownElapsed,
  onClose,
}: AssessmentTableModalProps) {
  const [selectedRuleId, setSelectedRuleId] = useState<number>(initialRuleId ?? 1);

  useEffect(() => {
    if (!open) return;
    if (initialRuleId) {
      setSelectedRuleId(initialRuleId);
    }
  }, [open, initialRuleId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !studentSession) return null;

  const selectedRule =
    NOMENCLATURE_RULES.find((r) => r.id === selectedRuleId) ?? NOMENCLATURE_RULES[0];
  const selectedStatus: RuleStatusItem = ruleStatusMap[selectedRule.id] ?? {
    ruleId: selectedRule.id,
    ruleName: selectedRule.title,
    section: studentSession.section,
    status: selectedRule.id === 1 ? 'unlocked' : 'locked-previous',
    locked: selectedRule.id !== 1,
    passed: false,
    lockReason: selectedRule.id === 1 ? '' : `Pass Rule ${selectedRule.id - 1} first`,
    opensOn: null,
    opensAtMs: null,
    attemptsUsed: 0,
    maxAttempts: 3,
    unlimitedAttempts: false,
  };

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="assessment-table-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="assessment-table-title"
        data-testid="assessment-table-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0f172a] border-2 border-amber-400/60 text-slate-100 shadow-2xl p-4 sm:p-6 my-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-700/80">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-600 text-white shrink-0 shadow">
              <ClipboardCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Back Table · Dedicated Assessment Station
              </p>
              <h2
                id="assessment-table-title"
                className="text-lg sm:text-2xl font-semibold text-white leading-snug"
              >
                Chemistry Assessments (Rules 1–8)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close assessment table"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Signed-in Student Status Strip */}
        <div className="mt-4 rounded-xl bg-slate-900/95 border border-slate-700/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
            <UserCheck className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="truncate">
              <strong className="text-white">
                {studentSession.section} | {studentSession.name}
              </strong>
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Rule locks sync every 30s
          </span>
        </div>

        {/* Rule Selector Strip (Rules 1–8) */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {NOMENCLATURE_RULES.map((rule) => {
            const st = ruleStatusMap[rule.id];
            const locked = st ? st.locked : rule.id !== 1;
            const passed = Boolean(st?.passed);
            const isNextDay = st?.status === 'locked-next-day';
            const theme = getRuleTheme(rule.id);
            const isSelected = selectedRule.id === rule.id;

            return (
              <button
                key={rule.id}
                type="button"
                data-testid={`assessment-tab-rule-${rule.id}`}
                onClick={() => {
                  setSelectedRuleId(rule.id);
                  onSelectRuleTab?.(rule.id);
                }}
                className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 text-white'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 ${
                      passed && !locked ? 'bg-emerald-600 text-white' : theme.badgeBgClass
                    }`}
                  >
                    {rule.id}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">Rule {rule.id}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {isNextDay ? 'Next Day' : locked ? 'Locked' : passed ? 'Passed' : 'Open'}
                    </div>
                  </div>
                </div>
                {isNextDay ? (
                  <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : locked ? (
                  <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                ) : passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <LockOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Quiz */}
        <div className="mt-5">
          <QuizPanel
            key={selectedRule.id}
            rule={selectedRule}
            ruleStatus={selectedStatus}
            serverClockOffsetMs={serverClockOffsetMs}
            onSubmitAssessment={onSubmitAssessment}
            onCountdownElapsed={onCountdownElapsed}
          />
        </div>
      </div>
    </div>
  );
}
