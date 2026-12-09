import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getOptionalRecordedAudioUrl,
  loadVoicePreferences,
  pauseOrResumeDrNomenSpeech,
  saveVoicePreferences,
  speakAsDrNomen,
  splitIntoSentences,
  stopDrNomenSpeech,
  VoiceSpeedPreset,
} from '../lab/drNomenVoice';
import { getStepByStepForSubtopic, StepHighlightRole } from '../lab/stepByStepData';
import { ChemFormula, ChemProse } from './ChemFormula';
import { DrNomenAvatar } from './DrNomenAvatar';

interface StepByStepPlayerProps {
  ruleId: number;
}

const SPEED_OPTIONS: VoiceSpeedPreset[] = ['slow', 'normal', 'fast'];

const PREFIX_CHART: Array<{ count: number; prefix: string }> = [
  { count: 1, prefix: 'mono-' },
  { count: 2, prefix: 'di-' },
  { count: 3, prefix: 'tri-' },
  { count: 4, prefix: 'tetra-' },
  { count: 5, prefix: 'penta-' },
  { count: 6, prefix: 'hexa-' },
  { count: 7, prefix: 'hepta-' },
  { count: 8, prefix: 'octa-' },
  { count: 9, prefix: 'nona-' },
  { count: 10, prefix: 'deca-' },
];

function roleCardStyle(role: StepHighlightRole): string {
  switch (role) {
    case 'cation':
      return 'bg-[#e8f6ff] border-[#8fd3ff] text-[#1b5ec2]';
    case 'anion':
      return 'bg-[#d9f7ea] border-[#7fdcb8] text-[#1f6b4b]';
    case 'stock':
      return 'bg-[#e8f6ff] border-[#2f80ed] text-[#1b5ec2]';
    case 'traditional':
      return 'bg-[#fff0f0] border-[#ff8b8b] text-[#c93b3b]';
    case 'result':
      return 'bg-[#fff6df] border-[#ffd45e] text-[#27364d]';
    default:
      return 'bg-[#f4f7fb] border-[#cbd8eb] text-[#27364d]';
  }
}

