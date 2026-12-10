import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Clock,
  Home,
  Lock,
  LogIn,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  applyDragDelta,
  createLookState,
  DEFAULT_DAMPING_LAMBDA,
  isTapMovement,
  MAX_TAP_MOVEMENT_PX,
  stepLookDamping,
} from './lab/cameraController';
import { buildLaboratoryScene, LabSceneHandle } from './lab/labScene';
import { NOMENCLATURE_RULES } from './lab/rulesData';
import { formatCountdown, RuleLockStatus } from './lab/progression';
import {
  apiGetRuleStatus,
  apiSubmitScore,
  loadSavedStudentSession,
  normalizeRuleStatusList,
  normalizeRuleStatusPayload,
  RuleStatusItem,
  RuleStatusPayload,
  saveStudentSession,
  StudentSession,
  SubmitScorePayload,
} from './lab/appsScriptClient';
import { downloadOfflineHtml } from './lab/offlineDownload';
import { WhiteboardComboDisplay } from './lab/textures';
import { RuleModal } from './components/RuleModal';
import { NavigationDrawer } from './components/NavigationDrawer';
import { WhiteboardModal } from './components/WhiteboardModal';
import { DrNomenModal } from './components/DrNomenModal';
import { PeriodicTableModal } from './components/PeriodicTableModal';
import { LabFeaturesModal } from './components/LabFeaturesModal';
import { StartScreen } from './components/StartScreen';
import { HomeScreen } from './components/HomeScreen';
import { LabPortalTransition } from './components/LabPortalTransition';
import { AssessmentTableModal } from './components/AssessmentTableModal';
import { SetupGuideModal } from './components/SetupGuideModal';
import { VariableMetalGuideModal } from './components/VariableMetalGuideModal';
import { RealLifeCasesModal } from './components/RealLifeCasesModal';
import { VideoLessonsModal } from './components/VideoLessonsModal';
import { initDrNomenVoiceListener } from './lab/drNomenVoice';

type RaycastTarget =
  | { type: 'whiteboard' }
  | { type: 'dr-nomen' }
  | { type: 'periodic-table' }
  | { type: 'assessment-table' }
  | { type: 'video-tv' }
  | { type: 'rule'; ruleId: number }
  | null;

const LOCK_REFRESH_INTERVAL_MS = 30_000;

