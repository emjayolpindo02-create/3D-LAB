import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Captions,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  ListVideo,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  loadVoicePreferences,
  saveVoicePreferences,
  speakAsDrNomen,
  splitIntoSentences,
  stopDrNomenSpeech,
} from '../lab/drNomenVoice';
import {
  FEATURED_LESSON_VIDEO_SRC,
  FEATURED_VIDEO_CHAPTERS,
  FeaturedVideoChapter,
  getFeaturedChapterForRule,
  isVideoLocked,
  parseExternalVideoUrl,
  VIDEO_IDE_CHART,
  VIDEO_LESSONS,
  VIDEO_PREFIX_CHART,
  VIDEO_URLS,
  VIDEOS_FOLLOW_RULE_LOCKS,
  VideoLessonSpec,
  VideoScene,
  VideoSceneToken,
} from '../lab/videoLessonsData';
import { ChemFormula, ChemProse } from './ChemFormula';
import { DrNomenAvatar, DrNomenSoundWave } from './DrNomenAvatar';

interface VideoLessonsModalProps {
  open: boolean;
  initialRuleId?: number | null;
  lockedRuleMap: Record<number, boolean>;
  onClose: () => void;
  onOpenRuleLesson?: (ruleId: number) => void;
}

type PlaybackSpeed = 0.75 | 1 | 1.25;
type PlayerMode = 'video' | 'slides';

function formatSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

const TOKEN_TONE_CLASSES: Record<VideoSceneToken['tone'], string> = {
  cation: 'bg-[#e6f4ff] border-[#8fd3ff] text-[#1b5ec2]',
  anion: 'bg-[#ffecec] border-[#ffaaaa] text-[#b42318]',
  stock: 'bg-[#e6f4ff] border-[#2f80ed] text-[#1b5ec2]',
  traditional: 'bg-[#ffecec] border-[#ff7b7b] text-[#b42318]',
  neutral: 'bg-[#fff8e2] border-[#ffd45e] text-[#8a5700]',
  result: 'bg-[#d9f7ea] border-[#4cd29d] text-[#0f7a52]',
};

function findFirstAvailableVideo(
  preferredRuleId: number | null | undefined,
  lockedRuleMap: Record<number, boolean>,
): number {
  if (
    preferredRuleId &&
    preferredRuleId >= 1 &&
    preferredRuleId <= 8 &&
    !isVideoLocked(preferredRuleId, lockedRuleMap)
  ) {
    return preferredRuleId;
  }
  const firstUnlocked = VIDEO_LESSONS.find((v) => !isVideoLocked(v.ruleId, lockedRuleMap));
  return firstUnlocked?.ruleId ?? 1;
}

