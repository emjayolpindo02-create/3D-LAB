import { useEffect, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { getPortalStepForProgress } from '../lab/homeTopicsData';

interface LabPortalTransitionProps {
  active: boolean;
  targetLabel?: string;
  onRevealLab: () => void;
  onComplete: () => void;
}

export function LabPortalTransition({
  active,
  targetLabel,
  onRevealLab,
  onComplete,
}: LabPortalTransitionProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'flash' | 'zoom' | 'reveal'>('flash');

  useEffect(() => {
    if (!active) {
      setProgress(0);
      setPhase('flash');
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setPhase('reveal');
      setProgress(100);
      const tReveal = window.setTimeout(() => {
        onRevealLab();
      }, 80);
      const tDone = window.setTimeout(() => {
        onComplete();
      }, 180);
      return () => {
        window.clearTimeout(tReveal);
        window.clearTimeout(tDone);
      };
    }

    setPhase('flash');
    setProgress(15);

    const start = performance.now();
    const totalMs = 620;
    let rafId = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= 160) {
        setPhase('zoom');
      }
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('reveal');
        onRevealLab();
        doneTimer = window.setTimeout(() => {
          onComplete();
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
    };
  }, [active, onRevealLab, onComplete]);

  if (!active) return null;

  const step = getPortalStepForProgress(progress);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="lab-portal-transition"
      data-phase={phase}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#ffffff] via-[#e8f6ff] to-[#fff6df] transition-all duration-200 ${
        phase === 'reveal' ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Quick White Flash Overlay (behind center zoom emblem) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[#ffffff] portal-quick-flash"
      />

      {/* Light Zoom Ring & Center Emblem */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 portal-quick-zoom">
        <div className="relative flex items-center justify-center w-24 h-24 rounded-3xl bg-[#2f80ed] border-4 border-[#ffd45e] shadow-[0_14px_36px_rgba(47,128,237,0.38)] mb-4">
          <FlaskConical className="w-11 h-11 text-[#ffd45e]" />
        </div>

        <p className="font-display text-xs sm:text-sm uppercase tracking-[0.18em] text-[#2f80ed]">
          {targetLabel || 'Virtual Chemistry Lab'}
        </p>
        <h2
          data-testid="portal-loading-message"
          className="mt-1 font-display text-2xl sm:text-3xl uppercase text-[#27364d]"
        >
          {step.message}
        </h2>

        <div className="mt-4 w-56 h-3 rounded-full bg-[#ffffff] border-2 border-[#8fd3ff] overflow-hidden p-0.5">
          <div
            data-testid="portal-progress-bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-full rounded-full bg-gradient-to-r from-[#2f80ed] to-[#ffd45e] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
