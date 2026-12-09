import { useEffect } from 'react';
import { Atom, BookOpen, FlaskConical, GraduationCap, Users, X } from 'lucide-react';
import { LabStudent } from '../lab/studentsData';
import { ChemProse } from './ChemFormula';

interface StudentModalProps {
  student: LabStudent | null;
  onClose: () => void;
  onOpenRule: (ruleId: number) => void;
  onOpenWhiteboard: () => void;
  onOpenPeriodicTable: () => void;
  onOpenDrNomen: () => void;
}

export function StudentModal({
  student,
  onClose,
  onOpenRule,
  onOpenWhiteboard,
  onOpenPeriodicTable,
  onOpenDrNomen,
}: StudentModalProps) {
  useEffect(() => {
    if (!student) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="student-modal-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-modal-title"
        data-testid="student-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#0f172a] border border-slate-700/80 text-slate-100 shadow-2xl p-6 my-auto"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-700/80">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`flex items-center justify-center w-12 h-12 rounded-xl text-white shrink-0 ${
                student.station === 'Left Table' ? 'bg-sky-600' : 'bg-teal-600'
              }`}
            >
              <Users className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                {student.seatLabel}
              </p>
              <h2 id="student-modal-title" className="text-xl sm:text-2xl font-semibold text-white">
                {student.name} · Lab Partner
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student study partner dialog"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1">
              Currently Practicing
            </p>
            <p className="text-base font-semibold text-white">{student.topic}</p>
            <div className="mt-2 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2 text-sm sm:text-base text-teal-300 font-medium">
              <ChemProse text={student.experimentExample} />
            </div>
          </div>

          <div className="rounded-xl bg-slate-900/75 border border-slate-700/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1">
              {student.name}&apos;s Study Note
            </p>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              &ldquo;<ChemProse text={student.studyTip} />&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenRule(student.focusRuleId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Rule {student.focusRuleId}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWhiteboard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-600/80 transition-colors cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-sky-300" />
              <span>Whiteboard</span>
            </button>
            <button
              type="button"
              onClick={onOpenPeriodicTable}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-600/80 transition-colors cursor-pointer"
            >
              <Atom className="w-4 h-4 text-teal-300" />
              <span>Periodic Table</span>
            </button>
            <button
              type="button"
              onClick={onOpenDrNomen}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium border border-slate-600/80 transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-amber-300" />
              <span>Ask Dr. Nomen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
