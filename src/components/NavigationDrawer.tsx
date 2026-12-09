import { useEffect } from 'react';
import {
  Atom,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FlaskConical,
  GraduationCap,
  Home,
  LayoutGrid,
  Loader2,
  Lock,
  LockOpen,
  LogOut,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { NOMENCLATURE_RULES } from '../lab/rulesData';
import { getRuleTheme } from '../lab/ruleThemes';
import { RuleStatusItem } from '../lab/appsScriptClient';

interface NavigationDrawerProps {
  open: boolean;
  activeRuleId: number | null;
  section: string;
  studentName: string;
  ruleStatusMap: Record<number, RuleStatusItem>;
  isFullscreen: boolean;
  isDownloadingOffline: boolean;
  offlineStatus: string | null;
  onClose: () => void;
  onOpenHome: () => void;
  onOpenAllFeatures: () => void;
  onOpenDrNomen: () => void;
  onOpenPeriodicTable: () => void;
  onOpenWhiteboard: () => void;
  onOpenAssessmentTable: () => void;
  onOpenDeploymentGuide: () => void;
  onSignOut: () => void;
  onDownloadOffline: () => void;
  onSelectRule: (ruleId: number) => void;
  onToggleFullscreen: () => void;
}

export function NavigationDrawer({
  open,
  activeRuleId,
  section,
  studentName,
  ruleStatusMap,
  isFullscreen,
  isDownloadingOffline,
  offlineStatus,
  onClose,
  onOpenHome,
  onOpenAllFeatures,
  onOpenDrNomen,
  onOpenPeriodicTable,
  onOpenWhiteboard,
  onOpenAssessmentTable,
  onOpenDeploymentGuide,
  onSignOut,
  onDownloadOffline,
  onSelectRule,
  onToggleFullscreen,
}: NavigationDrawerProps) {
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

  if (!open) return null;

  const unlockedCount = NOMENCLATURE_RULES.filter(
    (r) => !(ruleStatusMap[r.id]?.locked ?? r.id !== 1),
  ).length;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="hamburger-backdrop"
      className="fixed inset-0 z-30 bg-slate-950/65 flex"
    >
      <nav
        id="lab-navigation-drawer"
        aria-label="Laboratory Navigation Menu"
        data-testid="hamburger-drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-[min(370px,90vw)] h-full overflow-y-auto bg-[#0b1324] border-r border-slate-700/80 text-slate-100 shadow-2xl p-4 sm:p-5 flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-700/80">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 truncate">
              {section} | {studentName}
            </p>
            <h2 className="text-lg font-semibold text-white mt-0.5">Navigation Menu</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Lab Stations */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Lab Stations &amp; Tools
          </p>

          <button
            type="button"
            data-testid="nav-subtopics-home"
            onClick={onOpenHome}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-amber-300/15 hover:bg-amber-300/25 text-amber-200 text-sm font-semibold border border-amber-300/40 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Home className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Subtopics (Homepage)</span>
            </span>
            <span className="text-[11px] text-amber-300/90">1–8</span>
          </button>

          <button
            type="button"
            data-testid="nav-all-features"
            onClick={onOpenAllFeatures}
            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-sky-700/90 hover:bg-sky-600 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>All Features Overview</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-950/60 text-xs font-bold tabular-nums">
              {unlockedCount}/8 Open
            </span>
          </button>

          <button
            type="button"
            data-testid="dr-nomen-button"
            onClick={onOpenDrNomen}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-medium border border-sky-500/35 transition-colors cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-sky-300 shrink-0" />
            <span>Ask Dr. Nomen (Teacher Q&amp;A)</span>
          </button>

          <button
            type="button"
            data-testid="whiteboard-button"
            onClick={onOpenWhiteboard}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-medium border border-teal-500/35 transition-colors cursor-pointer"
          >
            <FlaskConical className="w-4 h-4 text-teal-300 shrink-0" />
            <span>Whiteboard Element Combiner</span>
          </button>

          <button
            type="button"
            data-testid="periodic-table-button"
            onClick={onOpenPeriodicTable}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-medium border border-indigo-500/35 transition-colors cursor-pointer"
          >
            <Atom className="w-4 h-4 text-indigo-300 shrink-0" />
            <span>Modern Periodic Table &amp; Polyatomic Ions</span>
          </button>

          <button
            type="button"
            data-testid="nav-assessment-table"
            onClick={onOpenAssessmentTable}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-medium border border-amber-500/40 transition-colors cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Back Table: Assessments (Rules 1–8)</span>
          </button>
        </div>

        {/* Color-Coded Rule Books 1–8 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-sky-300" />
              <span>Nomenclature Rules (1–8)</span>
            </p>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {unlockedCount}/8 open
            </span>
          </div>

          <div className="space-y-1.5">
            {NOMENCLATURE_RULES.map((r) => {
              const st = ruleStatusMap[r.id];
              const locked = st ? st.locked : r.id !== 1;
              const passed = Boolean(st?.passed);
              const isNextDay = st?.status === 'locked-next-day';
              const theme = getRuleTheme(r.id);
              const isActive = activeRuleId === r.id;

              return (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`menu-rule-${r.id}`}
                  data-rule-status={
                    isNextDay
                      ? 'locked-next-day'
                      : locked
                        ? 'locked'
                        : passed
                          ? 'passed'
                          : 'open'
                  }
                  onClick={() => onSelectRule(r.id)}
                  className={`w-full flex items-center justify-between gap-2.5 text-left px-3 py-2 min-h-[44px] rounded-xl border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                      : theme.cardBgClass
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 ${
                        isActive
                          ? 'bg-amber-400 text-slate-950'
                          : passed && !locked
                            ? 'bg-emerald-600 text-white'
                            : theme.badgeBgClass
                      }`}
                    >
                      {r.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-white leading-snug truncate">
                        {r.title}
                      </div>
                      <div className={`text-[11px] ${theme.kickerTextClass}`}>
                        Subtopic {r.id} · {r.id <= 4 ? 'Left Table' : 'Right Table'}
                      </div>
                    </div>
                  </div>

                  {isNextDay ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Next Day</span>
                    </span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-300 shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked</span>
                    </span>
                  ) : passed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Passed</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                      <LockOpen className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="pt-2 mt-auto border-t border-slate-800 space-y-2">
          <button
            type="button"
            data-testid="menu-download-offline-button"
            disabled={isDownloadingOffline}
            onClick={onDownloadOffline}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-slate-100 text-sm font-medium border border-sky-500/35 transition-colors cursor-pointer"
          >
            {isDownloadingOffline ? (
              <Loader2 className="w-4 h-4 animate-spin text-sky-300" />
            ) : (
              <Download className="w-4 h-4 text-sky-300" />
            )}
            <span>
              {isDownloadingOffline ? 'Packaging Offline HTML...' : 'Download Offline HTML'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDeploymentGuide}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 text-sm font-medium border border-emerald-500/35 transition-colors cursor-pointer"
          >
            <BookOpenCheck className="w-4 h-4 text-emerald-300" />
            <span>Code.gs &amp; Setup Guide</span>
          </button>

          {offlineStatus && (
            <p role="status" className="text-xs text-sky-300 px-1 text-center">
              {offlineStatus}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              onToggleFullscreen();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-600/80 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
          </button>

          <button
            type="button"
            data-testid="menu-signout-button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-rose-950/70 hover:bg-rose-900/80 text-rose-100 text-sm font-semibold border border-rose-500/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
