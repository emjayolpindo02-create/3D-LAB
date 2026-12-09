import { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  X,
} from 'lucide-react';
import {
  getConfiguredApiUrl,
  isUsingPreviewBackend,
} from '../lab/appsScriptClient';

interface SetupGuideModalProps {
  open: boolean;
  isDownloadingOffline: boolean;
  onDownloadOffline: () => void;
  onClose: () => void;
}

const DEPLOYMENT_STEPS = [
  'Open your private teacher Google Sheet (do NOT share the sheet with students) and go to Extensions > Apps Script.',
  'Replace the entire Code.gs script with the updated Code.gs below and Save (existing student data is migrated automatically without losing rows).',
  'In the Apps Script toolbar, select the function "setup" and click Run once (authorize if prompted) to update Students, Rules, Progress, Scores, Monitor, Settings (Passing score = 8 out of 10), and hidden _AnswerKeys.',
  'If updating an existing deployment, click Deploy > Manage deployments > Edit (pencil icon) > Version: New version > Deploy so your Web App URL stays unchanged (or Deploy > New deployment > Web app with "Execute as: Me" and "Who has access: Anyone").',
  'Click "Download Single HTML" below to export a standalone single-file HTML bundle—both the online app and the downloaded HTML already point API_URL to your live Web App URL.',
  'In the Google Sheet Rules tab, control sections (3F, 2F, etc.) with AUTO, UNLOCKED, or LOCKED, and monitor all students live in the Monitor tab.',
];

function triggerDownload(text: string, mime: string, filename: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function SetupGuideModal({
  open,
  isDownloadingOffline,
  onDownloadOffline,
  onClose,
}: SetupGuideModalProps) {
  const [codeGsText, setCodeGsText] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!open) return;
    const w = window as unknown as { __OFFLINE_ASSETS__?: { codeGs?: string } };
    if (w.__OFFLINE_ASSETS__?.codeGs) {
      setCodeGsText(w.__OFFLINE_ASSETS__.codeGs);
      return;
    }
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      void fetch('/api/apps-script-code')
        .then((r) => (r.ok ? r.text() : ''))
        .then((txt) => {
          if (txt) setCodeGsText(txt);
        })
        .catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyCodeGs = async () => {
    if (!codeGsText) return;
    try {
      await navigator.clipboard.writeText(codeGsText);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="setup-guide-backdrop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="setup-guide-title"
        data-testid="setup-guide-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0f172a] border-2 border-emerald-400/50 text-slate-100 shadow-2xl p-4 sm:p-6 my-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-700/80">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-600 text-white shrink-0 shadow">
              <BookOpenCheck className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Google Sheet = Control Center
              </p>
              <h2
                id="setup-guide-title"
                className="text-lg sm:text-2xl font-semibold text-white leading-snug"
              >
                Code.gs &amp; Deployment Guide
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-slate-900/90 border border-emerald-500/35 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-emerald-300">
                Step-by-Step Teacher Sheet &amp; Web App Setup
              </h3>
              <div className="text-xs text-slate-300">
                API:{' '}
                <code className="text-amber-200">
                  {isUsingPreviewBackend() ? 'Local Preview Mirror' : getConfiguredApiUrl()}
                </code>
              </div>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed pt-1">
              {DEPLOYMENT_STEPS.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-sky-300" />
                <span>Google Apps Script Backend (Code.gs)</span>
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="copy-codegs-button"
                  disabled={!codeGsText}
                  onClick={() => void handleCopyCodeGs()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-600 cursor-pointer disabled:opacity-50"
                >
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedCode ? 'Copied Code.gs' : 'Copy Code.gs'}</span>
                </button>
                <button
                  type="button"
                  data-testid="download-codegs-button"
                  disabled={!codeGsText}
                  onClick={() => triggerDownload(codeGsText, 'text/plain;charset=utf-8', 'Code.gs')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Code.gs</span>
                </button>
                <button
                  type="button"
                  disabled={isDownloadingOffline}
                  onClick={onDownloadOffline}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {isDownloadingOffline ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Download Single HTML</span>
                </button>
              </div>
            </div>

            <pre
              data-testid="codegs-preview"
              className="max-h-72 overflow-auto rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-slate-300 font-mono leading-relaxed"
            >
              {codeGsText || 'Loading Code.gs...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
