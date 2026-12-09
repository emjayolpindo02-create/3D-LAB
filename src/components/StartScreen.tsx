import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Check,
  Download,
  Edit3,
  FlaskConical,
  Loader2,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  apiLogin,
  RuleStatusPayload,
  StudentSession,
} from '../lab/appsScriptClient';

interface StartScreenProps {
  open: boolean;
  isDownloadingOffline: boolean;
  offlineStatus: string | null;
  onSignedIn: (session: StudentSession, payload: RuleStatusPayload) => void;
  onOpenDeploymentGuide: () => void;
  onDownloadOffline: () => void;
  onClose: () => void;
}

export function StartScreen({
  open,
  isDownloadingOffline,
  offlineStatus,
  onSignedIn,
  onOpenDeploymentGuide,
  onDownloadOffline,
  onClose,
}: StartScreenProps) {
  const [section, setSection] = useState('');
  const [name, setName] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState<{
    cleanName: string;
    cleanSection: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const completeLogin = async (
    targetName: string,
    targetSection: string,
    confirmed: boolean,
  ) => {
    setSubmitting(true);
    setErrorMsg(null);
    const res = await apiLogin(targetName, targetSection, confirmed);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    if (res.data.needsConfirmation) {
      setPendingConfirm({
        cleanName: res.data.cleanName,
        cleanSection: res.data.cleanSection,
      });
      return;
    }

    setPendingConfirm(null);
    onSignedIn(
      {
        sessionToken: res.data.sessionToken,
        name: res.data.name,
        section: res.data.section,
      },
      res.data,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSection = section.trim();
    const cleanName = name.trim();

    if (!cleanSection) {
      setErrorMsg('Please enter your class section.');
      return;
    }
    if (!cleanName) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    await completeLogin(cleanName, cleanSection, false);
  };

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="start-screen"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/35 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ilab-signin-title"
        data-testid="student-signin-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 text-slate-900 space-y-5 my-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 shrink-0">
              <FlaskConical className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="ilab-signin-title"
                className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-tight text-slate-950"
              >
                Student Sign In
              </h2>
              <p className="text-xs text-slate-600">
                Type your Section and Full Name to save progress &amp; unlock rules
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student sign-in"
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {pendingConfirm ? (
          <div data-testid="registration-confirm-card" className="space-y-4 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 mx-auto">
              <UserCheck className="w-6 h-6" />
            </div>

            <p
              data-testid="registration-confirm-text"
              className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed"
            >
              You are registering as{' '}
              <span className="text-sky-700">{pendingConfirm.cleanName}</span>, Section{' '}
              <span className="text-sky-700">{pendingConfirm.cleanSection}</span>. Is this correct?
            </p>

            {errorMsg && (
              <div
                role="alert"
                data-testid="signin-error"
                className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs sm:text-sm text-rose-800 flex items-center gap-2 text-left"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                data-testid="confirm-registration-edit"
                disabled={submitting}
                onClick={() => {
                  setPendingConfirm(null);
                  setErrorMsg(null);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-800 text-sm font-semibold border border-slate-300 transition-colors cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                autoFocus
                data-testid="confirm-registration-yes"
                disabled={submitting}
                onClick={() =>
                  void completeLogin(
                    pendingConfirm.cleanName,
                    pendingConfirm.cleanSection,
                    true,
                  )
                }
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-bold shadow transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registering…</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Yes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            data-testid="student-signin-form"
            className="space-y-3.5"
          >
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-600" />
                  <span>Section</span>
                </span>
                <input
                  data-testid="signin-section-input"
                  type="text"
                  value={section}
                  disabled={submitting}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setSection(e.target.value);
                  }}
                  placeholder="e.g. 3F"
                  className="w-full h-11 px-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-2 focus:outline-sky-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-sky-600" />
                  <span>Full Name</span>
                </span>
                <input
                  data-testid="signin-name-input"
                  type="text"
                  autoComplete="name"
                  value={name}
                  disabled={submitting}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setName(e.target.value);
                  }}
                  placeholder="e.g. Maya Santos"
                  className="w-full h-11 px-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-2 focus:outline-sky-600"
                />
              </label>
            </div>

            {errorMsg && (
              <div
                role="alert"
                data-testid="signin-error"
                className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs sm:text-sm text-rose-800 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              data-testid="enter-lab-button"
              disabled={submitting}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-display text-sm font-bold uppercase tracking-wide shadow transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <span>Enter App</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            disabled={isDownloadingOffline}
            onClick={onDownloadOffline}
            className="inline-flex items-center gap-1.5 font-semibold text-sky-700 hover:underline cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isDownloadingOffline ? 'Packaging HTML…' : 'Download Offline HTML'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDeploymentGuide();
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-950 hover:underline cursor-pointer"
          >
            <BookOpenCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Code.gs Setup Guide</span>
          </button>
        </div>

        {offlineStatus && (
          <p role="status" className="text-xs text-emerald-700 text-center">
            {offlineStatus}
          </p>
        )}
      </section>
    </div>
  );
}
