import { useMemo, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  Film,
  FlaskConical,
  Home,
  LayoutGrid,
  Lock,
  LockOpen,
  LogIn,
  LogOut,
  MessageCircle,
  Play,
  Sprout,
  X,
} from 'lucide-react';
import { NOMENCLATURE_RULES, type NomenclatureRule } from '../lab/rulesData';
import { RuleStatusItem } from '../lab/appsScriptClient';
import {
  computeStudentLevel,
  getCurrentUnlockedRule,
  getPassedRuleCount,
  getProfessorMessages,
  getUnlockedRuleCount,
} from '../lab/lobbyState';
import {
  loadVoicePreferences,
  speakAsDrNomen,
  stopDrNomenSpeech,
} from '../lab/drNomenVoice';
import { ChemFormula } from './ChemFormula';
import { DrNomenSoundWave } from './DrNomenAvatar';
import {
  LobbyFloatingAmbient,
  LobbyLaboratoryScene,
  LobbyProfessorCharacter,
  NomenclatureBannerPicture,
  RealLifeBannerPicture,
} from './LobbySceneArtwork';

const PROFESSOR_IMAGE_URL = "";
const LAB_BACKGROUND_URL = "";

function getRulePreviewExample(rule: NomenclatureRule): {
  formula: string;
  name: string;
  altName?: string;
} {
  if (rule.crissCrossExamples && rule.crissCrossExamples.length > 0) {
    const sample = rule.crissCrossExamples[1] ?? rule.crissCrossExamples[0];
    return { formula: sample.finalFormula, name: sample.name };
  }
  const ex = rule.examples[rule.examples.length > 1 ? 1 : 0] ?? rule.examples[0];
  if (ex) {
    return { formula: ex.formula, name: ex.name, altName: ex.altName };
  }
  return { formula: 'NaCl', name: 'sodium chloride' };
}

interface HomeScreenProps {
  open: boolean;
  section: string | null;
  studentName: string | null;
  ruleStatusMap: Record<number, RuleStatusItem>;
  isDownloadingOffline: boolean;
  offlineStatus: string | null;
  onEnterLab: () => void;
  onEnterSubtopicInLab: (ruleId: number) => void;
  onOpenSignIn: () => void;
  onOpenSetupGuide: () => void;
  onOpenVariableMetalGuide?: () => void;
  onOpenRealLifeCases?: (tab?: 'cases' | 'water') => void;
  onOpenVideoLessons?: (ruleId?: number | null) => void;
  onDownloadOffline: () => void;
  onSignOut: () => void;
}

