import { FormEvent, useEffect, useRef, useState } from 'react';
import { BookOpen, Grid, Send, Sparkles, X } from 'lucide-react';
import { askDrNomen, DR_NOMEN_QUICK_QUESTIONS, DrNomenReply } from '../lab/drNomenTutor';
import { ChemFormula, ChemProse } from './ChemFormula';

interface ChatMessage {
  id: string;
  sender: 'dr-nomen' | 'student';
  text: string;
  reply?: DrNomenReply;
}

interface DrNomenModalProps {
  open: boolean;
  onClose: () => void;
  onOpenRule: (ruleId: number) => void;
  onOpenPeriodicTable: () => void;
}

export function DrNomenModal({
  open,
  onClose,
  onOpenRule,
  onOpenPeriodicTable,
}: DrNomenModalProps) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'dr-nomen',
      text: 'Welcome to my chemistry laboratory! I am Dr. Nomen. Ask me about any formula (like Fe2O3, Mg3(PO4)2, H2SO4), an ion pair, a periodic element, polyatomic ions, or any of Rules 1 to 8!',
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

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

  useEffect(() => {
    if (!open) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [open, messages]);

  if (!open) return null;

  const submitQuestion = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = askDrNomen(trimmed);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setMessages((prev) => [
      ...prev,
      { id: `q-${stamp}`, sender: 'student', text: trimmed },
      { id: `a-${stamp}`, sender: 'dr-nomen', text: reply.answer, reply },
    ]);
    setQuestion('');
    inputRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuestion(question);
  };

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="dr-nomen-backdrop"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dr-nomen-title"
        data-testid="dr-nomen-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0f172a] border border-slate-700/80 text-slate-100 shadow-2xl overflow-hidden my-auto"
      >
        {/* Header with Dr. Nomen portrait */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-slate-900/95 border-b border-slate-700/80 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white border-2 border-sky-400/70 p-1 shrink-0 overflow-hidden shadow-sm">
              <img
                src={
                  (
                    window as unknown as {
                      __OFFLINE_ASSETS__?: { drNomen?: string };
                    }
                  ).__OFFLINE_ASSETS__?.drNomen || '/assets/aistudio/image_0dcc7996.png'
                }
                alt="Dr. Nomen, Chemistry Instructor"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Front Laboratory Instructor
              </p>
              <h2
                id="dr-nomen-title"
                className="text-xl sm:text-2xl font-semibold text-white leading-snug"
              >
                Ask Dr. Nomen
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Chemical Nomenclature, Formulas, Elements &amp; Polyatomic Ions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dr. Nomen Q&A panel"
            className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick question suggestions */}
        <div className="px-5 py-3 bg-slate-900/70 border-b border-slate-800 shrink-0">
          <p className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Quick Questions (Tap to Ask):</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DR_NOMEN_QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => submitQuestion(q)}
                className="px-2.5 py-1.5 min-h-[36px] text-xs sm:text-sm rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 border border-slate-700 transition-colors cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Log */}
        <div
          data-testid="dr-nomen-messages"
          className="flex-1 min-h-[220px] max-h-[46vh] overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-950/60"
        >
          {messages.map((msg) => {
            const isTeacher = msg.sender === 'dr-nomen';
            return (
              <div
                key={msg.id}
                className={`flex ${isTeacher ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 text-sm sm:text-base leading-relaxed ${
                    isTeacher
                      ? 'bg-slate-900 border border-slate-700/90 text-slate-100'
                      : 'bg-sky-600/30 border border-sky-400/50 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        isTeacher ? 'text-sky-300' : 'text-sky-200'
                      }`}
                    >
                      {isTeacher ? 'Dr. Nomen' : 'You'}
                    </span>
                    {msg.reply?.formulaBadge && (
                      <span className="px-2 py-0.5 rounded bg-teal-950/90 border border-teal-500/40 text-teal-300 text-xs sm:text-sm font-semibold">
                        <ChemFormula formula={msg.reply.formulaBadge} />
                      </span>
                    )}
                  </div>

                  <p className="text-slate-100">
                    <ChemProse text={msg.text} />
                  </p>

                  {isTeacher && (msg.reply?.relatedRuleId || msg.reply?.openPeriodicTable) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.reply.relatedRuleId && (
                        <button
                          type="button"
                          onClick={() => onOpenRule(msg.reply!.relatedRuleId!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Open Rule {msg.reply.relatedRuleId}</span>
                        </button>
                      )}
                      {msg.reply.openPeriodicTable && (
                        <button
                          type="button"
                          onClick={onOpenPeriodicTable}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          <Grid className="w-3.5 h-3.5" />
                          <span>Open Periodic Table</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={listEndRef} />
        </div>

        {/* Question Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-slate-900/95 border-t border-slate-700/80 flex items-center gap-2.5 shrink-0"
        >
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask Dr. Nomen (e.g., Name Fe2O3, copper, nitrate, Rule 5)..."
            aria-label="Ask Dr. Nomen a chemistry question"
            data-testid="dr-nomen-input"
            className="flex-1 min-w-0 h-11 px-3.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm sm:text-base placeholder:text-slate-400 focus:outline-2 focus:outline-sky-400"
          />
          <button
            type="submit"
            data-testid="dr-nomen-submit"
            className="inline-flex items-center justify-center gap-2 px-4 min-w-[44px] h-11 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
