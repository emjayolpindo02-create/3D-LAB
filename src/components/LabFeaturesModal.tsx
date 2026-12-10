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
  LayoutGrid,
  Loader2,
  Lock,
  LockOpen,
  Users,
  X,
} from 'lucide-react';
import { NOMENCLATURE_RULES } from '../lab/rulesData';
import { getRuleTheme } from '../lab/ruleThemes';
import { LAB_STUDENTS } from '../lab/studentsData';
import { RuleStatusItem } from '../lab/appsScriptClient';
import { ChemProse } from './ChemFormula';

interface LabFeaturesModalProps {
  open: boolean;
  ruleStatusMap: Record<number, RuleStatusItem>;
  isDownloadingOffline: boolean;
  offlineStatus: string | null;
  onClose: () => void;
  onOpenDrNomen: () => void;
  onOpenPeriodicTable: () => void;
  onOpenWhiteboard: () => void;
  onOpenAssessmentTable: (ruleId?: number) => void;
  onDownloadOffline: () => void;
  onOpenVariableMetalGuide?: () => void;
  onOpenRealLifeCases?: (tab?: 'cases' | 'water') => void;
  onSelectRule: (ruleId: number) => void;
}

export function LabFeaturesModal({
  open,
  ruleStatusMap,
  isDownloadingOffline,
  offlineStatus,
  onClose,
  onOpenDrNomen,
  onOpenPeriodicTable,
  onOpenWhiteboard,
  onOpenAssessmentTable,
  onDownloadOffline,
  onOpenVariableMetalGuide,
  onOpenRealLifeCases,
  onSelectRule,
}: LabFeaturesModalProps) {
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
      data-testid="all-features-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-features-title"
        data-testid="all-features-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0f172a] border border-slate-700/80 text-slate-100 shadow-2xl p-4 sm:p-5 my-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-700/80">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-sky-600 text-white shrink-0">
              <LayoutGrid className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Complete Laboratory Directory · {unlockedCount} / 8 Rules Open
              </p>
              <h2
                id="all-features-title"
                className="text-xl sm:text-2xl font-semibold text-white leading-snug"
              >
                All Chemistry Lab Features
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close all features overview"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Core Interactive Tools Section */}
          <section aria-label="Interactive Lab Stations">
            <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
              1. Interactive Teaching, Assessment &amp; Reference Stations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Dr. Nomen Card */}
              <div className="rounded-xl bg-slate-900/90 border border-sky-500/35 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-white p-0.5 border border-sky-400/60 shrink-0 overflow-hidden">
                      <img
                        src={
                          (
                            window as unknown as {
                              __OFFLINE_ASSETS__?: { drNomen?: string };
                            }
                          ).__OFFLINE_ASSETS__?.drNomen || '/assets/aistudio/image_0dcc7996.png'
                        }
                        alt="Dr. Nomen"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Ask Dr. Nomen</h4>
                      <p className="text-xs text-sky-300">Front Chemistry Teacher</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Ask Dr. Nomen about chemical formulas, ion combinations, Stock vs. Traditional
                    naming, acids, or elements.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="hub-open-dr-nomen"
                  onClick={onOpenDrNomen}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Ask Dr. Nomen</span>
                </button>
              </div>

              {/* Whiteboard Combiner Card */}
              <div className="rounded-xl bg-slate-900/90 border border-teal-500/35 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-teal-600 text-white shrink-0">
                      <FlaskConical className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-white">Whiteboard Combiner</h4>
                      <p className="text-xs text-teal-300">Front Classroom Board</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Combine positive cations and negative anions to compute formulas,
                    IUPAC/Traditional names, and sync live to the 3D whiteboard.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="hub-open-whiteboard"
                  onClick={onOpenWhiteboard}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Open Whiteboard</span>
                </button>
              </div>

              {/* Periodic Table & Polyatomic Card */}
              <div className="rounded-xl bg-slate-900/90 border border-indigo-500/35 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600 text-white shrink-0">
                      <Atom className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-white">Modern Periodic Table</h4>
                      <p className="text-xs text-indigo-300">118 Elements &amp; Polyatomic Ions</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Explore all 118 elements with oxidation states and nomenclature notes, plus 16
                    essential polyatomic ions and ternary acids.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="hub-open-periodic-table"
                  onClick={onOpenPeriodicTable}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Atom className="w-4 h-4" />
                  <span>Open Periodic Table</span>
                </button>
              </div>

              {/* Back Assessment Table Card */}
              <div className="rounded-xl bg-slate-900/90 border border-amber-500/40 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-600 text-white shrink-0">
                      <ClipboardCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-white">Back Assessment Table</h4>
                      <p className="text-xs text-amber-300">Separate Back Table · Rules 1–8</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Turn to the back table or open directly to take the 10-item server-graded
                    assessments for unlocked rules.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="hub-open-assessment-table"
                  onClick={() => onOpenAssessmentTable()}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>Open Assessment Table</span>
                </button>
              </div>

              {/* Variable Metal Dual Nomenclature Guide Card */}
              {onOpenVariableMetalGuide && (
                <div className="rounded-xl bg-[#ffffff] border-2 border-[#8fd3ff] p-4 flex flex-col justify-between gap-3 text-[#27364d]">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#2f80ed] text-[#ffffff] shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </span>
                      <div>
                        <h4 className="font-semibold text-[#27364d] text-base">
                          Stock vs. Traditional Guide
                        </h4>
                        <p className="text-sm font-semibold text-[#2f80ed]">
                          Subtopics 3 &amp; 7 · 9 Variable Metals
                        </p>
                      </div>
                    </div>
                    <p className="text-base text-[#4c5f7a] leading-relaxed">
                      Compare STOCK (Roman numerals) and TRADITIONAL (-ous / -ic) names with self-test
                      &ldquo;?&rdquo; toggles and a Try It builder.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="hub-open-stock-traditional-button"
                    onClick={onOpenVariableMetalGuide}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold transition-colors cursor-pointer"
                  >
                    <BookOpenCheck className="w-4 h-4 shrink-0" />
                    <span>Open the Stock vs Traditional Table</span>
                  </button>
                </div>
              )}

              {/* Real-Life Cases & Water Purification Enrichment Card */}
              {onOpenRealLifeCases && (
                <div className="rounded-xl bg-[#fffdf5] border-2 border-[#ffd45e] p-4 flex flex-col justify-between gap-3 text-[#27364d]">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#ffd45e] text-[#27364d] shrink-0">
                        <FlaskConical className="w-5 h-5" />
                      </span>
                      <div>
                        <h4 className="font-semibold text-[#27364d] text-base">
                          Real-Life Cases &amp; Water Enrichment
                        </h4>
                        <p className="text-sm font-semibold text-[#9a6300]">
                          8 Stories + Water Treatment Compounds
                        </p>
                      </div>
                    </div>
                    <p className="text-base text-[#4c5f7a] leading-relaxed">
                      See how farmers, pharmacies, water plants, and households use chemical
                      names safely, with answers spoken by Dr. Nomen.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="hub-open-real-life-cases-button"
                    onClick={() => onOpenRealLifeCases('cases')}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-base font-bold transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Open Real-Life Cases &amp; Water Guide</span>
                  </button>
                </div>
              )}

              {/* Standalone Offline HTML Card */}
              <div className="rounded-xl bg-slate-900/90 border border-emerald-400/35 p-4 flex flex-col justify-between gap-3 md:col-span-1 lg:col-span-1">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-600 text-white shrink-0">
                      <Download className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-white">Offline HTML Package</h4>
                      <p className="text-xs text-emerald-300">
                        Single-File Standalone App
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Save a self-contained HTML copy of I-LAB—including the 3D lab, lessons,
                    and video walkthrough—so you can open and run it in any browser offline.
                  </p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="hub-download-offline-button"
                    disabled={isDownloadingOffline}
                    onClick={onDownloadOffline}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {isDownloadingOffline ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>
                      {isDownloadingOffline ? 'Packaging Offline HTML…' : 'Download Offline HTML'}
                    </span>
                  </button>
                  {offlineStatus && (
                    <p role="status" className="text-xs text-emerald-300 text-center">
                      {offlineStatus}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* All 8 Rules Study Books Section */}
          <section aria-label="Nomenclature Rule Study Books">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-300" />
                <span>2. All 8 Rule Study Books (Side Lab Tables)</span>
              </h3>
              <span className="text-xs text-slate-400">
                Pass each rule to unlock the next rule at 12:00 AM the following day
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {NOMENCLATURE_RULES.map((rule) => {
                const st = ruleStatusMap[rule.id];
                const locked = st ? st.locked : rule.id !== 1;
                const passed = Boolean(st?.passed);
                const isNextDay = st?.status === 'locked-next-day';
                const theme = getRuleTheme(rule.id);

                return (
                  <button
                    key={rule.id}
                    type="button"
                    data-testid={`hub-rule-${rule.id}`}
                    onClick={() => onSelectRule(rule.id)}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-1.5 min-h-[92px] ${
                      isNextDay
                        ? 'bg-amber-950/35 hover:bg-amber-950/55 border-amber-400/55'
                        : locked
                          ? 'bg-rose-950/35 hover:bg-rose-950/55 border-rose-400/55'
                          : passed
                            ? 'bg-emerald-950/45 hover:bg-emerald-950/65 border-emerald-400/60'
                            : theme.cardBgClass
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold shadow-sm ${
                          isNextDay
                            ? 'bg-amber-600 text-white'
                            : locked
                              ? 'bg-rose-600 text-white'
                              : passed
                                ? 'bg-emerald-600 text-white'
                                : theme.badgeBgClass
                        }`}
                      >
                        {rule.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                        {isNextDay ? (
                          <span className="text-amber-300 inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> Next Day
                          </span>
                        ) : locked ? (
                          <span className="text-rose-300 inline-flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5" /> Locked
                          </span>
                        ) : passed ? (
                          <span className="text-emerald-300 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                          </span>
                        ) : (
                          <span className="text-emerald-300 inline-flex items-center gap-1">
                            <LockOpen className="w-3.5 h-3.5" /> Open
                          </span>
                        )}
                      </span>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                        {rule.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {rule.id <= 4 ? 'Left Table' : 'Right Table'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Classroom Students Section */}
          <section aria-label="Classroom Students">
            <h3 className="text-sm sm:text-base font-semibold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-300" />
              <span>3. Classroom Students (Seated at Lab Benches)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {LAB_STUDENTS.map((st) => (
                <div
                  key={st.id}
                  data-testid={`hub-student-${st.id}`}
                  className="text-left p-3.5 rounded-xl bg-slate-900/85 border border-slate-700/80 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white text-sm sm:text-base">
                        {st.name}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          st.station === 'Left Table'
                            ? 'bg-sky-950 text-sky-300 border border-sky-500/30'
                            : 'bg-teal-950 text-teal-300 border border-teal-500/30'
                        }`}
                      >
                        {st.station}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{st.topic}</p>
                  </div>
                  <div className="text-xs text-teal-300 font-medium bg-slate-950/80 border border-slate-800 rounded px-2 py-1">
                    <ChemProse text={st.experimentExample} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