export function HomeScreen({
  open,
  section,
  studentName,
  ruleStatusMap,
  isDownloadingOffline,
  offlineStatus,
  onEnterLab,
  onEnterSubtopicInLab,
  onOpenSignIn,
  onOpenSetupGuide,
  onOpenVariableMetalGuide,
  onOpenRealLifeCases,
  onOpenVideoLessons,
  onDownloadOffline,
  onSignOut,
}: HomeScreenProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [speechOpen, setSpeechOpen] = useState(false);
  const [speechIndex, setSpeechIndex] = useState(0);
  const [isProfessorSpeaking, setIsProfessorSpeaking] = useState(false);

  const [isNomenclatureModalOpen, setIsNomenclatureModalOpen] = useState(false);
  const [nomenclatureTab, setNomenclatureTab] = useState<'nomenclature' | 'iupac'>('nomenclature');
  const [isRealLifeModalOpen, setIsRealLifeModalOpen] = useState(false);
  const [isSubtopicsModalOpen, setIsSubtopicsModalOpen] = useState(false);

  const [readNomenclatureBanner, setReadNomenclatureBanner] = useState(false);
  const [readRealLifeBanner, setReadRealLifeBanner] = useState(false);

  const isSignedIn = Boolean(studentName && section);
  const passedCount = useMemo(() => getPassedRuleCount(ruleStatusMap), [ruleStatusMap]);
  const unlockedCount = useMemo(
    () => getUnlockedRuleCount(ruleStatusMap, isSignedIn),
    [ruleStatusMap, isSignedIn],
  );
  const studentLevel = computeStudentLevel(passedCount);
  const currentUnlockedRule = useMemo(
    () => getCurrentUnlockedRule(ruleStatusMap, isSignedIn),
    [ruleStatusMap, isSignedIn],
  );
  const professorMessages = useMemo(
    () => getProfessorMessages(studentName, passedCount, currentUnlockedRule),
    [studentName, passedCount, currentUnlockedRule],
  );

  if (!open) return null;

  const progressPct = Math.round((passedCount / 8) * 100);
  const studentInitial = studentName?.trim()
    ? studentName.trim().charAt(0).toUpperCase()
    : null;
  const activeSpeech = professorMessages[speechIndex % professorMessages.length];

  const handleProfessorTap = () => {
    setIsProfileOpen(false);
    const nextIdx = !speechOpen ? 0 : (speechIndex + 1) % professorMessages.length;
    setSpeechIndex(nextIdx);
    setSpeechOpen(true);

    const prefs = loadVoicePreferences();
    speakAsDrNomen(professorMessages[nextIdx], {
      speed: prefs.speed,
      muted: prefs.muted,
      onStart: () => setIsProfessorSpeaking(true),
      onEnd: () => setIsProfessorSpeaking(false),
    });
  };

  const resetToLobby = () => {
    stopDrNomenSpeech();
    setIsProfessorSpeaking(false);
    setIsProfileOpen(false);
    setSpeechOpen(false);
    setIsNomenclatureModalOpen(false);
    setIsRealLifeModalOpen(false);
    setIsSubtopicsModalOpen(false);
  };

  return (
    <div
      data-testid="home-screen"
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-hidden bg-[#e9f7ff] text-[#27364d] select-none"
    >
      {/* 1. HERO LOBBY STAGE: TOP-LEFT PROFILE + PROFESSOR (LEFT) + PICTURE BANNERS (BOTTOM-RIGHT) */}
      <section
        aria-label="Chemistry Lab Lobby Stage"
        className="relative flex-1 flex flex-col justify-between overflow-hidden"
      >
        {/* Light Laboratory Scene Backdrop (Inline SVG or Optional URL) */}
        <LobbyLaboratoryScene backgroundUrl={LAB_BACKGROUND_URL} />
        <LobbyFloatingAmbient />

        {/* TOP BAR: PROFILE AT TOP LEFT */}
        <header className="relative z-30 w-full px-3 sm:px-6 pt-3 sm:pt-5 pointer-events-none">
          <div className="relative inline-block pointer-events-auto">
            <button
              type="button"
              data-testid="lobby-profile-button"
              aria-expanded={isProfileOpen}
              onClick={() => {
                setSpeechOpen(false);
                setIsProfileOpen((prev) => !prev);
              }}
              className="game-glossy-btn flex items-center gap-2.5 sm:gap-3.5 min-h-[48px] px-3 sm:px-4 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#266fd4] text-[#ffffff] border-2 border-[#ffffff] shadow-[0_8px_20px_rgba(47,128,237,0.34)] cursor-pointer"
            >
              {/* Round Avatar Badge */}
              <span className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#ffffff] text-[#2f80ed] border-2 border-[#ffd45e] font-display text-lg sm:text-xl shadow-xs shrink-0">
                {studentInitial ?? <FlaskConical className="w-5 h-5" />}
              </span>

              <div className="text-left min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    data-testid="lobby-profile-name"
                    className="font-display text-base sm:text-lg leading-tight truncate max-w-[140px] sm:max-w-[200px]"
                  >
                    {studentName || 'Guest Chemist'}
                  </span>
                  <span
                    data-testid="lobby-level-chip"
                    className="px-2 py-0.5 rounded-lg bg-[#ffd45e] text-[#27364d] font-display text-xs tracking-wide whitespace-nowrap shrink-0"
                  >
                    Lv. {studentLevel}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-0.5 text-xs sm:text-sm font-semibold text-[#ffffff]/95">
                  <span data-testid="lobby-profile-section" className="truncate">
                    {section ? `Section ${section}` : 'Not signed in'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums whitespace-nowrap">
                    {passedCount} of 8 passed
                  </span>
                </div>

                <div className="mt-1.5 w-36 sm:w-44 h-2 rounded-full bg-[#ffffff]/30 overflow-hidden border border-[#ffffff]/40">
                  <div
                    className="h-full rounded-full bg-[#ffd45e] transition-all duration-300"
                    style={{ width: `${Math.max(passedCount > 0 ? 12 : 6, progressPct)}%` }}
                  />
                </div>
              </div>
            </button>

            {/* Compact Profile Popover Panel */}
            {isProfileOpen && (
              <div
                role="dialog"
                aria-label="Student profile panel"
                data-testid="lobby-profile-panel"
                className="absolute left-0 top-[calc(100%+10px)] w-[min(320px,calc(100vw-24px))] rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_16px_38px_rgba(39,54,77,0.18)] p-4 text-[#27364d] space-y-3 z-40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg text-[#27364d]">
                      {studentName || 'Guest Chemist'}
                    </p>
                    <p className="text-sm font-semibold text-[#2f80ed]">
                      {section ? `Section ${section}` : 'Sign in to save your scores'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close profile panel"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#fff6df] hover:bg-[#ffe8b5] text-[#27364d] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="rounded-xl bg-[#d9f7ea] border border-[#b4ebd3] p-3 space-y-1.5 text-sm">
                  <div className="flex items-center justify-between font-bold text-[#27364d]">
                    <span>Progress Level</span>
                    <span className="tabular-nums text-[#2f80ed]">Lv. {studentLevel}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#3a4d68]">
                    <span>Assessments Passed</span>
                    <span className="font-bold tabular-nums">{passedCount} of 8 passed</span>
                  </div>
                  <div className="flex items-center justify-between text-[#3a4d68]">
                    <span>Unlocked Rules</span>
                    <span className="font-bold tabular-nums">{unlockedCount} of 8 open</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {isSignedIn ? (
                    <button
                      type="button"
                      data-testid="home-signout-button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onSignOut();
                      }}
                      className="game-glossy-btn w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#ff6b6b] hover:bg-[#f05656] text-[#ffffff] font-display text-sm uppercase tracking-wide shadow-xs cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid="open-signin-button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onOpenSignIn();
                      }}
                      className="game-glossy-btn w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#2f80ed] hover:bg-[#266fd4] text-[#ffffff] font-display text-sm uppercase tracking-wide shadow-xs cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Student Sign In</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#e6dcff]">
                    <button
                      type="button"
                      disabled={isDownloadingOffline}
                      onClick={onDownloadOffline}
                      className="game-glossy-btn min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#fff6df] hover:bg-[#ffeec2] text-[#27364d] text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-4 h-4 text-[#2f80ed]" />
                      <span>{isDownloadingOffline ? 'Saving…' : 'Offline HTML'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="lobby-guide-button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onOpenSetupGuide();
                      }}
                      className="game-glossy-btn min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#e6dcff] hover:bg-[#d8c9fc] text-[#27364d] text-xs font-bold cursor-pointer"
                    >
                      <BookOpenCheck className="w-4 h-4 text-[#2f80ed]" />
                      <span>Sheet Guide</span>
                    </button>
                  </div>

                  {offlineStatus && (
                    <p role="status" className="text-xs font-semibold text-[#237a57] text-center">
                      {offlineStatus}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* MIDDLE & BOTTOM-RIGHT STAGE: PROFESSOR ON LEFT + PICTURE BANNERS BELOW-RIGHT OF PROFESSOR */}
        <div className="relative flex-1 w-full pointer-events-none flex items-end justify-between gap-1.5 sm:gap-4 px-2 sm:px-[5%] lg:px-[7%] pb-5 sm:pb-7">
          {/* PROFESSOR STAGE (Left) */}
          <div className="relative z-20 flex flex-col items-start pointer-events-auto flex-1 min-w-0 max-w-[50%] sm:flex-none sm:max-w-none">
            {/* Speech Bubble */}
            {speechOpen && (
              <div
                role="status"
                data-testid="professor-speech-bubble"
                className="relative mb-2 sm:mb-3 ml-1 sm:ml-10 w-[min(280px,78vw)] sm:w-[340px] rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_10px_28px_rgba(39,54,77,0.16)] p-3.5 text-[#27364d] z-30"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-medium leading-snug">{activeSpeech}</p>
                  <button
                    type="button"
                    aria-label="Close speech bubble"
                    onClick={() => {
                      stopDrNomenSpeech();
                      setIsProfessorSpeaking(false);
                      setSpeechOpen(false);
                    }}
                    className="w-11 h-11 -mt-1 -mr-1 rounded-xl bg-[#fff6df] hover:bg-[#ffe8b5] flex items-center justify-center text-[#27364d] shrink-0 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs font-bold text-[#2f80ed]">
                  Tap Dr. Nomen again for another tip
                </p>
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2.5 left-10 w-4 h-4 rotate-45 bg-[#ffffff] border-r-2 border-b-2 border-[#8fd3ff]"
                />
              </div>
            )}

            <div className="relative flex items-end max-w-full">
              {/* Dr. Nomen Name Tag Badge */}
              <div
                data-testid="dr-nomen-home-nametag"
                className="absolute left-1 sm:left-4 top-0 sm:top-2 z-30 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ffffff]/95 border-2 border-[#2f80ed] shadow-sm pointer-events-none"
              >
                <span className="font-display text-xs sm:text-sm text-[#2f80ed] tracking-wide whitespace-nowrap">
                  Dr. Nomen
                </span>
                <DrNomenSoundWave active={isProfessorSpeaking} />
              </div>

              <button
                type="button"
                data-testid="lobby-professor-button"
                aria-label="Talk to Dr. Nomen"
                onClick={handleProfessorTap}
                className="relative h-[34vh] min-h-[225px] max-w-full sm:h-[54vh] lg:h-[58vh] flex items-end cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2f80ed] rounded-2xl transition-transform hover:scale-[1.015] active:scale-[0.98]"
              >
                <LobbyProfessorCharacter
                  professorUrl={PROFESSOR_IMAGE_URL}
                  isSpeaking={isProfessorSpeaking}
                />
              </button>

              {/* Small "NEW" Tag near Professor */}
              <button
                type="button"
                data-testid="professor-new-tag"
                onClick={() => {
                  stopDrNomenSpeech();
                  setIsProfessorSpeaking(false);
                  onEnterSubtopicInLab(currentUnlockedRule.id);
                }}
                className="game-glossy-btn absolute left-0 sm:left-4 bottom-1 sm:bottom-4 z-30 flex items-center gap-1 sm:gap-1.5 min-h-[44px] px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#ffffff]/95 hover:bg-[#fff6df] border-2 border-[#ffd45e] shadow-[0_6px_16px_rgba(39,54,77,0.16)] cursor-pointer max-w-[150px] sm:max-w-[290px]"
              >
                <span className="px-1.5 py-0.5 rounded-md bg-[#ffd45e] text-[#27364d] font-display text-xs uppercase tracking-wider shrink-0">
                  NEW
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-[#27364d] truncate">
                  Rule {currentUnlockedRule.id}:{' '}
                  {currentUnlockedRule.title.replace(/\s*\([^)]*\)/g, '')}
                </span>
              </button>

              {!speechOpen && (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center gap-1 absolute left-[68%] top-[14%] px-2.5 py-1 rounded-xl bg-[#ffffff]/92 border border-[#8fd3ff] text-xs font-bold text-[#2f80ed] shadow-xs whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Tap Dr. Nomen!</span>
                </span>
              )}
            </div>
          </div>

          {/* FEATURED PICTURE BANNERS: POSITIONED BELOW-RIGHT OF PROFESSOR — TAP TO OPEN DIRECTLY */}
          <aside
            aria-label="Featured Chemistry Guides"
            className="relative z-20 flex flex-col gap-2.5 sm:gap-3 w-[162px] sm:w-[272px] lg:w-[318px] self-end shrink-0 pointer-events-auto mr-1 sm:mr-0"
          >
            {onOpenVideoLessons && (
              <button
                type="button"
                data-testid="home-watch-dr-nomen-button"
                onClick={() => onOpenVideoLessons(null)}
                className="game-glossy-btn relative min-h-[46px] px-3 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#1f6fd8] text-[#ffffff] border-2 border-[#ffffff] ring-2 ring-[#8fd3ff] shadow-[0_8px_20px_rgba(47,128,237,0.22)] flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Film className="w-4 h-4 sm:w-5 sm:h-5 text-[#ffd45e] shrink-0" />
                  <span className="font-display text-xs sm:text-sm uppercase tracking-wide truncate">
                    Watch Dr. Nomen
                  </span>
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#ffd45e] text-[#27364d] font-display text-[10px] sm:text-xs shrink-0">
                  2:00 Video
                </span>
              </button>
            )}

            {/* Banner 1: WHAT IS CHEMICAL NOMENCLATURE? */}
            <button
              type="button"
              data-testid="banner-nomenclature"
              onClick={() => {
                setReadNomenclatureBanner(true);
                setNomenclatureTab('nomenclature');
                setIsNomenclatureModalOpen(true);
              }}
              className="game-glossy-btn group relative min-h-[44px] text-left rounded-2xl bg-[#ffffff] border-2 border-[#ffffff] ring-2 ring-[#8fd3ff] shadow-[0_10px_24px_rgba(47,128,237,0.18)] overflow-visible hover:scale-[1.02] cursor-pointer"
            >
              {!readNomenclatureBanner && (
                <span
                  data-testid="banner-nomenclature-badge"
                  aria-label="Unread guide"
                  className="absolute -top-2 -right-2 z-30 flex items-center justify-center w-6 h-6 rounded-full bg-[#ff6b6b] text-[#ffffff] border-2 border-[#ffffff] font-display text-xs shadow"
                >
                  !
                </span>
              )}

              <div className="relative h-[86px] sm:h-[118px] lg:h-[126px] w-full overflow-hidden rounded-[14px]">
                <NomenclatureBannerPicture />
                <div className="absolute left-1.5 sm:left-2.5 bottom-1.5 sm:bottom-2 -rotate-2 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#2f80ed] border border-[#ffffff] shadow-sm max-w-[93%]">
                  <span className="block font-display text-[10px] sm:text-xs uppercase tracking-wide text-[#ffffff] leading-tight">
                    WHAT IS CHEMICAL NOMENCLATURE?
                  </span>
                </div>
              </div>
            </button>

            {/* Banner 2: REAL-LIFE USES */}
            <button
              type="button"
              data-testid="banner-reallife"
              onClick={() => {
                setReadRealLifeBanner(true);
                if (onOpenRealLifeCases) {
                  onOpenRealLifeCases('cases');
                } else {
                  setIsRealLifeModalOpen(true);
                }
              }}
              className="game-glossy-btn group relative min-h-[44px] text-left rounded-2xl bg-[#ffffff] border-2 border-[#ffffff] ring-2 ring-[#ffd45e] shadow-[0_10px_24px_rgba(39,54,77,0.14)] overflow-visible hover:scale-[1.02] cursor-pointer"
            >
              {!readRealLifeBanner && (
                <span
                  data-testid="banner-reallife-badge"
                  aria-label="Unread guide"
                  className="absolute -top-2 -right-2 z-30 flex items-center justify-center w-6 h-6 rounded-full bg-[#ff6b6b] text-[#ffffff] border-2 border-[#ffffff] font-display text-xs shadow"
                >
                  !
                </span>
              )}

              <div className="relative h-[86px] sm:h-[118px] lg:h-[126px] w-full overflow-hidden rounded-[14px]">
                <RealLifeBannerPicture />
                <div className="absolute left-1.5 sm:left-2.5 bottom-1.5 sm:bottom-2 -rotate-2 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#ffd45e] border border-[#ffffff] shadow-sm">
                  <span className="block font-display text-[10px] sm:text-xs uppercase tracking-wide text-[#27364d] leading-tight">
                    REAL-LIFE USES
                  </span>
                </div>
              </div>
            </button>
          </aside>
        </div>
      </section>

      {/* 2. GAME BOTTOM NAVIGATION BAR: LEFT HOME · CENTER RAISED SHIELD "ENTER THE LAB" · RIGHT SUBTOPICS */}
      <footer className="relative z-30 w-full shrink-0 bg-[#ffffff] border-t-2 border-[#8fd3ff] shadow-[0_-8px_24px_rgba(47,128,237,0.16)] px-2 sm:px-6 pt-2 pb-2.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-1.5 sm:gap-5 relative">
          {/* LEFT: HOME */}
          <button
            type="button"
            data-testid="lobby-home-button"
            onClick={resetToLobby}
            className="game-glossy-btn flex items-center justify-center gap-1 sm:gap-2 min-h-[44px] sm:min-h-[50px] px-2.5 sm:px-5 py-2 rounded-2xl bg-[#d9f7ea] hover:bg-[#c3f0dc] text-[#27364d] border-2 border-[#ffffff] ring-1 ring-[#9be3be] shadow-sm font-display text-xs sm:text-base uppercase tracking-wide cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4 sm:w-5 sm:h-5 text-[#2f80ed] shrink-0" />
            <span>HOME</span>
          </button>

          {/* CENTER: RAISED SHIELD-SHAPED "ENTER THE LAB" BUTTON */}
          <button
            type="button"
            data-testid="enter-3d-lab-button"
            onClick={onEnterLab}
            className="shield-enter-btn relative -mt-5 sm:-mt-8 z-10 flex items-center justify-center w-[152px] sm:w-[230px] h-[60px] sm:h-[78px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2f80ed] shrink-0"
            aria-label="Enter the 3D Lab"
          >
            {/* Inline SVG Shield Backing in Bright Blue & Sunny Yellow */}
            <svg
              viewBox="0 0 230 84"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <defs>
                <linearGradient id="shieldBlueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#4aa3ff" />
                  <stop offset="55%" stopColor="#2f80ed" />
                  <stop offset="100%" stopColor="#1b5ec2" />
                </linearGradient>
                <linearGradient id="shieldGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffe58f" />
                  <stop offset="50%" stopColor="#ffd45e" />
                  <stop offset="100%" stopColor="#f5b82e" />
                </linearGradient>
              </defs>
              {/* Shield Outer Gold Crest */}
              <path
                d="M16 10 Q115 2 214 10 L206 49 Q200 66 115 80 Q30 66 24 49 Z"
                fill="url(#shieldGoldRim)"
                stroke="#ffffff"
                strokeWidth="3"
              />
              {/* Shield Inner Bright Blue Body */}
              <path
                d="M23 15 Q115 8 207 15 L200 47 Q195 62 115 74 Q35 62 30 47 Z"
                fill="url(#shieldBlueGrad)"
              />
              {/* Glossy Top Highlight */}
              <path
                d="M32 18 Q115 12 198 18 L194 31 Q115 26 36 31 Z"
                fill="#ffffff"
                fillOpacity="0.24"
              />
            </svg>

            <span className="relative z-10 inline-flex items-center justify-center gap-1 sm:gap-2 px-2 pb-1 text-[#ffffff] font-display text-xs sm:text-lg uppercase tracking-wide sm:tracking-wider whitespace-nowrap">
              <FlaskConical className="w-4 h-4 sm:w-6 sm:h-6 text-[#ffd45e] shrink-0" />
              <span>ENTER THE LAB</span>
            </span>
          </button>

          {/* RIGHT: SUBTOPICS (opens the 8 Subtopics modal) */}
          <button
            type="button"
            data-testid="lobby-subtopics-button"
            onClick={() => {
              setIsProfileOpen(false);
              setSpeechOpen(false);
              setIsSubtopicsModalOpen(true);
            }}
            className="game-glossy-btn flex items-center justify-center gap-1 sm:gap-2 min-h-[44px] sm:min-h-[50px] px-2 sm:px-5 py-2 rounded-2xl bg-[#e6dcff] hover:bg-[#d8c9fc] text-[#27364d] border-2 border-[#ffffff] ring-1 ring-[#cfc0fa] shadow-sm font-display text-xs sm:text-base uppercase tracking-wide cursor-pointer whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5 text-[#2f80ed] shrink-0" />
            <span>SUBTOPICS</span>
          </button>
        </div>
      </footer>

      {/* POP-UP 1: WHAT IS CHEMICAL NOMENCLATURE? (2 TABS) */}
      {isNomenclatureModalOpen && (
        <div
          role="presentation"
          onClick={() => setIsNomenclatureModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/88 p-4"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="nomenclature-modal-title"
            data-testid="nomenclature-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_20px_50px_rgba(39,54,77,0.2)] overflow-hidden text-[#27364d]"
          >
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#2f80ed] text-[#ffffff]">
              <div className="flex items-center gap-2.5">
                <FlaskConical className="w-5 h-5 text-[#ffd45e] shrink-0" />
                <h2
                  id="nomenclature-modal-title"
                  className="font-display text-lg sm:text-xl uppercase tracking-wide"
                >
                  What is Chemical Nomenclature?
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close nomenclature pop-up"
                onClick={() => setIsNomenclatureModalOpen(false)}
                className="w-11 h-11 rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 flex items-center justify-center text-[#ffffff] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Chemical Nomenclature Tabs"
              className="shrink-0 grid grid-cols-2 gap-2 p-3 bg-[#fff6df] border-b border-[#f5e4b8]"
            >
              <button
                type="button"
                role="tab"
                data-testid="tab-chemical-nomenclature"
                aria-selected={nomenclatureTab === 'nomenclature'}
                onClick={() => setNomenclatureTab('nomenclature')}
                className={`game-glossy-btn min-h-[44px] px-3 py-2 rounded-xl font-display text-sm sm:text-base transition-colors cursor-pointer ${
                  nomenclatureTab === 'nomenclature'
                    ? 'bg-[#2f80ed] text-[#ffffff] shadow-xs'
                    : 'bg-[#ffffff] text-[#27364d] hover:bg-[#e8f6ff]'
                }`}
              >
                Chemical Nomenclature
              </button>
              <button
                type="button"
                role="tab"
                data-testid="tab-iupac"
                aria-selected={nomenclatureTab === 'iupac'}
                onClick={() => setNomenclatureTab('iupac')}
                className={`game-glossy-btn min-h-[44px] px-3 py-2 rounded-xl font-display text-sm sm:text-base transition-colors cursor-pointer ${
                  nomenclatureTab === 'iupac'
                    ? 'bg-[#2f80ed] text-[#ffffff] shadow-xs'
                    : 'bg-[#ffffff] text-[#27364d] hover:bg-[#e8f6ff]'
                }`}
              >
                IUPAC
              </button>
            </div>

            <div className="flex-1 min-h-0 p-5 sm:p-6 overflow-y-auto space-y-4 text-base leading-relaxed">
              {nomenclatureTab === 'nomenclature' ? (
                <div data-testid="panel-chemical-nomenclature" className="space-y-4">
                  <div className="rounded-2xl bg-[#d9f7ea] border border-[#b4ebd3] p-4 space-y-2">
                    <p className="font-semibold text-[#27364d]">
                      Chemical nomenclature is the systematic set of rules for naming chemical
                      compounds and writing their formulas so every compound has one clear name
                      understood by scientists everywhere.
                    </p>
                    <p className="text-base text-[#27364d]">
                      It covers balancing ions with the <strong>Criss-Cross Method</strong>, binary
                      salts (<strong>-ide</strong>), molecular Greek prefixes (
                      <strong>mon-, di-, tri-</strong>), polyatomic ions (<strong>-ite/-ate</strong>),
                      and acids.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-base uppercase tracking-wide text-[#2f80ed]">
                      Key Examples Across the 8 Rules
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#fff6df] border border-[#ffd45e] p-3.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-lg font-bold text-[#27364d]">
                            <ChemFormula formula="NaCl" />
                          </span>
                          <span className="font-bold text-[#2f80ed]">sodium chloride</span>
                        </div>
                        <p className="text-sm text-[#4c5f7a]">Fixed metal + nonmetal (-ide)</p>
                      </div>
                      <div className="rounded-2xl bg-[#e6dcff] border border-[#cfc0fa] p-3.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-lg font-bold text-[#27364d]">
                            <ChemFormula formula="Fe2O3" />
                          </span>
                          <span className="font-bold text-[#27364d]">iron (III) oxide</span>
                        </div>
                        <p className="text-sm text-[#4c5f7a]">Criss-cross + Stock Roman numeral</p>
                      </div>
                      <div className="rounded-2xl bg-[#e8f6ff] border border-[#8fd3ff] p-3.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-lg font-bold text-[#27364d]">
                            <ChemFormula formula="Mg3(PO4)2" />
                          </span>
                          <span className="font-bold text-[#2f80ed]">magnesium phosphate</span>
                        </div>
                        <p className="text-sm text-[#4c5f7a]">Parentheses for outer subscript &gt; 1</p>
                      </div>
                      <div className="rounded-2xl bg-[#d9f7ea] border border-[#9be3be] p-3.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-lg font-bold text-[#27364d]">
                            <ChemFormula formula="H2SO4" />
                          </span>
                          <span className="font-bold text-[#1f7a53]">sulfuric acid</span>
                        </div>
                        <p className="text-sm text-[#4c5f7a]">Ternary oxyacid (-ate → -ic acid)</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f3faff] border border-[#8fd3ff] p-4">
                    <p className="text-base font-medium text-[#27364d]">
                      Formulas and names are used to{' '}
                      <strong className="text-[#2f80ed]">write chemical formulas</strong>,{' '}
                      <strong className="text-[#2f80ed]">read labels</strong>, and{' '}
                      <strong className="text-[#2f80ed]">follow reactions</strong> accurately in
                      school and science labs around the world.
                    </p>
                  </div>
                </div>
              ) : (
                <div data-testid="panel-iupac" className="space-y-4">
                  <div className="rounded-2xl bg-[#e6dcff] border border-[#cfc0fa] p-4">
                    <p className="font-semibold text-[#27364d]">
                      <strong>IUPAC</strong> (International Union of Pure and Applied Chemistry) is
                      the international organization that sets the standard rules for chemical names.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#f2f9ff] border-2 border-[#8fd3ff] p-4 space-y-1.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase">
                        1. Stock Method (First)
                      </span>
                      <p className="text-base text-[#27364d]">
                        Uses <strong>Roman numerals in parentheses</strong> for the metal&apos;s
                        oxidation number — developed by the German chemist{' '}
                        <strong>Alfred Stock</strong> and first published in <strong>1919</strong>.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#fff6df] border-2 border-[#ffd45e] p-4 space-y-1.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#ffd45e] text-[#27364d] font-display text-xs uppercase">
                        2. Traditional Method
                      </span>
                      <p className="text-base text-[#27364d]">
                        Uses the Latin root of the metal with{' '}
                        <strong className="whitespace-nowrap">-ous</strong> (lower oxidation number)
                        and <strong className="whitespace-nowrap">-ic</strong> (higher oxidation
                        number) endings.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#8fd3ff]">
                    <table className="w-full text-left border-collapse text-base">
                      <thead>
                        <tr className="bg-[#e8f6ff] text-[#27364d] font-display uppercase text-xs sm:text-sm">
                          <th className="px-3.5 py-2.5 border-b border-[#8fd3ff]">Formula</th>
                          <th className="px-3.5 py-2.5 border-b border-[#8fd3ff] text-[#2f80ed]">
                            Stock Method
                          </th>
                          <th className="px-3.5 py-2.5 border-b border-[#8fd3ff]">
                            Traditional Method
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="bg-[#ffffff]">
                          <td className="px-3.5 py-2.5 font-mono font-bold border-b border-[#e8f6ff]">
                            <ChemFormula formula="FeS" />
                          </td>
                          <td className="px-3.5 py-2.5 font-bold text-[#2f80ed] border-b border-[#e8f6ff]">
                            iron (II) sulfide
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-[#27364d] border-b border-[#e8f6ff]">
                            ferrous sulfide
                          </td>
                        </tr>
                        <tr className="bg-[#f9fcff]">
                          <td className="px-3.5 py-2.5 font-mono font-bold border-b border-[#e8f6ff]">
                            <ChemFormula formula="Fe2S3" />
                          </td>
                          <td className="px-3.5 py-2.5 font-bold text-[#2f80ed] border-b border-[#e8f6ff]">
                            iron (III) sulfide
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-[#27364d] border-b border-[#e8f6ff]">
                            ferric sulfide
                          </td>
                        </tr>
                        <tr className="bg-[#ffffff]">
                          <td className="px-3.5 py-2.5 font-mono font-bold">
                            <ChemFormula formula="Pb(NO3)2" />
                          </td>
                          <td className="px-3.5 py-2.5 font-bold text-[#2f80ed]">
                            lead (II) nitrate
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-[#27364d]">
                            plumbous nitrate
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {onOpenVariableMetalGuide && (
                    <div className="rounded-2xl bg-[#f2f9ff] border-2 border-[#8fd3ff] p-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base font-semibold text-[#27364d]">
                        Study all 9 variable metals side-by-side (Stock first, Traditional second):
                      </p>
                      <button
                        type="button"
                        data-testid="home-iupac-open-stock-traditional-button"
                        onClick={onOpenVariableMetalGuide}
                        className="game-glossy-btn min-h-[44px] px-4 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] font-display text-base tracking-wide shadow-sm cursor-pointer"
                      >
                        Open the Stock vs Traditional Table
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="shrink-0 px-5 py-3.5 bg-[#f7fbff] border-t border-[#d7efff] flex justify-end">
              <button
                type="button"
                data-testid="nomenclature-got-it"
                onClick={() => setIsNomenclatureModalOpen(false)}
                className="game-glossy-btn min-h-[44px] px-7 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] font-display text-base uppercase tracking-wide shadow-sm cursor-pointer"
              >
                Got it!
              </button>
            </div>
          </section>
        </div>
      )}

      {/* POP-UP 2: REAL-LIFE USES */}
      {isRealLifeModalOpen && (
        <div
          role="presentation"
          onClick={() => setIsRealLifeModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/88 p-4"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reallife-modal-title"
            data-testid="reallife-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#ffd45e] shadow-[0_20px_50px_rgba(39,54,77,0.2)] overflow-hidden text-[#27364d]"
          >
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#2f80ed] text-[#ffffff]">
              <div className="flex items-center gap-2.5">
                <Droplets className="w-5 h-5 text-[#ffd45e] shrink-0" />
                <h2
                  id="reallife-modal-title"
                  className="font-display text-lg sm:text-xl uppercase tracking-wide"
                >
                  Real-Life Uses of Compounds
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close real-life uses pop-up"
                onClick={() => setIsRealLifeModalOpen(false)}
                className="w-11 h-11 rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 flex items-center justify-center text-[#ffffff] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-5 sm:p-6 overflow-y-auto space-y-4">
              <div className="rounded-2xl bg-[#e8f6ff] border border-[#8fd3ff] p-4 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#ffffff] border border-[#8fd3ff] flex items-center justify-center text-[#2f80ed] shrink-0">
                  <Droplets className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display text-lg text-[#27364d]">
                      Aluminum sulfate
                    </h3>
                    <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded-lg bg-[#ffffff] border border-[#8fd3ff] text-[#2f80ed]">
                      <ChemFormula formula="Al2(SO4)3" />
                    </span>
                  </div>
                  <p className="text-base text-[#27364d] leading-relaxed">
                    Used in water treatment plants for{' '}
                    <strong>cleaning drinking water</strong> — it clumps tiny suspended dirt
                    particles together so they settle out and leave clear water behind.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#d9f7ea] border border-[#a5e8c8] p-4 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#ffffff] border border-[#9be3be] flex items-center justify-center text-[#2f855a] shrink-0">
                  <Sprout className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display text-lg text-[#27364d]">
                      Potassium chloride
                    </h3>
                    <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded-lg bg-[#ffffff] border border-[#9be3be] text-[#27364d]">
                      <ChemFormula formula="KCl" />
                    </span>
                  </div>
                  <p className="text-base text-[#27364d] leading-relaxed">
                    Used widely in <strong>fertilizer</strong> to deliver potassium nutrients to
                    farm crops, helping plants strengthen roots, regulate water, and thrive.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#fff6df] border border-[#ffd45e] p-3.5 text-base font-medium text-[#27364d]">
                Practice building both{' '}
                <strong className="font-mono">
                  <ChemFormula formula="Al2(SO4)3" />
                </strong>{' '}
                (Rule 1 Criss-Cross) and{' '}
                <strong className="font-mono">
                  <ChemFormula formula="KCl" />
                </strong>{' '}
                (Rule 2 Metal + Nonmetal) inside the 3D Lab!
              </div>
            </div>

            <div className="shrink-0 px-5 py-3.5 bg-[#f7fbff] border-t border-[#d7efff] flex justify-end">
              <button
                type="button"
                data-testid="reallife-got-it"
                onClick={() => setIsRealLifeModalOpen(false)}
                className="game-glossy-btn min-h-[44px] px-7 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] font-display text-base uppercase tracking-wide shadow-sm cursor-pointer"
              >
                Got it!
              </button>
            </div>
          </section>
        </div>
      )}

      {/* POP-UP 3: SUBTOPICS & RULES 1–8 MODAL (OPENED FROM BOTTOM BAR SUBTOPICS) */}
      {isSubtopicsModalOpen && (
        <div
          role="presentation"
          onClick={() => setIsSubtopicsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#d7f0ff]/88 p-4"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="subtopics-modal-title"
            data-testid="lobby-subtopics-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-[#ffffff] border-2 border-[#8fd3ff] shadow-[0_20px_50px_rgba(39,54,77,0.2)] overflow-hidden text-[#27364d]"
          >
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#2f80ed] text-[#ffffff]">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#ffd45e] shrink-0" />
                <h2
                  id="subtopics-modal-title"
                  className="font-display text-lg sm:text-xl uppercase tracking-wide"
                >
                  Chemical Nomenclature · Subtopics 1–8
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close subtopics pop-up"
                onClick={() => setIsSubtopicsModalOpen(false)}
                className="w-11 h-11 rounded-xl bg-[#ffffff]/20 hover:bg-[#ffffff]/30 flex items-center justify-center text-[#ffffff] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-4 sm:p-5 overflow-y-auto bg-[#f5fbff] space-y-4">
              {(onOpenVariableMetalGuide || onOpenRealLifeCases) && (
                <div className="rounded-2xl bg-[#ffffff] border-2 border-[#8fd3ff] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div className="space-y-0.5">
                    <p className="font-display text-lg text-[#27364d]">
                      Quick Reference Guides &amp; Real-Life Cases
                    </p>
                    <p className="text-base text-[#4c5f7a]">
                      Compare Stock vs. Traditional metal names or explore 8 real-life stories &amp; water treatment.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {onOpenRealLifeCases && (
                      <button
                        type="button"
                        data-testid="home-summary-open-reallife-button"
                        onClick={() => onOpenRealLifeCases('cases')}
                        className="game-glossy-btn min-h-[46px] px-4 py-2 rounded-2xl bg-[#ffd45e] hover:bg-[#ffca3a] text-[#27364d] font-display text-base tracking-wide shadow-sm cursor-pointer shrink-0"
                      >
                        Real-Life Cases &amp; Water Enrichment
                      </button>
                    )}
                    {onOpenVariableMetalGuide && (
                      <button
                        type="button"
                        data-testid="home-summary-open-stock-traditional-button"
                        onClick={onOpenVariableMetalGuide}
                        className="game-glossy-btn min-h-[46px] px-4 py-2 rounded-2xl bg-[#2f80ed] hover:bg-[#226cd1] text-[#ffffff] font-display text-base tracking-wide shadow-sm cursor-pointer shrink-0"
                      >
                        Open the Stock vs Traditional Table
                      </button>
                    )}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
                {NOMENCLATURE_RULES.map((rule) => {
                  const st = ruleStatusMap[rule.id];
                  const locked = isSignedIn ? (st ? st.locked : rule.id !== 1) : rule.id !== 1;
                  const passed = Boolean(st?.passed);
                  const isNextDay = isSignedIn && st?.status === 'locked-next-day';
                  const preview = getRulePreviewExample(rule);

                  return (
                    <div
                      key={rule.id}
                      data-subtopic-status={
                        isNextDay
                          ? 'locked-next-day'
                          : locked
                            ? 'locked'
                            : passed
                              ? 'passed'
                              : 'open'
                      }
                      className={`w-full h-full min-h-fit p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5 shadow-xs ${
                        isNextDay
                          ? 'bg-[#fff6df] border-[#ffd45e]'
                          : locked
                            ? 'bg-[#e6dcff]/50 border-[#d3c5fa]'
                            : passed
                              ? 'bg-[#d9f7ea] border-[#7fdcb8]'
                              : 'bg-[#ffffff] border-[#8fd3ff]'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`home-subtopic-${rule.id}`}
                        onClick={() => {
                          setIsSubtopicsModalOpen(false);
                          onEnterSubtopicInLab(rule.id);
                        }}
                        className="w-full text-left flex flex-col gap-2.5 cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#2f80ed] text-[#ffffff] font-display text-xs uppercase tracking-wider shrink-0">
                            Subtopic {rule.id}
                          </span>
                          {isNextDay ? (
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-[#9a6300] shrink-0">
                              <Clock className="w-4 h-4" />
                              <span>Next Day</span>
                            </span>
                          ) : locked ? (
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-[#5a6782] shrink-0">
                              <Lock className="w-4 h-4" />
                              <span>Locked</span>
                            </span>
                          ) : passed ? (
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-[#1f7a53] shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Passed</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-[#2f80ed] shrink-0">
                              <LockOpen className="w-4 h-4" />
                              <span>Open</span>
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-lg text-[#27364d] leading-snug group-hover:text-[#1b5ec2]">
                          {rule.title}
                        </h3>

                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f3faff] border border-[#dceeff] px-3 py-1.5 text-base w-full">
                          <span className="font-mono font-bold text-[#2f80ed] shrink-0">
                            <ChemFormula formula={preview.formula} />
                          </span>
                          <span className="font-bold text-[#27364d] truncate min-w-0 text-right">
                            {preview.name}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <p className="text-sm font-medium text-[#4c5f7a] leading-snug">
                          {locked
                            ? isSignedIn
                              ? st?.lockReason || 'Locked by teacher'
                              : 'Pass Rule 1 or sign in to unlock'
                            : 'Tap card to open in 3D Lab →'}
                        </p>

                        {onOpenVideoLessons && !locked && (
                          <button
                            type="button"
                            data-testid={`home-subtopic-watch-${rule.id}`}
                            onClick={() => {
                              setIsSubtopicsModalOpen(false);
                              onOpenVideoLessons(rule.id);
                            }}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#e6f4ff] hover:bg-[#d5ecff] border border-[#8fd3ff] text-[#1b5ec2] font-bold text-xs shrink-0 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Watch</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