export function StepByStepPlayer({ ruleId }: StepByStepPlayerProps) {
  const lesson = useMemo(() => getStepByStepForSubtopic(ruleId), [ruleId]);
  const totalScreens = lesson.steps.length + 1; // Steps 1..N plus final "Try it yourself"
  const [currentIdx, setCurrentIdx] = useState(0);
  const [whyOpen, setWhyOpen] = useState(false);

  const [prefs, setPrefs] = useState(() => loadVoicePreferences());
  const [hasUserActivatedVoice, setHasUserActivatedVoice] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Caption highlighting state
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(-1);
  const [wordHighlightRange, setWordHighlightRange] = useState<{ start: number; end: number } | null>(
    null,
  );

  // Mini quiz state on final checkpoint screen
  const [selectedQuizOpt, setSelectedQuizOpt] = useState<string | null>(null);

  const autoPlayAdvanceTimerRef = useRef<number | null>(null);

  // Reset when subtopic changes
  useEffect(() => {
    stopDrNomenSpeech();
    if (autoPlayAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoPlayAdvanceTimerRef.current);
      autoPlayAdvanceTimerRef.current = null;
    }
    setCurrentIdx(0);
    setWhyOpen(false);
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveSentenceIdx(-1);
    setWordHighlightRange(null);
    setSelectedQuizOpt(null);
    return () => {
      stopDrNomenSpeech();
      if (autoPlayAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoPlayAdvanceTimerRef.current);
      }
    };
  }, [ruleId]);

  // Save voice preferences to sessionStorage ONLY
  useEffect(() => {
    saveVoicePreferences(prefs);
  }, [prefs]);

  const isQuizScreen = currentIdx === lesson.steps.length;
  const activeStep = isQuizScreen ? null : lesson.steps[currentIdx];

  const activeCaptionText = activeStep
    ? activeStep.caption
    : lesson.tryItYourself.prompt;

  const captionSentences = useMemo(
    () => splitIntoSentences(activeCaptionText),
    [activeCaptionText],
  );

  const speakCurrentScreen = (
    stepIndexOverride?: number,
    customTextOverride?: string,
    speedOverride?: VoiceSpeedPreset,
    mutedOverride?: boolean,
  ) => {
    const idx = stepIndexOverride ?? currentIdx;
    const isQuiz = idx >= lesson.steps.length;
    const text =
      customTextOverride ??
      (isQuiz ? lesson.tryItYourself.prompt : lesson.steps[idx].caption);

    const recordedUrl =
      !customTextOverride && !isQuiz ? getOptionalRecordedAudioUrl(ruleId, idx) : null;

    if (autoPlayAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoPlayAdvanceTimerRef.current);
      autoPlayAdvanceTimerRef.current = null;
    }

    setHasUserActivatedVoice(true);
    setIsPaused(false);
    setWordHighlightRange(null);
    setActiveSentenceIdx(0);

    speakAsDrNomen(text, {
      speed: speedOverride ?? prefs.speed,
      muted: mutedOverride ?? prefs.muted,
      recordedAudioUrl: recordedUrl,
      onStart: () => {
        setIsSpeaking(true);
      },
      onSentenceIndex: (sIdx) => {
        setActiveSentenceIdx(sIdx);
        setWordHighlightRange(null);
      },
      onWordBoundary: (charIdx, charLength) => {
        setWordHighlightRange({ start: charIdx, end: charIdx + Math.max(1, charLength) });
      },
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setWordHighlightRange(null);
        setActiveSentenceIdx(-1);
      },
    });
  };

  // Auto-advance timer when Auto-play is on AND speech finished (after user has tapped at least once)
  useEffect(() => {
    if (!autoPlay || !hasUserActivatedVoice || isSpeaking || isPaused || isQuizScreen) return;
    autoPlayAdvanceTimerRef.current = window.setTimeout(() => {
      const nextIdx = currentIdx + 1;
      if (nextIdx < totalScreens) {
        setCurrentIdx(nextIdx);
        setWhyOpen(false);
        speakCurrentScreen(nextIdx);
      } else {
        setAutoPlay(false);
      }
    }, 1100);

    return () => {
      if (autoPlayAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoPlayAdvanceTimerRef.current);
        autoPlayAdvanceTimerRef.current = null;
      }
    };
  }, [autoPlay, hasUserActivatedVoice, isSpeaking, isPaused, isQuizScreen, currentIdx, totalScreens]);

  const handleGoToStep = (nextIdx: number, triggeredByTap = true) => {
    const clamped = Math.max(0, Math.min(totalScreens - 1, nextIdx));
    stopDrNomenSpeech();
    setIsSpeaking(false);
    setIsPaused(false);
    setWhyOpen(false);
    setCurrentIdx(clamped);
    setActiveSentenceIdx(-1);
    setWordHighlightRange(null);

    if (triggeredByTap && (hasUserActivatedVoice || clamped > 0)) {
      speakCurrentScreen(clamped);
    }
  };

  const handleTogglePause = () => {
    if (!isSpeaking) return;
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    pauseOrResumeDrNomenSpeech(nextPaused);
  };

  const handleSpeedChange = (nextSpeed: VoiceSpeedPreset) => {
    setPrefs((prev) => ({ ...prev, speed: nextSpeed }));
    if (isSpeaking && !isPaused) {
      speakCurrentScreen(currentIdx, undefined, nextSpeed, prefs.muted);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !prefs.muted;
    setPrefs((prev) => ({ ...prev, muted: nextMuted }));
    if (nextMuted) {
      stopDrNomenSpeech();
      setIsSpeaking(false);
      setIsPaused(false);
    } else if (hasUserActivatedVoice) {
      speakCurrentScreen(currentIdx, undefined, prefs.speed, false);
    }
  };

  const renderHighlightedCaption = () => {
    if (wordHighlightRange && !isSpeaking) {
      return <span>{activeCaptionText}</span>;
    }

    if (captionSentences.length > 1 && activeSentenceIdx >= 0) {
      return (
        <span className="space-x-1">
          {captionSentences.map((sentence, idx) => (
            <span
              key={idx}
              className={
                idx === activeSentenceIdx && isSpeaking
                  ? 'bg-[#ffd45e]/60 text-[#27364d] px-1.5 py-0.5 rounded-md font-bold transition-colors'
                  : 'text-[#27364d]'
              }
            >
              {sentence}
            </span>
          ))}
        </span>
      );
    }

    if (wordHighlightRange && isSpeaking) {
      const safeStart = Math.max(0, Math.min(activeCaptionText.length, wordHighlightRange.start));
      const safeEnd = Math.max(safeStart, Math.min(activeCaptionText.length, wordHighlightRange.end));
      return (
        <span>
          <span>{activeCaptionText.slice(0, safeStart)}</span>
          <span className="bg-[#ffd45e]/75 text-[#27364d] px-1 rounded font-bold">
            {activeCaptionText.slice(safeStart, safeEnd)}
          </span>
          <span>{activeCaptionText.slice(safeEnd)}</span>
        </span>
      );
    }

    return <ChemProse text={activeCaptionText} />;
  };

  const speedSliderIndex = SPEED_OPTIONS.indexOf(prefs.speed);

  return (
    <section
      data-testid={`step-by-step-player-rule-${ruleId}`}
      aria-label={`Step-by-Step with Dr. Nomen for Subtopic ${ruleId}`}
      className="rounded-2xl border-2 border-[#8fd3ff] bg-[#ffffff] shadow-[0_8px_24px_rgba(47,128,237,0.12)] overflow-hidden text-[#27364d]"
    >
      {/* Top Bar: Dr. Nomen Portrait + Voice Controls */}
      <div className="bg-[#f2f9ff] border-b-2 border-[#d6ecff] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <DrNomenAvatar isSpeaking={isSpeaking && !isPaused && !prefs.muted} size="sm" />
          <div className="hidden sm:block pl-2 border-l border-[#cde6ff]">
            <p className="font-display text-base text-[#2f80ed] uppercase tracking-wide">
              Step-by-Step with Dr. Nomen
            </p>
            <p className="text-sm font-semibold text-[#4c5f7a]">
              Worked Example:{' '}
              <span className="font-mono font-bold text-[#27364d]">
                <ChemProse text={lesson.workedExampleLabel} />
              </span>
            </p>
          </div>
        </div>

        {/* Voice Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="hear-dr-nomen-button"
            onClick={() => speakCurrentScreen()}
            className="game-glossy-btn inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] text-sm font-bold shadow-xs cursor-pointer"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Hear Dr. Nomen</span>
          </button>

          <button
            type="button"
            data-testid="dr-nomen-pause-button"
            disabled={!isSpeaking}
            onClick={handleTogglePause}
            aria-label={isPaused ? 'Resume speech' : 'Pause speech'}
            className="inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] disabled:opacity-45 text-[#27364d] border border-[#8fd3ff] text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
          >
            {isPaused ? <Play className="w-4 h-4 text-[#2f80ed]" /> : <Pause className="w-4 h-4 text-[#2f80ed]" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            data-testid="dr-nomen-replay-button"
            onClick={() => speakCurrentScreen()}
            aria-label="Replay step narration"
            className="inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] text-[#27364d] border border-[#8fd3ff] text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#2f80ed]" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            data-testid="dr-nomen-mute-button"
            aria-pressed={prefs.muted}
            onClick={handleToggleMute}
            className={`inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-xl border text-sm font-bold cursor-pointer ${
              prefs.muted
                ? 'bg-[#fff0f0] border-[#ff8b8b] text-[#c93b3b]'
                : 'bg-[#d9f7ea] border-[#7fdcb8] text-[#1f6b4b]'
            }`}
          >
            {prefs.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{prefs.muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Speed Slider & Auto-play Bar */}
      <div className="bg-[#ffffff] border-b border-[#e8f4ff] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Progress Dots */}
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Lesson step progress">
          {Array.from({ length: totalScreens }).map((_, idx) => {
            const isCurrent = idx === currentIdx;
            const isDone = idx < currentIdx;
            const isQuizDot = idx === lesson.steps.length;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={isQuizDot ? 'Try it yourself checkpoint' : `Step ${idx + 1}`}
                data-testid={`step-dot-${idx + 1}`}
                onClick={() => handleGoToStep(idx, hasUserActivatedVoice)}
                className={`min-h-[34px] min-w-[34px] px-2 rounded-full font-display text-xs transition-all cursor-pointer border ${
                  isCurrent
                    ? 'bg-[#2f80ed] text-[#ffffff] border-[#1b5ec2] scale-105 shadow-xs'
                    : isDone
                      ? 'bg-[#d9f7ea] text-[#1f6b4b] border-[#7fdcb8]'
                      : 'bg-[#f4f8fd] text-[#4c5f7a] border-[#cfe4fb] hover:bg-[#e8f6ff]'
                }`}
              >
                {isQuizDot ? 'Try' : idx + 1}
              </button>
            );
          })}
        </div>

        {/* Speed Slider + Auto-play */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-bold text-[#27364d]">
            <span>Speed:</span>
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={speedSliderIndex === -1 ? 1 : speedSliderIndex}
              aria-label="Dr. Nomen speech speed"
              data-testid="dr-nomen-speed-slider"
              onChange={(e) => {
                const idx = Number.parseInt(e.target.value, 10);
                handleSpeedChange(SPEED_OPTIONS[idx] ?? 'normal');
              }}
              className="w-24 accent-[#2f80ed] cursor-pointer"
            />
            <span className="px-2 py-0.5 rounded-lg bg-[#fff6df] border border-[#ffd45e] text-xs font-extrabold uppercase">
              {prefs.speed}
            </span>
          </label>

          <button
            type="button"
            data-testid="step-autoplay-toggle"
            aria-pressed={autoPlay}
            onClick={() => {
              const next = !autoPlay;
              setAutoPlay(next);
              if (next && !isSpeaking && !isQuizScreen) {
                speakCurrentScreen();
              }
            }}
            className={`min-h-[38px] px-3 py-1 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
              autoPlay
                ? 'bg-[#ffd45e] border-[#e6ae19] text-[#27364d]'
                : 'bg-[#f4f8fd] border-[#cfe4fb] text-[#4c5f7a] hover:bg-[#e8f6ff]'
            }`}
          >
            {autoPlay ? 'Auto-play: ON' : 'Auto-play: OFF'}
          </button>
        </div>
      </div>

      {/* CENTRAL ANIMATED WORKED EXAMPLE STAGE OR MINI QUIZ */}
      <div className="p-4 sm:p-5 space-y-4 bg-[#fafdff]">
        {!isQuizScreen && activeStep ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#e8f6ff] border border-[#8fd3ff] text-xs font-extrabold uppercase tracking-wide text-[#1b5ec2]">
                  {activeStep.stage.headline}
                </span>
                <h4 className="font-display text-lg sm:text-xl text-[#27364d]">
                  {activeStep.title}
                </h4>
              </div>

              <button
                type="button"
                data-testid="step-why-button"
                aria-expanded={whyOpen}
                onClick={() => {
                  const nextOpen = !whyOpen;
                  setWhyOpen(nextOpen);
                  if (nextOpen && !prefs.muted) {
                    speakCurrentScreen(currentIdx, `Why? ${activeStep.whyReason}`);
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#fff6df] hover:bg-[#ffebb8] border-2 border-[#ffd45e] text-[#27364d] text-sm font-bold cursor-pointer shrink-0"
              >
                <HelpCircle className="w-4 h-4 text-[#c28100]" />
                <span>Why?</span>
              </button>
            </div>

            {whyOpen && (
              <div
                data-testid="step-why-reason-box"
                className="rounded-xl bg-[#fff6df] border-2 border-[#ffd45e] px-4 py-2.5 text-base font-medium text-[#27364d]"
              >
                <strong className="text-[#9a6300]">Why? </strong>
                <ChemProse text={activeStep.whyReason} />
              </div>
            )}

            {/* BIG ANIMATED VISUAL STAGE */}
            <div
              data-testid="step-visual-stage"
              className="rounded-2xl bg-[#ffffff] border-2 border-[#cfe6ff] p-4 sm:p-6 min-h-[175px] flex flex-col items-center justify-center gap-4 shadow-inner"
            >
              {/* Dual Ion Tokens Row */}
              {(activeStep.stage.leftTokens || activeStep.stage.rightTokens) && (
                <div className="flex flex-wrap items-center justify-center gap-4">
                  {activeStep.stage.leftTokens?.map((tok, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl border-2 px-5 py-3 text-center transition-all ${roleCardStyle(
                        tok.role,
                      )}`}
                    >
                      {tok.badge && (
                        <div className="text-xs font-extrabold uppercase tracking-wide mb-1">
                          {tok.badge}
                        </div>
                      )}
                      <div className="font-mono text-2xl sm:text-3xl font-extrabold">
                        {tok.formula ? <ChemFormula formula={tok.formula} /> : tok.text}
                      </div>
                    </div>
                  ))}

                  {activeStep.stage.operator && (
                    <span className="font-display text-3xl text-[#2f80ed]">
                      {activeStep.stage.operator}
                    </span>
                  )}

                  {activeStep.stage.rightTokens?.map((tok, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl border-2 px-5 py-3 text-center transition-all ${roleCardStyle(
                        tok.role,
                      )}`}
                    >
                      {tok.badge && (
                        <div className="text-xs font-extrabold uppercase tracking-wide mb-1">
                          {tok.badge}
                        </div>
                      )}
                      <div className="font-mono text-2xl sm:text-3xl font-extrabold">
                        {tok.formula ? <ChemFormula formula={tok.formula} /> : tok.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Animated Criss-Cross Arrows (Rule 1 Step 3) */}
              {activeStep.stage.showCrissCrossArrows &&
                activeStep.stage.crissCrossCation &&
                activeStep.stage.crissCrossAnion && (
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-12 text-2xl sm:text-3xl font-mono font-extrabold">
                      <span className="px-4 py-2 rounded-xl bg-[#e8f6ff] border-2 border-[#8fd3ff] text-[#1b5ec2]">
                        {activeStep.stage.crissCrossCation.symbol}
                        <sup className="text-[#2f80ed] font-black ml-0.5">
                          {activeStep.stage.crissCrossCation.charge}
                        </sup>
                      </span>
                      <span className="px-4 py-2 rounded-xl bg-[#d9f7ea] border-2 border-[#7fdcb8] text-[#1f6b4b]">
                        PO<sub>4</sub>
                        <sup className="text-[#ff6b6b] font-black ml-0.5">
                          {activeStep.stage.crissCrossAnion.charge}
                        </sup>
                      </span>
                    </div>
                    <svg width="160" height="44" viewBox="0 0 160 44" aria-hidden="true">
                      <defs>
                        <marker id="ccBlue" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                          <path d="M0,0 L7,3.5 L0,7 Z" fill="#2f80ed" />
                        </marker>
                        <marker id="ccCoral" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                          <path d="M0,0 L7,3.5 L0,7 Z" fill="#ff6b6b" />
                        </marker>
                      </defs>
                      <line
                        x1="44"
                        y1="4"
                        x2="122"
                        y2="38"
                        stroke="#2f80ed"
                        strokeWidth="3"
                        strokeDasharray="6 4"
                        markerEnd="url(#ccBlue)"
                        className="criss-cross-line"
                      />
                      <line
                        x1="116"
                        y1="4"
                        x2="38"
                        y2="38"
                        stroke="#ff6b6b"
                        strokeWidth="3"
                        strokeDasharray="6 4"
                        markerEnd="url(#ccCoral)"
                        className="criss-cross-line-reverse"
                      />
                    </svg>
                    <div className="font-mono text-2xl sm:text-3xl font-extrabold px-5 py-2 rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] text-[#27364d]">
                      <ChemFormula formula="Mg3(PO4)2" />
                    </div>
                  </div>
                )}

              {/* Highlighted Big Formula Result */}
              {activeStep.stage.resultFormula && (
                <div className="px-6 py-2.5 rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] font-mono text-3xl sm:text-4xl font-extrabold text-[#27364d] shadow-xs">
                  <ChemFormula formula={activeStep.stage.resultFormula} />
                </div>
              )}

              {/* Prefix Chart (Rule 4 Step 2) */}
              {activeStep.stage.prefixChartHighlight && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full">
                  {PREFIX_CHART.map((p) => {
                    const hl = activeStep.stage.prefixChartHighlight?.includes(p.count);
                    return (
                      <div
                        key={p.count}
                        className={`rounded-xl border px-3 py-2 text-center font-bold ${
                          hl
                            ? 'bg-[#fff6df] border-2 border-[#ffd45e] text-[#27364d] shadow-xs'
                            : 'bg-[#f4f8fd] border-[#d7e8fb] text-[#4c5f7a]'
                        }`}
                      >
                        <span className="font-mono text-sm text-[#2f80ed] mr-1">{p.count}:</span>
                        <span className="text-base">{p.prefix}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Nonmetal Stem Example */}
              {activeStep.stage.nonmetalStemExample && (
                <div className="flex items-center gap-3 rounded-xl bg-[#d9f7ea] border border-[#7fdcb8] px-4 py-2 text-base font-bold text-[#1f6b4b]">
                  <span>{activeStep.stage.nonmetalStemExample.nonmetal}</span>
                  <ArrowRight className="w-4 h-4" />
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#ffffff] border border-[#7fdcb8]">
                    {activeStep.stage.nonmetalStemExample.ion}
                  </span>
                </div>
              )}

              {/* Stock FIRST then Traditional SECOND dual badges (Rules 3 & 7) */}
              {(activeStep.stage.stockBannerName || activeStep.stage.traditionalBannerName) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                  {activeStep.stage.stockBannerName && (
                    <div className="rounded-xl bg-[#e8f6ff] border-2 border-[#2f80ed] p-3 text-center space-y-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase">
                        (II) STOCK · FIRST
                      </span>
                      <p className="text-lg font-extrabold text-[#1b5ec2]">
                        {activeStep.stage.stockBannerName}
                      </p>
                    </div>
                  )}
                  {activeStep.stage.traditionalBannerName && (
                    <div className="rounded-xl bg-[#fff0f0] border-2 border-[#ff8b8b] p-3 text-center space-y-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#ff6b6b] text-[#ffffff] font-display text-xs uppercase">
                        -ous/-ic TRADITIONAL · SECOND
                      </span>
                      <p className="text-lg font-extrabold text-[#c93b3b]">
                        {activeStep.stage.traditionalBannerName}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Name Builder Pieces */}
              {activeStep.stage.nameBuilderParts && (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {activeStep.stage.nameBuilderParts.map((part, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border-2 px-3.5 py-2 text-center ${roleCardStyle(
                        part.role,
                      )}`}
                    >
                      <div className="text-[11px] font-extrabold uppercase tracking-wide opacity-80">
                        {part.label}
                      </div>
                      <div className="text-base sm:text-lg font-extrabold">
                        <ChemProse text={part.value} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Secondary Comparison Example */}
              {activeStep.stage.secondaryExample && (
                <div className="w-full max-w-xl rounded-xl bg-[#e6dcff]/55 border-2 border-[#c5b4f7] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-base">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#ffffff] border border-[#c5b4f7] font-mono font-bold text-[#27364d]">
                      <ChemFormula formula={activeStep.stage.secondaryExample.formula} />
                    </span>
                    <span className="font-bold text-[#27364d]">
                      {activeStep.stage.secondaryExample.name}
                      {activeStep.stage.secondaryExample.altName && (
                        <span className="text-[#c93b3b]">
                          {' '}
                          / {activeStep.stage.secondaryExample.altName}
                        </span>
                      )}
                    </span>
                  </div>
                  {activeStep.stage.secondaryExample.detail && (
                    <span className="text-sm font-semibold text-[#4c5f7a]">
                      <ChemProse text={activeStep.stage.secondaryExample.detail} />
                    </span>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          /* FINAL CHECKPOINT: TRY IT YOURSELF MINI QUESTION */
          <div
            data-testid="step-try-it-yourself"
            className="rounded-2xl bg-[#ffffff] border-2 border-[#7fdcb8] p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#d9f7ea] border border-[#7fdcb8] text-xs font-extrabold uppercase tracking-wide text-[#1f6b4b] mb-1">
                  Try It Yourself!
                </span>
                <h4 className="font-display text-lg sm:text-xl text-[#27364d]">
                  <ChemProse text={lesson.tryItYourself.prompt} />
                </h4>
              </div>
              {lesson.tryItYourself.practiceFormula && (
                <span className="px-4 py-2 rounded-xl bg-[#fff6df] border-2 border-[#ffd45e] font-mono text-xl font-extrabold text-[#27364d]">
                  <ChemProse text={lesson.tryItYourself.practiceFormula} />
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lesson.tryItYourself.options.map((opt, idx) => {
                const isSelected = selectedQuizOpt === opt;
                const isCorrect = opt === lesson.tryItYourself.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    data-testid={`mini-quiz-opt-${idx + 1}`}
                    onClick={() => {
                      setSelectedQuizOpt(opt);
                      if (!prefs.muted) {
                        const praise = isCorrect
                          ? `Great job! ${lesson.tryItYourself.explanation}`
                          : `Good try! The correct answer is ${lesson.tryItYourself.correctAnswer}.`;
                        speakCurrentScreen(currentIdx, praise);
                      }
                    }}
                    className={`min-h-[46px] px-4 py-2.5 rounded-xl border-2 text-left text-base font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? isCorrect
                          ? 'bg-[#d9f7ea] border-[#2f855a] text-[#1f6b4b]'
                          : 'bg-[#fff0f0] border-[#ff6b6b] text-[#c93b3b]'
                        : 'bg-[#f4f8fd] hover:bg-[#e8f6ff] border-[#cfe4fb] text-[#27364d]'
                    }`}
                  >
                    {/^[A-Z][a-zA-Z0-9()]+$/.test(opt) ? <ChemFormula formula={opt} /> : opt}
                  </button>
                );
              })}
            </div>

            {selectedQuizOpt && (
              <div
                data-testid="mini-quiz-feedback"
                role="status"
                className={`rounded-xl border-2 p-3.5 flex items-start gap-2.5 text-base ${
                  selectedQuizOpt === lesson.tryItYourself.correctAnswer
                    ? 'bg-[#d9f7ea] border-[#7fdcb8] text-[#1f6b4b]'
                    : 'bg-[#fff6df] border-[#ffd45e] text-[#27364d]'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">
                    {selectedQuizOpt === lesson.tryItYourself.correctAnswer
                      ? 'Correct!'
                      : `Not quite — answer: ${lesson.tryItYourself.correctAnswer}`}
                  </p>
                  <p className="text-sm sm:text-base mt-0.5">
                    <ChemProse text={lesson.tryItYourself.explanation} />
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ALWAYS-VISIBLE LIVE CAPTION BOX */}
        <div
          data-testid="dr-nomen-live-caption"
          aria-live="polite"
          className="rounded-xl bg-[#e8f6ff] border-2 border-[#8fd3ff] px-4 py-3 text-base leading-relaxed text-[#27364d]"
        >
          <span className="font-display text-sm uppercase tracking-wide text-[#2f80ed] mr-2">
            Dr. Nomen Caption:
          </span>
          {renderHighlightedCaption()}
        </div>

        {/* BOTTOM BACK / NEXT CONTROLS */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            data-testid="step-back-button"
            disabled={currentIdx <= 0}
            onClick={() => handleGoToStep(currentIdx - 1)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#ffffff] hover:bg-[#e8f6ff] disabled:opacity-40 disabled:cursor-not-allowed border-2 border-[#8fd3ff] text-[#27364d] text-base font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span className="text-sm font-bold text-[#4c5f7a] tabular-nums">
            {isQuizScreen
              ? `Try It Checkpoint (${totalScreens} / ${totalScreens})`
              : `Step ${currentIdx + 1} of ${lesson.steps.length} (+ Try It)`}
          </span>

          <button
            type="button"
            data-testid="step-next-button"
            disabled={currentIdx >= totalScreens - 1}
            onClick={() => handleGoToStep(currentIdx + 1)}
            className="game-glossy-btn inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#226cd1] disabled:opacity-40 disabled:cursor-not-allowed text-[#ffffff] text-base font-bold shadow-xs cursor-pointer"
          >
            <span>{currentIdx === lesson.steps.length - 1 ? 'Try It Yourself' : 'Next'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