function SceneStageVisual({
  video,
  scene,
  isSpeaking,
}: {
  video: VideoLessonSpec;
  scene: VideoScene;
  isSpeaking: boolean;
}) {
  return (
    <div
      key={scene.id}
      className="video-scene-enter h-full w-full flex flex-col justify-between p-4 sm:p-6 gap-3"
    >
      {/* Top Badge Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-extrabold tracking-wide text-[#ffffff]"
            style={{ backgroundColor: video.accentHex }}
          >
            VIDEO #{video.ruleId} · {scene.label.toUpperCase()}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#b7dcf8] text-xs font-bold text-[#4c5f7a]">
            {video.caseBadge}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#b7dcf8] text-xs font-bold text-[#1b5ec2]">
          <DrNomenSoundWave active={isSpeaking} />
          {isSpeaking ? 'Dr. Nomen Speaking' : 'Dr. Nomen Studio'}
        </span>
      </div>

      {/* Main Split Stage: Dr. Nomen on left + Animated Visual Card on right */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-4">
        <div className="hidden md:flex flex-col items-center gap-2 bg-[#ffffff]/90 border-2 border-[#b7dcf8] rounded-3xl p-3 shadow-xs">
          <DrNomenAvatar
            isSpeaking={isSpeaking}
            size="lg"
            gesture={scene.gesture}
            showNameTag={false}
          />
          <span className="px-3 py-0.5 rounded-xl bg-[#2f80ed] text-[#ffffff] font-display text-sm tracking-wide">
            Dr. Nomen
          </span>
        </div>

        {/* Visual Card */}
        <div className="sm:h-full flex flex-col justify-start sm:justify-center rounded-3xl bg-[#ffffff]/95 border-2 border-[#b7dcf8] p-3.5 sm:p-5 shadow-xs sm:overflow-y-auto">
          <div className="flex items-center gap-3 md:hidden mb-2">
            <DrNomenAvatar
              isSpeaking={isSpeaking}
              size="sm"
              gesture={scene.gesture}
              showNameTag={false}
            />
            <span className="px-2.5 py-0.5 rounded-lg bg-[#2f80ed] text-[#ffffff] font-display text-xs">
              Dr. Nomen
            </span>
          </div>

          <h3 className="font-display text-lg sm:text-2xl text-[#27364d] leading-snug">
            <ChemProse text={scene.headline} />
          </h3>

          {/* Rule Highlight Box */}
          {scene.visualKind === 'rule' && scene.highlightRule && (
            <div className="mt-3 rounded-2xl bg-[#e6f4ff] border-2 border-[#2f80ed] p-4 text-[#1b5ec2] font-bold text-base sm:text-lg leading-relaxed">
              <ChemProse text={scene.highlightRule} />
            </div>
          )}

          {/* Worked Formula Display */}
          {scene.formula && (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl bg-[#f4faff] border border-[#b7dcf8] px-4 py-3">
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#1b5ec2] shrink-0">
                <ChemFormula formula={scene.formula} />
              </div>
              {scene.formulaCaption && (
                <p className="text-sm sm:text-base font-semibold text-[#4c5f7a]">
                  <ChemProse text={scene.formulaCaption} />
                </p>
              )}
            </div>
          )}

          {/* Token Flow Pills */}
          {scene.tokens && scene.tokens.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {scene.tokens.map((tok, i) => (
                <div key={`${tok.label}-${i}`} className="flex items-center gap-2">
                  <div
                    className={`rounded-2xl border-2 px-3 py-2 flex flex-col items-start ${
                      TOKEN_TONE_CLASSES[tok.tone]
                    }`}
                  >
                    <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-85">
                      {tok.label}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold">
                      {tok.isFormula ? (
                        <ChemFormula formula={tok.value} />
                      ) : (
                        <ChemProse text={tok.value} />
                      )}
                    </span>
                  </div>
                  {i < scene.tokens!.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-[#2f80ed] shrink-0" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          )}

          {scene.arrowNote && (
            <p className="mt-2.5 text-sm font-bold text-[#1b5ec2] bg-[#eef8ff] border border-[#c6e5ff] rounded-xl px-3 py-1.5 inline-block self-start">
              <ChemProse text={scene.arrowNote} />
            </p>
          )}

          {/* Video 2: Nonmetal -ide Chart */}
          {scene.visualKind === 'ide-table' && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs sm:text-sm">
              {VIDEO_IDE_CHART.map((row) => (
                <div
                  key={row.nonmetal}
                  className="rounded-xl bg-[#f4faff] border border-[#b7dcf8] px-2.5 py-1.5 flex flex-col"
                >
                  <span className="text-[#4c5f7a] font-semibold">{row.nonmetal}</span>
                  <span className="text-[#0f7a52] font-extrabold">→ {row.ionName}</span>
                </div>
              ))}
            </div>
          )}

          {/* Video 4: Greek Prefixes 1-10 Chart */}
          {scene.visualKind === 'prefix-table' && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs sm:text-sm">
              {VIDEO_PREFIX_CHART.map((row) => (
                <div
                  key={row.atoms}
                  className="rounded-xl bg-[#fff8e2] border border-[#f5d06e] px-2.5 py-1.5 flex items-center justify-between gap-1"
                >
                  <span className="font-extrabold text-[#8a5700]">{row.atoms}</span>
                  <span className="font-mono font-bold text-[#27364d]">{row.prefix}</span>
                </div>
              ))}
            </div>
          )}

          {/* Recap Points */}
          {scene.visualKind === 'recap' && scene.recapPoints && (
            <div className="mt-3 space-y-2">
              {scene.recapPoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl bg-[#f4faff] border border-[#b7dcf8] px-3 py-2 text-sm sm:text-base text-[#27364d]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#129864] shrink-0 mt-0.5" />
                  <span className="font-semibold">
                    <ChemProse text={pt} />
                  </span>
                </div>
              ))}
              <div className="rounded-2xl bg-[#d9f7ea] border-2 border-[#4cd29d] px-4 py-2 text-[#0f7a52] font-display text-base sm:text-lg text-center">
                Now try the assessment!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VideoLessonsModal({
  open,
  initialRuleId,
  lockedRuleMap,
  onClose,
  onOpenRuleLesson,
}: VideoLessonsModalProps) {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const mp4VideoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekSecRef = useRef<number | null>(null);
  const lastMp4TimeRef = useRef<number>(0);

  const [playerMode, setPlayerMode] = useState<PlayerMode>('video');
  const [mp4Playing, setMp4Playing] = useState(false);
  const [mp4TimeSec, setMp4TimeSec] = useState(0);
  const [mp4DurationSec, setMp4DurationSec] = useState(120);
  const [mp4Speed, setMp4Speed] = useState<PlaybackSpeed>(1);
  const [mp4Error, setMp4Error] = useState<string | null>(null);

  const [selectedRuleId, setSelectedRuleId] = useState<number>(() =>
    findFirstAvailableVideo(initialRuleId, lockedRuleMap),
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [muted, setMuted] = useState(() => loadVoicePreferences().muted);
  const [isMobilePlaylistOpen, setIsMobilePlaylistOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [playNonce, setPlayNonce] = useState(0);

  const activeVideo = useMemo(
    () => VIDEO_LESSONS.find((v) => v.ruleId === selectedRuleId) ?? VIDEO_LESSONS[0],
    [selectedRuleId],
  );
  const resolvedFeaturedVideoSrc = useMemo(() => {
    if (typeof window !== 'undefined') {
      const w = window as unknown as { __OFFLINE_VIDEO__?: string };
      if (w.__OFFLINE_VIDEO__) {
        return w.__OFFLINE_VIDEO__;
      }
    }
    return FEATURED_LESSON_VIDEO_SRC;
  }, []);
  const activeScene = activeVideo.scenes[activeSceneIdx] ?? activeVideo.scenes[0];
  const externalEmbed = useMemo(
    () => parseExternalVideoUrl(VIDEO_URLS[activeVideo.id]),
    [activeVideo.id],
  );

  const activeChapter = useMemo(() => {
    let matched = FEATURED_VIDEO_CHAPTERS[0];
    for (const ch of FEATURED_VIDEO_CHAPTERS) {
      if (mp4TimeSec + 0.35 >= ch.timeSec) {
        matched = ch;
      }
    }
    return matched;
  }, [mp4TimeSec]);

  // Sync initial rule & default directly to the uploaded MP4 video when modal opens
  useEffect(() => {
    if (!open) {
      stopDrNomenSpeech();
      if (mp4VideoRef.current && !mp4VideoRef.current.paused) {
        mp4VideoRef.current.pause();
      }
      setMp4Playing(false);
      setIsPlaying(false);
      setIsSpeaking(false);
      setLockMessage(null);
      return;
    }
    const target = findFirstAvailableVideo(initialRuleId, lockedRuleMap);
    const startChapter = getFeaturedChapterForRule(initialRuleId);
    setPlayerMode('video');
    setSelectedRuleId(target);
    setActiveSceneIdx(0);
    setActiveSentenceIdx(0);
    setIsPlaying(false);
    setIsSpeaking(false);
    setMp4Playing(false);
    setMp4Error(null);
    setMp4TimeSec(startChapter.timeSec);
    lastMp4TimeRef.current = startChapter.timeSec;
    pendingSeekSecRef.current = startChapter.timeSec;
    setIsMobilePlaylistOpen(false);
    setLockMessage(null);

    if (mp4VideoRef.current && mp4VideoRef.current.readyState >= 1) {
      mp4VideoRef.current.currentTime = startChapter.timeSec;
      pendingSeekSecRef.current = null;
    }
  }, [open, initialRuleId]);

  // Keep HTML5 <video> playbackRate synced
  useEffect(() => {
    if (mp4VideoRef.current) {
      mp4VideoRef.current.playbackRate = mp4Speed;
    }
  }, [mp4Speed, playerMode, open]);

  // Pause MP4 and remember current timestamp if user switches to Interactive Slides mode
  useEffect(() => {
    if (playerMode === 'slides') {
      pendingSeekSecRef.current = lastMp4TimeRef.current;
      if (mp4VideoRef.current && !mp4VideoRef.current.paused) {
        mp4VideoRef.current.pause();
      }
      setMp4Playing(false);
    } else {
      pendingSeekSecRef.current = lastMp4TimeRef.current;
      stopDrNomenSpeech();
      setIsPlaying(false);
      setIsSpeaking(false);
    }
  }, [playerMode]);

  // Listen to fullscreen state changes cleanly
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts (Escape to close, Space to toggle play/pause)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'VIDEO') {
          e.preventDefault();
          if (playerMode === 'video' && mp4VideoRef.current) {
            if (mp4VideoRef.current.paused) {
              void mp4VideoRef.current.play();
            } else {
              mp4VideoRef.current.pause();
            }
          } else if (!externalEmbed) {
            setIsPlaying((prev) => !prev);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, externalEmbed, playerMode]);

  // Drive Dr. Nomen speech & scene auto-advance ONLY when student tapped Play in slides mode
  useEffect(() => {
    if (!open || playerMode !== 'slides' || externalEmbed || !isPlaying) {
      stopDrNomenSpeech();
      setIsSpeaking(false);
      return;
    }

    let cancelled = false;
    setActiveSentenceIdx(0);

    speakAsDrNomen(activeScene.narration, {
      speed: 'normal',
      rateMultiplier: playbackSpeed,
      muted,
      onStart: () => {
        if (!cancelled) setIsSpeaking(true);
      },
      onSentenceIndex: (idx) => {
        if (!cancelled) setActiveSentenceIdx(idx);
      },
      onEnd: () => {
        if (cancelled) return;
        setIsSpeaking(false);
        if (activeSceneIdx < activeVideo.scenes.length - 1) {
          setActiveSceneIdx((prev) => Math.min(activeVideo.scenes.length - 1, prev + 1));
        } else {
          setIsPlaying(false);
        }
      },
    });

    return () => {
      cancelled = true;
      stopDrNomenSpeech();
    };
  }, [open, playerMode, externalEmbed, isPlaying, activeVideo.id, activeSceneIdx, playbackSpeed, muted, playNonce]);

  if (!open) return null;

  const sentences = splitIntoSentences(activeScene.narration);
  const currentSentence = sentences[Math.min(activeSentenceIdx, Math.max(0, sentences.length - 1))] ?? activeScene.narration;

  const unlockedVideos = VIDEO_LESSONS.filter((v) => !isVideoLocked(v.ruleId, lockedRuleMap));
  const currentUnlockedPos = unlockedVideos.findIndex((v) => v.ruleId === activeVideo.ruleId);

  const seekMp4ToChapter = (chapter: FeaturedVideoChapter, autoplay = true) => {
    setMp4Error(null);
    setMp4TimeSec(chapter.timeSec);
    lastMp4TimeRef.current = chapter.timeSec;
    const vid = mp4VideoRef.current;
    if (!vid) {
      pendingSeekSecRef.current = chapter.timeSec;
      return;
    }
    if (vid.readyState >= 1) {
      vid.currentTime = chapter.timeSec;
      pendingSeekSecRef.current = null;
    } else {
      pendingSeekSecRef.current = chapter.timeSec;
    }
    if (autoplay) {
      void vid.play().catch(() => {
        // Ignore browser autoplay block if user triggered indirectly
      });
    }
  };

  const handleToggleMp4PlayPause = () => {
    const vid = mp4VideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {
        setMp4Error('Tap the video player play button to start playback.');
      });
    } else {
      vid.pause();
    }
  };

  const handleRestartMp4 = () => {
    const vid = mp4VideoRef.current;
    setMp4TimeSec(0);
    lastMp4TimeRef.current = 0;
    if (!vid) return;
    vid.currentTime = 0;
    void vid.play().catch(() => {});
  };

  const selectVideo = (video: VideoLessonSpec) => {
    if (isVideoLocked(video.ruleId, lockedRuleMap)) {
      setLockMessage(
        `Subtopic ${video.ruleId} video is locked until Subtopic ${video.ruleId} unlocks.`,
      );
      return;
    }
    stopDrNomenSpeech();
    setLockMessage(null);
    setSelectedRuleId(video.ruleId);
    setActiveSceneIdx(0);
    setActiveSentenceIdx(0);
    setIsPlaying(false);
    setIsSpeaking(false);
    setIsMobilePlaylistOpen(false);
  };

  const handlePrevVideo = () => {
    if (unlockedVideos.length <= 1) return;
    const prevIdx =
      currentUnlockedPos > 0 ? currentUnlockedPos - 1 : unlockedVideos.length - 1;
    selectVideo(unlockedVideos[prevIdx]);
  };

  const handleNextVideo = () => {
    if (unlockedVideos.length <= 1) return;
    const nextIdx =
      currentUnlockedPos >= 0 && currentUnlockedPos < unlockedVideos.length - 1
        ? currentUnlockedPos + 1
        : 0;
    selectVideo(unlockedVideos[nextIdx]);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopDrNomenSpeech();
      setIsPlaying(false);
      setIsSpeaking(false);
      return;
    }
    if (activeSceneIdx >= activeVideo.scenes.length - 1 && !isSpeaking) {
      setActiveSentenceIdx(0);
    }
    setPlayNonce((n) => n + 1);
    setIsPlaying(true);
  };

  const handleReplay = () => {
    stopDrNomenSpeech();
    setActiveSceneIdx(0);
    setActiveSentenceIdx(0);
    setPlayNonce((n) => n + 1);
    setIsPlaying(true);
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    const prefs = loadVoicePreferences();
    saveVoicePreferences({ ...prefs, muted: nextMuted });
  };

  const handleToggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else if (stageContainerRef.current?.requestFullscreen) {
        void stageContainerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted inside some preview iframes
    }
  };

  const sceneProgressPct = Math.round(
    ((activeSceneIdx + 1) / Math.max(1, activeVideo.scenes.length)) * 100,
  );
  const mp4ProgressPct = Math.min(
    100,
    Math.max(0, Math.round((mp4TimeSec / Math.max(1, mp4DurationSec)) * 100)),
  );
  const mp4TargetRuleId = activeChapter.ruleId ?? null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      data-testid="video-lessons-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/88 p-2 sm:p-4 overflow-y-auto"
    >
      <section
        ref={stageContainerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-lessons-modal-title"
        data-testid="video-lessons-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[95vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_20px_50px_rgba(39,54,77,0.2)] overflow-hidden text-[#27364d]"
      >
        {/* Top Light Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-[#e8f6ff] border-b border-[#b7dcf8]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#2f80ed] text-[#ffffff] flex items-center justify-center shrink-0 shadow-xs">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="video-lessons-modal-title"
                className="font-display text-lg sm:text-xl text-[#1b5ec2] leading-tight truncate"
              >
                Dr. Nomen&apos;s Video Lessons
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#4c5f7a] truncate">
                {playerMode === 'video'
                  ? 'Chemistry Made Clear: Criss-Cross & Chemical Naming (2:00)'
                  : activeVideo.title}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch between Featured MP4 Video & 8 Interactive Slides */}
            <div
              role="tablist"
              aria-label="Video section view"
              className="inline-flex items-center rounded-xl bg-[#ffffff] border border-[#8fd3ff] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={playerMode === 'video'}
                data-testid="video-mode-mp4-tab"
                onClick={() => setPlayerMode('video')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  playerMode === 'video'
                    ? 'bg-[#2f80ed] text-[#ffffff]'
                    : 'text-[#4c5f7a] hover:bg-[#f0f8ff]'
                }`}
              >
                Lesson Video
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={playerMode === 'slides'}
                data-testid="video-mode-slides-tab"
                onClick={() => setPlayerMode('slides')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  playerMode === 'slides'
                    ? 'bg-[#2f80ed] text-[#ffffff]'
                    : 'text-[#4c5f7a] hover:bg-[#f0f8ff]'
                }`}
              >
                8 Subtopic Slides
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsMobilePlaylistOpen((v) => !v)}
              data-testid="video-playlist-drawer-toggle"
              className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ffffff] border border-[#8fd3ff] text-xs font-extrabold text-[#1b5ec2] hover:bg-[#f0f8ff] cursor-pointer"
            >
              <ListVideo className="w-4 h-4" />
              {playerMode === 'video' ? 'Chapters (12)' : 'Videos (8)'}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              data-testid="video-fullscreen-btn"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#ffffff] border border-[#8fd3ff] text-[#1b5ec2] hover:bg-[#f0f8ff] cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Video Lessons"
              data-testid="video-lessons-close-btn"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#ffffff] border border-[#8fd3ff] text-[#27364d] hover:bg-[#fff0f0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Stage + Controls on left, Chapters / 8-Video Playlist on right */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* Main Video Column */}
          <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 gap-3 overflow-y-auto bg-[#f7fbff]">
            {playerMode === 'slides' && lockMessage && (
              <div
                role="status"
                className="rounded-2xl bg-[#fff8e2] border border-[#ffd45e] px-4 py-2 text-sm font-bold text-[#8a5700]"
              >
                {lockMessage}
              </div>
            )}

            {playerMode === 'video' && mp4Error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#fff8e2] border border-[#ffd45e] px-4 py-2 text-sm font-bold text-[#8a5700]"
              >
                {mp4Error}
              </div>
            )}

            {playerMode === 'video' ? (
              <>
                {/* Main Uploaded MP4 Video Stage (16:9 Light Frame) */}
                <div
                  data-testid="video-stage-16x9"
                  className="relative shrink-0 w-full aspect-video rounded-3xl border-2 border-[#8fd3ff] bg-[#e8f4ff] shadow-xs overflow-hidden flex items-center justify-center"
                >
                  <video
                    ref={mp4VideoRef}
                    data-testid="featured-lesson-video"
                    src={resolvedFeaturedVideoSrc}
                    controls
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={(e) => {
                      const vid = e.currentTarget;
                      if (Number.isFinite(vid.duration) && vid.duration > 0) {
                        setMp4DurationSec(vid.duration);
                      }
                      vid.playbackRate = mp4Speed;
                      if (pendingSeekSecRef.current !== null && pendingSeekSecRef.current > 0) {
                        vid.currentTime = pendingSeekSecRef.current;
                        pendingSeekSecRef.current = null;
                      } else {
                        pendingSeekSecRef.current = null;
                      }
                    }}
                    onTimeUpdate={(e) => {
                      const t = e.currentTarget.currentTime;
                      lastMp4TimeRef.current = t;
                      setMp4TimeSec(t);
                    }}
                    onPlay={() => {
                      setMp4Error(null);
                      setMp4Playing(true);
                    }}
                    onPause={() => setMp4Playing(false)}
                    onEnded={() => setMp4Playing(false)}
                    onError={() => {
                      if (window.location.protocol === 'file:' && !(window as unknown as { __OFFLINE_VIDEO__?: string }).__OFFLINE_VIDEO__) {
                        setPlayerMode('slides');
                      } else {
                        setMp4Error(
                          'Could not load the lesson video file. Check your connection or switch to 8 Subtopic Slides.',
                        );
                      }
                    }}
                    className="w-full h-full object-contain bg-[#e8f4ff]"
                  />
                </div>

                {/* Now Playing Chapter Progress Strip */}
                <div className="rounded-2xl bg-[#ffffff] border border-[#c6e5ff] px-4 py-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#4c5f7a]">
                    <span className="text-[#1b5ec2]">
                      Now Playing · {activeChapter.timeLabel} — {activeChapter.title}
                    </span>
                    <span className="tabular-nums">
                      {formatSec(mp4TimeSec)} / {formatSec(mp4DurationSec)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#e6f3ff] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2f80ed] transition-all duration-200"
                      style={{ width: `${mp4ProgressPct}%` }}
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#4c5f7a]">
                    {activeChapter.subtitle}
                  </p>
                </div>

                {/* Quick Light Controls for Main Video */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#ffffff] border border-[#c6e5ff] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleMp4PlayPause}
                      data-testid="video-play-pause-btn"
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#1f6fd8] text-[#ffffff] font-bold text-sm shadow-xs cursor-pointer"
                    >
                      {mp4Playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {mp4Playing ? 'Pause' : 'Play Video'}
                    </button>

                    <button
                      type="button"
                      onClick={handleRestartMp4}
                      data-testid="video-replay-btn"
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f4faff] hover:bg-[#e6f4ff] border border-[#8fd3ff] text-[#1b5ec2] font-bold text-sm cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Restart
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Video playback speed"
                      className="inline-flex items-center rounded-xl bg-[#eef7ff] p-1 border border-[#b7dcf8]"
                    >
                      {([0.75, 1, 1.25] as PlaybackSpeed[]).map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setMp4Speed(spd)}
                          data-testid={`video-speed-${spd}`}
                          className={`min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            mp4Speed === spd
                              ? 'bg-[#2f80ed] text-[#ffffff]'
                              : 'text-[#4c5f7a] hover:bg-[#ffffff]'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    {onOpenRuleLesson &&
                      mp4TargetRuleId !== null &&
                      !isVideoLocked(mp4TargetRuleId, lockedRuleMap) && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenRuleLesson(mp4TargetRuleId);
                          }}
                          data-testid="video-open-rule-btn"
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ffd45e] hover:bg-[#ffca3a] border border-[#e0a800] text-[#27364d] font-extrabold text-xs sm:text-sm cursor-pointer"
                        >
                          Open Rule #{mp4TargetRuleId}
                        </button>
                      )}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 16:9 Light Stage on tablet/desktop; auto-height unclipped stage on narrow mobile */}
                <div
                  data-testid="video-stage-16x9"
                  className="relative shrink-0 w-full sm:aspect-video min-h-[260px] sm:min-h-[340px] rounded-3xl border-2 border-[#8fd3ff] bg-gradient-to-br from-[#eef9ff] via-[#ffffff] to-[#fff8e6] shadow-xs overflow-hidden flex flex-col"
                >
                  {externalEmbed ? (
                    externalEmbed.kind === 'youtube' ? (
                      <iframe
                        src={externalEmbed.embedUrl}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    ) : (
                      <video
                        src={externalEmbed.src}
                        controls
                        className="w-full h-full bg-[#eef9ff]"
                      />
                    )
                  ) : (
                    <>
                      <div className="sm:flex-1 sm:min-h-0">
                        <SceneStageVisual
                          video={activeVideo}
                          scene={activeScene}
                          isSpeaking={isSpeaking}
                        />
                      </div>

                      {/* Captions Bar (Light Theme, Default ON) */}
                      {captionsOn && (
                        <div
                          data-testid="video-captions-bar"
                          className="shrink-0 mx-3 mb-3 sm:mx-5 sm:mb-4 rounded-2xl bg-[#ffffff]/95 border-2 border-[#8fd3ff] px-4 py-2.5 shadow-xs"
                        >
                          <p className="text-sm sm:text-base font-bold text-[#1b5ec2] leading-snug text-center">
                            <ChemProse text={currentSentence} />
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Scene Progress Bar + Clickable Dots (Built-in stage mode) */}
                {!externalEmbed && (
                  <div className="rounded-2xl bg-[#ffffff] border border-[#c6e5ff] px-4 py-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4c5f7a]">
                      <span>
                        Scene {activeSceneIdx + 1} of {activeVideo.scenes.length} · {activeScene.label}
                      </span>
                      <span>{sceneProgressPct}%</span>
                    </div>

                    {/* Continuous Track */}
                    <div className="h-2.5 w-full rounded-full bg-[#e6f3ff] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2f80ed] transition-all duration-300"
                        style={{ width: `${sceneProgressPct}%` }}
                      />
                    </div>

                    {/* Clickable Scene Dots */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {activeVideo.scenes.map((sc, idx) => {
                        const active = idx === activeSceneIdx;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => {
                              stopDrNomenSpeech();
                              setActiveSceneIdx(idx);
                              setActiveSentenceIdx(0);
                            }}
                            data-testid={`video-scene-dot-${idx}`}
                            aria-label={`Jump to scene ${idx + 1}: ${sc.label}`}
                            className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2f80ed] border-[#2f80ed] text-[#ffffff]'
                                : 'bg-[#f4faff] border-[#c6e5ff] text-[#27364d] hover:bg-[#e6f4ff]'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                active ? 'bg-[#ffd45e]' : 'bg-[#8fd3ff]'
                              }`}
                            />
                            <span>{sc.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Playback & Accessibility Control Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#ffffff] border border-[#c6e5ff] p-3">
                  {/* Primary Play/Pause, Replay, Prev/Next Video */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!externalEmbed && (
                      <>
                        <button
                          type="button"
                          onClick={handlePlayPause}
                          data-testid="video-play-pause-btn"
                          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#1f6fd8] text-[#ffffff] font-bold text-sm shadow-xs cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          {isPlaying ? 'Pause' : 'Play'}
                        </button>

                        <button
                          type="button"
                          onClick={handleReplay}
                          data-testid="video-replay-btn"
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f4faff] hover:bg-[#e6f4ff] border border-[#8fd3ff] text-[#1b5ec2] font-bold text-sm cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Replay
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={handlePrevVideo}
                      data-testid="video-prev-btn"
                      aria-label="Previous video"
                      className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#f4faff] hover:bg-[#e6f4ff] border border-[#c6e5ff] text-[#27364d] font-bold text-sm cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Prev
                    </button>

                    <button
                      type="button"
                      onClick={handleNextVideo}
                      data-testid="video-next-btn"
                      aria-label="Next video"
                      className="min-h-[44px] inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#f4faff] hover:bg-[#e6f4ff] border border-[#c6e5ff] text-[#27364d] font-bold text-sm cursor-pointer"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Speed, Captions, Mute, Optional Rule Link */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!externalEmbed && (
                      <>
                        <div
                          role="group"
                          aria-label="Playback speed"
                          className="inline-flex items-center rounded-xl bg-[#eef7ff] p-1 border border-[#b7dcf8]"
                        >
                          {([0.75, 1, 1.25] as PlaybackSpeed[]).map((spd) => (
                            <button
                              key={spd}
                              type="button"
                              onClick={() => setPlaybackSpeed(spd)}
                              data-testid={`video-speed-${spd}`}
                              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                                playbackSpeed === spd
                                  ? 'bg-[#2f80ed] text-[#ffffff]'
                                  : 'text-[#4c5f7a] hover:bg-[#ffffff]'
                              }`}
                            >
                              {spd}x
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => setCaptionsOn((v) => !v)}
                          data-testid="video-captions-toggle"
                          className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                            captionsOn
                              ? 'bg-[#e6f4ff] border-[#2f80ed] text-[#1b5ec2]'
                              : 'bg-[#f8fbff] border-[#c6e5ff] text-[#607491]'
                          }`}
                        >
                          <Captions className="w-4 h-4" />
                          {captionsOn ? 'Captions ON' : 'Captions OFF'}
                        </button>

                        <button
                          type="button"
                          onClick={handleToggleMute}
                          data-testid="video-mute-toggle"
                          aria-label={muted ? 'Unmute Dr. Nomen' : 'Mute Dr. Nomen'}
                          className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                            muted
                              ? 'bg-[#fff2f2] border-[#ffaaaa] text-[#b42318]'
                              : 'bg-[#d9f7ea] border-[#4cd29d] text-[#0f7a52]'
                          }`}
                        >
                          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          {muted ? 'Muted' : 'Sound'}
                        </button>
                      </>
                    )}

                    {onOpenRuleLesson && !isVideoLocked(activeVideo.ruleId, lockedRuleMap) && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenRuleLesson(activeVideo.ruleId);
                        }}
                        data-testid="video-open-rule-btn"
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ffd45e] hover:bg-[#ffca3a] border border-[#e0a800] text-[#27364d] font-extrabold text-xs sm:text-sm cursor-pointer"
                      >
                        Open Rule #{activeVideo.ruleId}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Sidebar: Chapters (Video mode) or 8-Video Playlist (Slides mode) */}
          <aside
            data-testid="video-playlist"
            className={`${
              isMobilePlaylistOpen ? 'block' : 'hidden'
            } lg:block w-full lg:w-[344px] shrink-0 border-t lg:border-t-0 lg:border-l border-[#c6e5ff] bg-[#ffffff] p-3 sm:p-4 overflow-y-auto max-h-72 lg:max-h-none`}
          >
            {playerMode === 'video' ? (
              <>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="font-display text-base text-[#1b5ec2]">Video Chapters</p>
                  <span className="text-xs font-bold text-[#4c5f7a]">2:00 Full Lesson</span>
                </div>

                <div className="space-y-2">
                  {FEATURED_VIDEO_CHAPTERS.map((chapter) => {
                    const selected = chapter.id === activeChapter.id;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => seekMp4ToChapter(chapter, true)}
                        data-testid={`video-chapter-${chapter.id}`}
                        className={`w-full text-left rounded-2xl border-2 p-2.5 flex items-center gap-2.5 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#e6f4ff] border-[#2f80ed]'
                            : 'bg-[#ffffff] border-[#d7ecff] hover:bg-[#f4faff]'
                        }`}
                      >
                        <div className="w-[62px] min-h-[44px] px-1.5 py-1 rounded-xl bg-[#eef7ff] border border-[#8fd3ff] flex flex-col items-center justify-center shrink-0">
                          <span className="font-mono text-xs font-extrabold text-[#1b5ec2]">
                            {chapter.timeLabel}
                          </span>
                          {chapter.formula && (
                            <span className="font-mono text-[10px] font-bold text-[#27364d] leading-tight whitespace-nowrap">
                              <ChemFormula formula={chapter.formula} />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-[13px] font-extrabold text-[#27364d] leading-snug line-clamp-2">
                            {chapter.title}
                          </p>
                          <p className="text-[11px] font-medium text-[#4c5f7a] line-clamp-1 mt-0.5">
                            {chapter.subtitle}
                          </p>
                        </div>

                        <Play className="w-4 h-4 text-[#2f80ed] shrink-0" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="font-display text-base text-[#1b5ec2]">All 8 Video Lessons</p>
                  <span className="text-xs font-bold text-[#4c5f7a]">
                    {VIDEOS_FOLLOW_RULE_LOCKS ? 'Follows Rule Locks' : 'All Open'}
                  </span>
                </div>

                <div className="space-y-2">
                  {VIDEO_LESSONS.map((video) => {
                    const locked = isVideoLocked(video.ruleId, lockedRuleMap);
                    const selected = video.ruleId === activeVideo.ruleId;
                    return (
                      <button
                        key={video.id}
                        type="button"
                        onClick={() => selectVideo(video)}
                        data-testid={`video-playlist-item-${video.ruleId}`}
                        className={`w-full text-left rounded-2xl border-2 p-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#e6f4ff] border-[#2f80ed]'
                            : locked
                              ? 'bg-[#f4f7fb] border-[#dce7f4] opacity-75'
                              : 'bg-[#ffffff] border-[#d7ecff] hover:bg-[#f4faff]'
                        }`}
                      >
                        <div
                          className="w-[78px] min-h-[48px] px-1 py-1 rounded-xl flex flex-col items-center justify-center shrink-0 border"
                          style={{
                            backgroundColor: locked ? '#eef3f9' : video.accentBgHex,
                            borderColor: locked ? '#cbd8ea' : video.accentHex,
                          }}
                        >
                          <span
                            className="text-[10px] font-extrabold leading-none"
                            style={{ color: locked ? '#607491' : video.accentHex }}
                          >
                            #{video.ruleId}
                          </span>
                          <span className="font-mono text-[10.5px] font-bold text-[#27364d] mt-0.5 leading-tight text-center whitespace-nowrap">
                            <ChemFormula formula={video.thumbnailFormula} />
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-extrabold text-[#27364d] truncate">
                            {video.shortTitle}
                          </p>
                          <p className="text-xs font-medium text-[#4c5f7a] line-clamp-1">
                            {video.subtitle}
                          </p>
                        </div>

                        {locked ? (
                          <Lock className="w-4 h-4 text-[#607491] shrink-0" aria-label="Locked" />
                        ) : (
                          <Play className="w-4 h-4 text-[#2f80ed] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