function formatCornerBadge(section: string, name: string): string {
  return `${section.trim()} | ${name.trim()}`;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const labHandleRef = useRef<LabSceneHandle | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);

  // Session-only student sign-in (sessionStorage, never localStorage)
  const [studentSession, setStudentSession] = useState<StudentSession | null>(() =>
    loadSavedStudentSession(),
  );
  const [ruleStatus, setRuleStatus] = useState<RuleStatusPayload | null>(null);
  const [serverClockOffsetMs, setServerClockOffsetMs] = useState(0);
  const [statusErrorBanner, setStatusErrorBanner] = useState<string | null>(null);
  const [signOutReason, setSignOutReason] = useState<string | null>(null);
  const [lockedCountdownText, setLockedCountdownText] = useState<string | null>(null);

  const [isSetupGuideOpen, setIsSetupGuideOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState<boolean>(() => {
    const skipAuth =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';
    return !skipAuth && !loadSavedStudentSession();
  });
  const [isHomeOpen, setIsHomeOpen] = useState<boolean>(() => {
    const skipHome =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';
    return !skipHome;
  });
  const [hasEnteredLabOnce, setHasEnteredLabOnce] = useState<boolean>(() => {
    return (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
    );
  });
  const [portalTransition, setPortalTransition] = useState<{
    active: boolean;
    targetRuleId: number | null;
    targetLabel?: string;
  }>({ active: false, targetRuleId: null });
  const [activeRuleId, setActiveRuleId] = useState<number | null>(null);
  const [lockedDialogRuleId, setLockedDialogRuleId] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isDrNomenOpen, setIsDrNomenOpen] = useState(false);
  const [isPeriodicTableOpen, setIsPeriodicTableOpen] = useState(false);
  const [isAllFeaturesOpen, setIsAllFeaturesOpen] = useState(false);
  const [isAssessmentTableOpen, setIsAssessmentTableOpen] = useState(false);
  const [assessmentInitialRuleId, setAssessmentInitialRuleId] = useState<number | null>(null);
  const [isVariableMetalGuideOpen, setIsVariableMetalGuideOpen] = useState(false);
  const [variableMetalGuideRuleContext, setVariableMetalGuideRuleContext] = useState<3 | 7>(3);
  const [realLifeCasesState, setRealLifeCasesState] = useState<{
    open: boolean;
    tab: 'cases' | 'water';
    ruleId: number | null;
  }>({ open: false, tab: 'cases', ruleId: null });
  const [videoLessonsState, setVideoLessonsState] = useState<{
    open: boolean;
    ruleId: number | null;
  }>({ open: false, ruleId: null });

  const [isDownloadingOffline, setIsDownloadingOffline] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<string | null>(null);

  useEffect(() => {
    initDrNomenVoiceListener();
  }, []);

  const closeAllLabModals = useCallback(() => {
    setIsMenuOpen(false);
    setActiveRuleId(null);
    setLockedDialogRuleId(null);
    setIsWhiteboardOpen(false);
    setIsDrNomenOpen(false);
    setIsPeriodicTableOpen(false);
    setIsAllFeaturesOpen(false);
    setIsAssessmentTableOpen(false);
    setIsVariableMetalGuideOpen(false);
    setRealLifeCasesState((prev) => ({ ...prev, open: false }));
    setVideoLessonsState((prev) => ({ ...prev, open: false }));
  }, []);

  const applyServerPayload = useCallback((rawPayload: RuleStatusPayload) => {
    const payload = normalizeRuleStatusPayload(rawPayload);
    setRuleStatus(payload);
    if (typeof payload.serverNowMs === 'number') {
      setServerClockOffsetMs(payload.serverNowMs - Date.now());
    }
    setStudentSession((prev) => {
      if (!prev) return prev;
      const nextName = payload.name || prev.name;
      const nextSection = payload.section || prev.section;
      if (prev.name === nextName && prev.section === nextSection) {
        return prev;
      }
      const updated: StudentSession = {
        ...prev,
        name: nextName,
        section: nextSection,
      };
      saveStudentSession(updated);
      return updated;
    });
  }, []);

  const refreshRuleStatus = useCallback(
    async (
      sessionOverride?: StudentSession | null,
      openedRuleId?: number,
    ): Promise<RuleStatusPayload | null> => {
      const target = sessionOverride !== undefined ? sessionOverride : studentSession;
      if (!target) return null;

      const res = await apiGetRuleStatus(target.sessionToken, openedRuleId);
      if (!res.ok) {
        if (/blocked|sign in|expired|invalid|not found/i.test(res.error)) {
          saveStudentSession(null);
          setStudentSession(null);
          setRuleStatus(null);
          setIsHomeOpen(true);
          setSignOutReason(res.error);
          closeAllLabModals();
        } else {
          setStatusErrorBanner(res.error);
        }
        return null;
      }

      setStatusErrorBanner(null);
      applyServerPayload(res.data);
      return res.data;
    },
    [studentSession, closeAllLabModals, applyServerPayload],
  );

  // Fetch rule lock status on mount/session change
  useEffect(() => {
    if (!studentSession) return;
    void refreshRuleStatus();
  }, [studentSession, refreshRuleStatus]);

  // Refresh lock status every 30 seconds and on tab focus/visibility while signed in
  useEffect(() => {
    if (!studentSession) return;
    let lastRefreshAt = Date.now();
    const triggerRefresh = () => {
      const now = Date.now();
      if (now - lastRefreshAt < 5000) return;
      lastRefreshAt = now;
      void refreshRuleStatus();
    };
    const id = window.setInterval(() => {
      lastRefreshAt = Date.now();
      void refreshRuleStatus();
    }, LOCK_REFRESH_INTERVAL_MS);
    const onFocus = () => triggerRefresh();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerRefresh();
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [studentSession, refreshRuleStatus]);

  const ruleStatusMap = useMemo(() => {
    const map: Record<number, RuleStatusItem> = {};
    const serverRules = Array.isArray(ruleStatus?.rules) ? ruleStatus.rules : [];
    for (const r of NOMENCLATURE_RULES) {
      const found = serverRules.find((x) => x.ruleId === r.id);
      if (found) {
        map[r.id] = found;
      } else {
        map[r.id] = {
          ruleId: r.id,
          ruleName: r.title,
          section: studentSession?.section ?? '',
          status: r.id === 1 ? 'unlocked' : 'locked-previous',
          locked: r.id !== 1,
          passed: false,
          lockReason: r.id === 1 ? '' : `Pass Rule ${r.id - 1} first`,
          opensOn: null,
          opensAtMs: null,
          attemptsUsed: 0,
          maxAttempts: 3,
          unlimitedAttempts: false,
        };
      }
    }
    return map;
  }, [ruleStatus, studentSession]);

  const lockedRuleMap = useMemo(() => {
    const map: Record<number, boolean> = {};
    for (const r of NOMENCLATURE_RULES) {
      map[r.id] = ruleStatusMap[r.id]?.locked ?? r.id !== 1;
    }
    return map;
  }, [ruleStatusMap]);

  const submittedRuleMap = useMemo(() => {
    const map: Record<number, boolean> = {};
    for (const r of NOMENCLATURE_RULES) {
      map[r.id] = Boolean(ruleStatusMap[r.id]?.passed);
    }
    return map;
  }, [ruleStatusMap]);

  const unlockedCount = useMemo(
    () => NOMENCLATURE_RULES.filter((r) => !lockedRuleMap[r.id]).length,
    [lockedRuleMap],
  );

  // Map server rule state directly to 3D scene status ('passed' | 'unlocked' | 'locked-next-day' | 'locked-previous' | 'locked-sheet')
  const lockStatuses = useMemo(() => {
    const map: Record<number, RuleLockStatus> = {};
    for (const r of NOMENCLATURE_RULES) {
      map[r.id] = ruleStatusMap[r.id]?.status ?? (r.id === 1 ? 'unlocked' : 'locked-previous');
    }
    return map;
  }, [ruleStatusMap]);

  // Live 1-second server-clock countdown inside Locked Rule Dialog when waiting until 12:00 AM
  useEffect(() => {
    if (lockedDialogRuleId === null) {
      setLockedCountdownText(null);
      return;
    }
    const item = ruleStatusMap[lockedDialogRuleId];
    if (!item || item.status !== 'locked-next-day' || item.opensAtMs === null) {
      setLockedCountdownText(null);
      return;
    }

    const opensAtMs = item.opensAtMs;
    let refreshedAtZero = false;
    const tick = () => {
      const rem = Math.max(0, opensAtMs - (Date.now() + serverClockOffsetMs));
      setLockedCountdownText(formatCountdown(rem));
      if (rem === 0 && !refreshedAtZero) {
        refreshedAtZero = true;
        void refreshRuleStatus();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [lockedDialogRuleId, ruleStatusMap, serverClockOffsetMs, refreshRuleStatus]);

  const handleSignedIn = useCallback(
    (session: StudentSession, payload: RuleStatusPayload) => {
      saveStudentSession(session);
      setStudentSession(session);
      applyServerPayload(payload);
      setStatusErrorBanner(null);
      setSignOutReason(null);
      setIsSignInOpen(false);
    },
    [applyServerPayload],
  );

  const handleSignOut = useCallback(() => {
    saveStudentSession(null);
    setStudentSession(null);
    setRuleStatus(null);
    setIsHomeOpen(true);
    setIsSignInOpen(true);
    setStatusErrorBanner(null);
    setSignOutReason(null);
    closeAllLabModals();
  }, [closeAllLabModals]);

  const handleEnterLabFromHome = useCallback(() => {
    setHasInteracted(true);
    setHasEnteredLabOnce(true);
    closeAllLabModals();
    setPortalTransition({
      active: true,
      targetRuleId: null,
      targetLabel: 'Virtual Chemistry Lab',
    });
  }, [closeAllLabModals]);

  const handleEnterSubtopicFromHome = useCallback(
    async (ruleId: number) => {
      setHasInteracted(true);
      let isLocked = ruleId !== 1;
      if (studentSession) {
        const fresh = await refreshRuleStatus();
        if (!fresh && !loadSavedStudentSession()) {
          return;
        }
        isLocked =
          fresh && Array.isArray(fresh.rules)
            ? Boolean(fresh.rules.find((x) => x.ruleId === ruleId)?.locked ?? true)
            : Boolean(ruleStatusMap[ruleId]?.locked);
      }
      if (isLocked) {
        setLockedDialogRuleId(ruleId);
        return;
      }
      const ruleMeta = NOMENCLATURE_RULES.find((r) => r.id === ruleId);
      setHasEnteredLabOnce(true);
      closeAllLabModals();
      setPortalTransition({
        active: true,
        targetRuleId: ruleId,
        targetLabel: ruleMeta ? `Rule ${ruleMeta.id} · ${ruleMeta.title}` : `Rule ${ruleId}`,
      });
    },
    [studentSession, ruleStatusMap, closeAllLabModals, refreshRuleStatus],
  );

  const handleRevealLabFromPortal = useCallback(() => {
    const targetRuleId = portalTransition.targetRuleId;
    setIsHomeOpen(false);
    closeAllLabModals();
    if (targetRuleId !== null) {
      setActiveRuleId(targetRuleId);
      if (studentSession) {
        void refreshRuleStatus().then((fresh) => {
          const locked =
            fresh && Array.isArray(fresh.rules)
              ? Boolean(fresh.rules.find((x) => x.ruleId === targetRuleId)?.locked ?? true)
              : Boolean(lockedRuleMap[targetRuleId]);
          if (locked) {
            setActiveRuleId(null);
            setLockedDialogRuleId(targetRuleId);
          }
        });
      }
    }
  }, [portalTransition.targetRuleId, closeAllLabModals, studentSession, refreshRuleStatus, lockedRuleMap]);

  const handleCompletePortalTransition = useCallback(() => {
    setPortalTransition({ active: false, targetRuleId: null });
  }, []);

  const handleSelectRule = useCallback(
    async (ruleId: number) => {
      setHasInteracted(true);
      closeAllLabModals();

      if (!studentSession) {
        if (ruleId !== 1) {
          setActiveRuleId(null);
          setLockedDialogRuleId(ruleId);
        } else {
          setLockedDialogRuleId(null);
          setActiveRuleId(1);
        }
        return;
      }

      const fresh = await refreshRuleStatus();
      if (!fresh && !loadSavedStudentSession()) {
        return;
      }
      const effectiveLocked =
        fresh && Array.isArray(fresh.rules)
          ? Boolean(fresh.rules.find((x) => x.ruleId === ruleId)?.locked ?? true)
          : Boolean(lockedRuleMap[ruleId]);

      if (effectiveLocked) {
        setActiveRuleId(null);
        setLockedDialogRuleId(ruleId);
      } else {
        setLockedDialogRuleId(null);
        setActiveRuleId(ruleId);
      }
    },
    [studentSession, closeAllLabModals, refreshRuleStatus, lockedRuleMap],
  );

  const handleOpenWhiteboard = useCallback(() => {
    setHasInteracted(true);
    closeAllLabModals();
    setIsWhiteboardOpen(true);
  }, [closeAllLabModals]);

  const handleOpenDrNomen = useCallback(() => {
    setHasInteracted(true);
    closeAllLabModals();
    setIsDrNomenOpen(true);
  }, [closeAllLabModals]);

  const handleOpenPeriodicTable = useCallback(() => {
    setHasInteracted(true);
    closeAllLabModals();
    setIsPeriodicTableOpen(true);
  }, [closeAllLabModals]);

  const handleOpenAllFeatures = useCallback(() => {
    setHasInteracted(true);
    closeAllLabModals();
    setIsAllFeaturesOpen(true);
  }, [closeAllLabModals]);

  // Opens Dr. Nomen's Video Lessons using existing client lock state only (ZERO server/Sheet requests)
  const handleOpenVideoLessons = useCallback(
    (ruleId?: number | null) => {
      setHasInteracted(true);
      closeAllLabModals();
      setVideoLessonsState({
        open: true,
        ruleId: typeof ruleId === 'number' ? ruleId : null,
      });
    },
    [closeAllLabModals],
  );

  const handleOpenAssessmentTable = useCallback(
    async (ruleId?: number) => {
      setHasInteracted(true);
      closeAllLabModals();
      if (!studentSession) {
        setIsSignInOpen(true);
        return;
      }
      const targetId = typeof ruleId === 'number' ? ruleId : 1;
      setAssessmentInitialRuleId(typeof ruleId === 'number' ? ruleId : null);
      setIsAssessmentTableOpen(true);
      await refreshRuleStatus(undefined, targetId);
    },
    [studentSession, closeAllLabModals, refreshRuleStatus],
  );

  const handleSubmitAssessment = useCallback(
    async (
      ruleId: number,
      answers: Array<{ id: string; answer: string }>,
      elapsedMs: number,
    ): Promise<
      { ok: true; data: SubmitScorePayload } | { ok: false; message: string }
    > => {
      if (!studentSession) {
        setIsSignInOpen(true);
        return {
          ok: false,
          message: 'Please sign in with your Name and Section to grade and save your score.',
        };
      }
      const res = await apiSubmitScore(studentSession.sessionToken, ruleId, answers, elapsedMs);
      if (!res.ok) {
        await refreshRuleStatus(studentSession);
        return { ok: false, message: res.error };
      }

      setServerClockOffsetMs(res.data.serverNowMs - Date.now());
      const safeRules = normalizeRuleStatusList(res.data.rules, studentSession.section);
      setRuleStatus((prev) =>
        prev
          ? {
              ...prev,
              serverNowMs: res.data.serverNowMs,
              maxAttempts: res.data.maxAttempts,
              unlimitedAttempts: res.data.unlimitedAttempts,
              rules: safeRules,
            }
          : {
              name: studentSession.name,
              section: studentSession.section,
              serverNowMs: res.data.serverNowMs,
              timeZone: 'Asia/Manila',
              daysToWait: 1,
              maxAttempts: res.data.maxAttempts,
              unlimitedAttempts: res.data.unlimitedAttempts,
              rules: safeRules,
            },
      );
      return { ok: true, data: res.data };
    },
    [studentSession, refreshRuleStatus],
  );

  const handleDownloadOffline = useCallback(async () => {
    setIsDownloadingOffline(true);
    setOfflineStatus(null);
    try {
      const res = await downloadOfflineHtml();
      setOfflineStatus(res.message);
    } finally {
      setIsDownloadingOffline(false);
    }
  }, []);

  const handleUpdateWhiteboard = useCallback((display: WhiteboardComboDisplay) => {
    labHandleRef.current?.updateWhiteboardDisplay(display);
  }, []);

  const activeRuleIdRef = useRef<number | null>(null);
  activeRuleIdRef.current = activeRuleId;

  const lockStatusesRef = useRef<Record<number, RuleLockStatus>>(lockStatuses);
  lockStatusesRef.current = lockStatuses;

  const isLabVisible = !isHomeOpen && !isSignInOpen;
  const isLabVisibleRef = useRef<boolean>(isLabVisible);
  isLabVisibleRef.current = isLabVisible;

  const isModalOverlayOpen =
    activeRuleId !== null ||
    lockedDialogRuleId !== null ||
    isMenuOpen ||
    isWhiteboardOpen ||
    isDrNomenOpen ||
    isPeriodicTableOpen ||
    isAllFeaturesOpen ||
    isAssessmentTableOpen ||
    isVariableMetalGuideOpen ||
    realLifeCasesState.open ||
    videoLessonsState.open ||
    isSetupGuideOpen;
  const isModalOverlayOpenRef = useRef<boolean>(isModalOverlayOpen);
  isModalOverlayOpenRef.current = isModalOverlayOpen;

  const renderNowRef = useRef<(() => void) | null>(null);
  const resumeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    renderNowRef.current?.();
  }, [lockStatuses, activeRuleId]);

  useEffect(() => {
    if (isLabVisible) {
      resumeLoopRef.current?.();
    }
  }, [isLabVisible]);

  const handleSelectRuleRef = useRef(handleSelectRule);
  handleSelectRuleRef.current = handleSelectRule;

  const handleOpenWhiteboardRef = useRef(handleOpenWhiteboard);
  handleOpenWhiteboardRef.current = handleOpenWhiteboard;

  const handleOpenDrNomenRef = useRef(handleOpenDrNomen);
  handleOpenDrNomenRef.current = handleOpenDrNomen;

  const handleOpenPeriodicTableRef = useRef(handleOpenPeriodicTable);
  handleOpenPeriodicTableRef.current = handleOpenPeriodicTable;

  const handleOpenAssessmentTableRef = useRef(handleOpenAssessmentTable);
  handleOpenAssessmentTableRef.current = handleOpenAssessmentTable;

  const handleOpenVideoLessonsRef = useRef(handleOpenVideoLessons);
  handleOpenVideoLessonsRef.current = handleOpenVideoLessons;

  const activeRule =
    activeRuleId !== null
      ? NOMENCLATURE_RULES.find((r) => r.id === activeRuleId) ?? null
      : null;

  useEffect(() => {
    if (lockedDialogRuleId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLockedDialogRuleId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lockedDialogRuleId]);

  const toggleFullscreen = useCallback(async () => {
    const target = containerRef.current ?? document.documentElement;
    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!hasEnteredLabOnce) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.setAttribute('data-testid', 'lab-canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    mount.appendChild(canvas);

    const camera = new THREE.PerspectiveCamera(
      66,
      (mount.clientWidth || window.innerWidth) / (mount.clientHeight || window.innerHeight),
      0.08,
      45,
    );
    camera.rotation.order = 'YXZ';

    const lookState = createLookState();
    camera.position.set(lookState.position.x, lookState.position.y, lookState.position.z);
    camera.rotation.set(lookState.pitch, lookState.yaw, 0, 'YXZ');

    const labHandle = buildLaboratoryScene(renderer, isSoftwareGl);
    labHandleRef.current = labHandle;
    if (!isSoftwareGl) {
      renderer.compile(labHandle.scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let softwareLoopPending = false;
    const startTime = performance.now();
    let lastTime = startTime;

    function syncBodyAttributes() {
      document.body.setAttribute('data-yaw', lookState.yaw.toFixed(4));
      document.body.setAttribute('data-pitch', lookState.pitch.toFixed(4));
      document.body.setAttribute('data-pos-x', lookState.position.x.toFixed(2));
      document.body.setAttribute('data-pos-y', lookState.position.y.toFixed(2));
      document.body.setAttribute('data-pos-z', lookState.position.z.toFixed(2));
    }
    syncBodyAttributes();

    function afterDraw(delayMs: number, cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, delayMs);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, delayMs);
      }
    }

    function tick(now: number) {
      if (disposed) return;
      softwareLoopPending = false;

      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const lambda = isSoftwareGl ? 36 : DEFAULT_DAMPING_LAMBDA;
      stepLookDamping(lookState, dt || 0.016, lambda);

      camera.position.set(lookState.position.x, lookState.position.y, lookState.position.z);
      camera.rotation.set(lookState.pitch, lookState.yaw, 0, 'YXZ');
      camera.updateMatrixWorld();
      syncBodyAttributes();

      const elapsedSec = (now - startTime) / 1000;
      labHandle.updateLabels(
        elapsedSec,
        camera.quaternion,
        activeRuleIdRef.current,
        lockStatusesRef.current,
      );

      renderer.render(labHandle.scene, camera);

      if (isSoftwareGl) {
        if (!isLabVisibleRef.current) {
          // Pause SwiftShader loop while covered by Sign-In or Home screen
          return;
        }
        const delayMs = isModalOverlayOpenRef.current ? 300 : 90;
        softwareLoopPending = true;
        afterDraw(delayMs, () => {
          if (!disposed && isLabVisibleRef.current) {
            rafId = requestAnimationFrame(tick);
          } else {
            softwareLoopPending = false;
          }
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    renderNowRef.current = () => {
      if (disposed) return;
      const elapsedSec = (performance.now() - startTime) / 1000;
      labHandle.updateLabels(
        elapsedSec,
        camera.quaternion,
        activeRuleIdRef.current,
        lockStatusesRef.current,
      );
      renderer.render(labHandle.scene, camera);
    };
    resumeLoopRef.current = () => {
      if (disposed || !isSoftwareGl || softwareLoopPending) return;
      softwareLoopPending = true;
      rafId = requestAnimationFrame(tick);
    };
    setSceneReady(true);

    function pickInteractiveTarget(clientX: number, clientY: number): RaycastTarget {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(labHandle.labelHitMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data?.interactiveType === 'whiteboard') {
          return { type: 'whiteboard' };
        }
        if (data?.interactiveType === 'dr-nomen') {
          return { type: 'dr-nomen' };
        }
        if (data?.interactiveType === 'periodic-table') {
          return { type: 'periodic-table' };
        }
        if (data?.interactiveType === 'assessment-table') {
          return { type: 'assessment-table' };
        }
        if (data?.interactiveType === 'video-tv') {
          return { type: 'video-tv' };
        }
        if (typeof data?.ruleId === 'number') {
          return { type: 'rule', ruleId: data.ruleId };
        }
      }
      return null;
    }

    let activePointerId: number | null = null;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let hasDragged = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      hasDragged = false;
      lookState.isDragging = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId || !lookState.isDragging) {
        if (activePointerId === null && e.pointerType === 'mouse' && e.target === canvas) {
          const hovered = pickInteractiveTarget(e.clientX, e.clientY) !== null;
          setIsHoveringInteractive((prev) => (prev === hovered ? prev : hovered));
        }
        return;
      }

      if (!hasDragged && !isTapMovement(downX, downY, e.clientX, e.clientY, MAX_TAP_MOVEMENT_PX)) {
        hasDragged = true;
        setIsDragging(true);
        setHasInteracted(true);
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (hasDragged) {
        applyDragDelta(lookState, dx, dy);
      }
    };

    const endDrag = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      const isTap = e.type === 'pointerup' && isTapMovement(downX, downY, e.clientX, e.clientY);

      activePointerId = null;
      lookState.isDragging = false;
      setIsDragging(false);

      if (isTap) {
        const hit = pickInteractiveTarget(e.clientX, e.clientY);
        if (hit?.type === 'whiteboard') {
          handleOpenWhiteboardRef.current();
        } else if (hit?.type === 'dr-nomen') {
          handleOpenDrNomenRef.current();
        } else if (hit?.type === 'periodic-table') {
          handleOpenPeriodicTableRef.current();
        } else if (hit?.type === 'assessment-table') {
          void handleOpenAssessmentTableRef.current();
        } else if (hit?.type === 'video-tv') {
          handleOpenVideoLessonsRef.current(null);
        } else if (hit?.type === 'rule') {
          void handleSelectRuleRef.current(hit.ruleId);
        }
      }
    };

    const onResize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.render(labHandle.scene, camera);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context was lost. Reloading...');
    };

    const onContextRestored = () => {
      setWebglError(null);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      renderNowRef.current = null;
      labHandleRef.current = null;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);
      labHandle.dispose();
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [hasEnteredLabOnce]);

  const canvasCursorClass = isDragging
    ? 'cursor-grabbing'
    : isHoveringInteractive
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <main
      ref={containerRef}
      data-state={sceneReady ? 'ready' : 'loading'}
      data-active-rule={activeRuleId ?? ''}
      className="relative w-screen h-screen overflow-hidden bg-[#dcd5c6]"
    >
      {/* Isolated WebGL canvas mount */}
      <div
        ref={canvasMountRef}
        className={`w-full h-full ${canvasCursorClass}`}
      />

      {webglError && (
        <div
          role="alert"
          className="absolute inset-0 flex items-center justify-center bg-[#eae4d7] text-slate-900 p-6 text-center"
        >
          <p className="text-base font-medium max-w-md">{webglError}</p>
        </div>
      )}

      {/* Top HUD (visible inside 3D lab once past Homepage and transition) */}
      {!isHomeOpen && !portalTransition.active && (
        <>
          <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-10 pointer-events-none flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                data-testid="hamburger-menu-button"
                aria-expanded={isMenuOpen}
                aria-controls="lab-navigation-drawer"
                aria-label="Open navigation menu"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-3.5 py-2 rounded-lg bg-[#0f172a]/90 hover:bg-[#0f172a] text-white text-xs sm:text-sm font-semibold border border-white/25 shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5 text-sky-300 shrink-0" />
                <span>Menu</span>
                <span className="px-1.5 py-0.5 rounded bg-sky-600/90 text-[11px] font-bold tabular-nums text-white">
                  {unlockedCount}/8
                </span>
              </button>

              <button
                type="button"
                data-testid="subtopics-shortcut-button"
                onClick={() => {
                  closeAllLabModals();
                  setIsHomeOpen(true);
                  if (studentSession) {
                    void refreshRuleStatus();
                  }
                }}
                className="flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#2f80ed] hover:bg-[#226cd1] text-white text-xs sm:text-sm font-bold border border-white/60 shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#ffd45e] shrink-0" />
                <span>Home</span>
              </button>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {studentSession ? (
                <>
                  <div
                    data-testid="student-session-badge"
                    className="flex items-center gap-2 min-h-[44px] max-w-[min(70vw,520px)] px-3 py-2 rounded-lg bg-[#0f172a]/90 text-white text-xs sm:text-sm font-semibold border border-emerald-400/40 shadow-md"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="truncate">
                      {formatCornerBadge(studentSession.section, studentSession.name)}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="student-signout-button"
                    onClick={handleSignOut}
                    className="flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-[#0f172a]/90 hover:bg-rose-950 text-rose-200 text-xs sm:text-sm font-semibold border border-rose-400/40 shadow-md transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-testid="lab-signin-button"
                  onClick={() => setIsSignInOpen(true)}
                  className="flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white/95 hover:bg-white text-slate-900 text-xs sm:text-sm font-semibold border border-slate-300 shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-sky-600" />
                  <span>Student Sign In</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg bg-[#0f172a]/90 hover:bg-[#0f172a] text-white text-xs sm:text-sm font-medium border border-white/25 shadow-md transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {statusErrorBanner && (
            <div
              role="alert"
              className="absolute top-20 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-lg bg-rose-950/95 border border-rose-500/60 text-rose-100 text-xs sm:text-sm shadow-lg"
            >
              {statusErrorBanner}
            </div>
          )}

          <p
            aria-live="polite"
            className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#0f172a]/75 text-slate-100 text-xs font-medium tracking-wide border border-white/15 text-center transition-opacity duration-300 max-w-[calc(100vw-2rem)] ${
              hasInteracted ? 'opacity-70' : 'opacity-100'
            }`}
          >
            Drag to look around · Tap rules or open Menu for all features
          </p>
        </>
      )}

      {/* Session / Blocked sign-out alert */}
      {!studentSession && signOutReason && (
        <div
          role="alert"
          data-testid="signout-reason-banner"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-30 max-w-md w-[calc(100vw-2rem)] flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs sm:text-sm shadow-xl"
        >
          <span>{signOutReason}</span>
          <button
            type="button"
            aria-label="Dismiss sign-in alert"
            onClick={() => setSignOutReason(null)}
            className="p-1 rounded hover:bg-rose-100 text-rose-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Light-Theme Chemical Nomenclature Homepage */}
      <HomeScreen
        open={isHomeOpen}
        section={studentSession?.section ?? null}
        studentName={studentSession?.name ?? null}
        ruleStatusMap={ruleStatusMap}
        isDownloadingOffline={isDownloadingOffline}
        offlineStatus={offlineStatus}
        onEnterLab={handleEnterLabFromHome}
        onEnterSubtopicInLab={handleEnterSubtopicFromHome}
        onOpenSignIn={() => setIsSignInOpen(true)}
        onOpenSetupGuide={() => setIsSetupGuideOpen(true)}
        onOpenVariableMetalGuide={() => {
          setVariableMetalGuideRuleContext(3);
          setIsVariableMetalGuideOpen(true);
        }}
        onOpenRealLifeCases={(tab = 'cases') => {
          setRealLifeCasesState({ open: true, tab, ruleId: null });
        }}
        onOpenVideoLessons={(ruleId) => handleOpenVideoLessons(ruleId)}
        onDownloadOffline={handleDownloadOffline}
        onSignOut={handleSignOut}
      />

      {/* Video-Game-Style Glitch/Portal Transition to the 3D Virtual Lab */}
      <LabPortalTransition
        active={portalTransition.active}
        targetLabel={portalTransition.targetLabel}
        onRevealLab={handleRevealLabFromPortal}
        onComplete={handleCompletePortalTransition}
      />

      {/* Light Student Sign-In Modal */}
      <StartScreen
        open={isSignInOpen}
        isDownloadingOffline={isDownloadingOffline}
        offlineStatus={offlineStatus}
        onSignedIn={handleSignedIn}
        onOpenDeploymentGuide={() => setIsSetupGuideOpen(true)}
        onDownloadOffline={handleDownloadOffline}
        onClose={() => setIsSignInOpen(false)}
      />

      {/* Hamburger Navigation Drawer */}
      {!isHomeOpen && (
        <NavigationDrawer
          open={isMenuOpen}
          activeRuleId={activeRuleId}
          section={studentSession?.section ?? 'Guest'}
          studentName={studentSession?.name ?? 'Visitor'}
          ruleStatusMap={ruleStatusMap}
          isFullscreen={isFullscreen}
          isDownloadingOffline={isDownloadingOffline}
          offlineStatus={offlineStatus}
          onClose={() => setIsMenuOpen(false)}
          onOpenHome={() => {
            closeAllLabModals();
            setIsHomeOpen(true);
            if (studentSession) {
              void refreshRuleStatus();
            }
          }}
          onOpenAllFeatures={handleOpenAllFeatures}
          onOpenDrNomen={handleOpenDrNomen}
          onOpenPeriodicTable={handleOpenPeriodicTable}
          onOpenWhiteboard={handleOpenWhiteboard}
          onOpenAssessmentTable={() => void handleOpenAssessmentTable()}
          onOpenDeploymentGuide={() => {
            setIsMenuOpen(false);
            setIsSetupGuideOpen(true);
          }}
          onSignOut={() => {
            if (studentSession) {
              handleSignOut();
            } else {
              setIsMenuOpen(false);
              setIsSignInOpen(true);
            }
          }}
          onDownloadOffline={handleDownloadOffline}
          onSelectRule={(id) => void handleSelectRule(id)}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {/* Side Table Rule Study Book modal (unlocked rules only) */}
      <RuleModal
        rule={activeRule}
        ruleStatusMap={ruleStatusMap}
        submittedRuleMap={submittedRuleMap}
        lockedRuleMap={lockedRuleMap}
        onOpenAssessmentTable={(ruleId) => void handleOpenAssessmentTable(ruleId)}
        onOpenVariableMetalGuide={(ruleId) => {
          setVariableMetalGuideRuleContext(ruleId);
          setIsVariableMetalGuideOpen(true);
        }}
        onOpenRealLifeCases={(tab = 'cases', ruleId) => {
          setRealLifeCasesState({ open: true, tab, ruleId: ruleId ?? null });
        }}
        onOpenVideoLessons={(ruleId) => handleOpenVideoLessons(ruleId)}
        onClose={() => setActiveRuleId(null)}
        onSelectRule={(id) => void handleSelectRule(id)}
      />

      {/* Separate Back Assessment Table modal (Rules 1-8 server-graded quizzes) */}
      <AssessmentTableModal
        open={isAssessmentTableOpen}
        initialRuleId={assessmentInitialRuleId}
        studentSession={studentSession}
        ruleStatusMap={ruleStatusMap}
        serverClockOffsetMs={serverClockOffsetMs}
        onSubmitAssessment={handleSubmitAssessment}
        onSelectRuleTab={(rid) => void refreshRuleStatus(undefined, rid)}
        onCountdownElapsed={() => void refreshRuleStatus()}
        onClose={() => setIsAssessmentTableOpen(false)}
      />

      {/* Code.gs & Google Sheet Control Center Setup Guide Modal */}
      <SetupGuideModal
        open={isSetupGuideOpen}
        isDownloadingOffline={isDownloadingOffline}
        onDownloadOffline={handleDownloadOffline}
        onClose={() => setIsSetupGuideOpen(false)}
      />

      {/* Interactive Whiteboard Element Combiner modal */}
      <WhiteboardModal
        open={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        onUpdateWhiteboard={handleUpdateWhiteboard}
      />

      {/* Ask Dr. Nomen Teacher Q&A modal */}
      <DrNomenModal
        open={isDrNomenOpen}
        onClose={() => setIsDrNomenOpen(false)}
        onOpenRule={(id) => void handleSelectRule(id)}
        onOpenPeriodicTable={handleOpenPeriodicTable}
      />

      {/* Modern Periodic Table & Polyatomic Compounds modal */}
      <PeriodicTableModal
        open={isPeriodicTableOpen}
        onClose={() => setIsPeriodicTableOpen(false)}
      />

      {/* All Chemistry Lab Features Directory modal */}
      <LabFeaturesModal
        open={isAllFeaturesOpen}
        ruleStatusMap={ruleStatusMap}
        onClose={() => setIsAllFeaturesOpen(false)}
        onOpenDrNomen={handleOpenDrNomen}
        onOpenPeriodicTable={handleOpenPeriodicTable}
        onOpenWhiteboard={handleOpenWhiteboard}
        onOpenAssessmentTable={(ruleId) => void handleOpenAssessmentTable(ruleId)}
        onOpenSetupGuide={() => {
          setIsAllFeaturesOpen(false);
          setIsSetupGuideOpen(true);
        }}
        onOpenVariableMetalGuide={() => {
          setVariableMetalGuideRuleContext(3);
          setIsVariableMetalGuideOpen(true);
        }}
        onOpenRealLifeCases={(tab = 'cases') => {
          setRealLifeCasesState({ open: true, tab, ruleId: null });
        }}
        onSelectRule={(id) => void handleSelectRule(id)}
      />

      {/* Light-themed Variable Metal Dual Nomenclature Guide pop-out modal */}
      <VariableMetalGuideModal
        open={isVariableMetalGuideOpen}
        defaultRuleContext={variableMetalGuideRuleContext}
        onClose={() => setIsVariableMetalGuideOpen(false)}
      />

      {/* Light-themed Real-Life Cases & Water Purification Enrichment modal */}
      <RealLifeCasesModal
        open={realLifeCasesState.open}
        initialTab={realLifeCasesState.tab}
        highlightRuleId={realLifeCasesState.ruleId}
        onClose={() => setRealLifeCasesState((prev) => ({ ...prev, open: false }))}
      />

      {/* Light-themed Dr. Nomen's Video Lessons Player (no server tracking) */}
      <VideoLessonsModal
        open={videoLessonsState.open}
        initialRuleId={videoLessonsState.ruleId}
        lockedRuleMap={lockedRuleMap}
        onClose={() => setVideoLessonsState((prev) => ({ ...prev, open: false }))}
        onOpenRuleLesson={(rid) => void handleSelectRule(rid)}
      />

      {/* Locked Rule Dialog — reveals NO rule content */}
      {lockedDialogRuleId !== null && (() => {
        const lockedItem = ruleStatusMap[lockedDialogRuleId];
        const isNextDayWait = lockedItem?.status === 'locked-next-day';
        const lockReason = lockedItem?.lockReason || 'Locked by your teacher.';

        return (
          <div
            role="presentation"
            onClick={() => setLockedDialogRuleId(null)}
            data-testid="locked-rule-backdrop"
            className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="locked-rule-title"
              data-testid="locked-rule-dialog"
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-2xl bg-[#0f172a] border text-slate-100 shadow-2xl p-6 text-center space-y-4 ${
                isNextDayWait ? 'border-amber-500/50' : 'border-rose-500/45'
              }`}
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setLockedDialogRuleId(null)}
                  aria-label="Close locked rule notice"
                  className="flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`inline-flex items-center justify-center w-12 h-12 rounded-xl border mx-auto ${
                  isNextDayWait
                    ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                    : 'bg-rose-950 text-rose-300 border-rose-500/40'
                }`}
              >
                {isNextDayWait ? <Clock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>

              <h2 id="locked-rule-title" className="text-base sm:text-lg font-semibold text-white">
                {lockReason}
              </h2>

              {isNextDayWait && lockedCountdownText && (
                <p
                  data-testid="locked-rule-countdown"
                  className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
                >
                  Unlocks in: {lockedCountdownText}
                </p>
              )}

              <button
                type="button"
                onClick={() => setLockedDialogRuleId(null)}
                className="w-full px-4 py-2.5 min-h-[44px] rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-200 border border-slate-600/80 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        );
      })()}
    </main>
  );
}
