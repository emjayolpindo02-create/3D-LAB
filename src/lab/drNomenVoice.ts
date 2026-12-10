export type VoiceSpeedPreset = 'slow' | 'normal' | 'fast';

export interface VoicePreferences {
  muted: boolean;
  speed: VoiceSpeedPreset;
}

export interface SelectedVoiceResult {
  voice: SpeechSynthesisVoice | null;
  usedFallbackVoice: boolean;
  pitch: number;
  baseRate: number;
  reason: string;
}

/**
 * Optional recorded audio URLs per subtopic (one URL per step index).
 * Leave arrays empty to use the browser's built-in male Web Speech API voice.
 */
export const NOMEN_AUDIO: Record<
  'sub1' | 'sub2' | 'sub3' | 'sub4' | 'sub5' | 'sub6' | 'sub7' | 'sub8',
  string[]
> = {
  sub1: [],
  sub2: [],
  sub3: [],
  sub4: [],
  sub5: [],
  sub6: [],
  sub7: [],
  sub8: [],
};

export const MALE_VOICE_NAME_HINTS = [
  'Male',
  'David',
  'Mark',
  'Guy',
  'Ryan',
  'Christopher',
  'Eric',
  'George',
  'James',
  'Daniel',
  'Alex',
  'Fred',
];

export const FEMALE_VOICE_AVOID_HINTS = [
  'Female',
  'Zira',
  'Hazel',
  'Susan',
  'Samantha',
  'Karen',
  'Aria',
  'Jenny',
  'Moira',
];

const VOICE_PREFS_SESSION_KEY = 'ilab_dr_nomen_voice_prefs_v1';

export function loadVoicePreferences(): VoicePreferences {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return { muted: false, speed: 'normal' };
    }
    const raw = window.sessionStorage.getItem(VOICE_PREFS_SESSION_KEY);
    if (!raw) return { muted: false, speed: 'normal' };
    const parsed = JSON.parse(raw) as Partial<VoicePreferences>;
    const speed: VoiceSpeedPreset =
      parsed.speed === 'slow' || parsed.speed === 'fast' || parsed.speed === 'normal'
        ? parsed.speed
        : 'normal';
    return {
      muted: Boolean(parsed.muted),
      speed,
    };
  } catch {
    return { muted: false, speed: 'normal' };
  }
}

export function saveVoicePreferences(prefs: VoicePreferences): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(VOICE_PREFS_SESSION_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export interface MinimalVoiceLike {
  name: string;
  lang: string;
}

export function selectMaleEnglishVoice<T extends MinimalVoiceLike>(
  voices: T[],
): {
  voice: T | null;
  usedFallbackVoice: boolean;
  pitch: number;
  baseRate: number;
  reason: string;
} {
  const englishVoices = voices.filter((v) => /^en(?:[-_]|$)/i.test(v.lang));
  const candidates = englishVoices.length > 0 ? englishVoices : voices;

  const isFemale = (name: string) =>
    FEMALE_VOICE_AVOID_HINTS.some((hint) => name.toLowerCase().includes(hint.toLowerCase()));
  const isMale = (name: string) =>
    MALE_VOICE_NAME_HINTS.some((hint) => name.toLowerCase().includes(hint.toLowerCase()));

  const preferredMale = candidates.find((v) => isMale(v.name) && !isFemale(v.name));
  if (preferredMale) {
    return {
      voice: preferredMale,
      usedFallbackVoice: false,
      pitch: 0.88,
      baseRate: 0.95,
      reason: `Matched male English voice "${preferredMale.name}"`,
    };
  }

  const nonFemaleEnglish = englishVoices.find((v) => !isFemale(v.name)) ?? englishVoices[0] ?? null;
  return {
    voice: nonFemaleEnglish,
    usedFallbackVoice: true,
    pitch: 0.7,
    baseRate: 0.92,
    reason: nonFemaleEnglish
      ? `No explicit male voice found; using deeper fallback pitch (0.7) on "${nonFemaleEnglish.name}"`
      : 'No Web Speech voices available; using default deeper fallback pitch (0.7)',
  };
}

export function speedPresetToMultiplier(speed: VoiceSpeedPreset): number {
  return speed === 'slow' ? 0.8 : speed === 'fast' ? 1.24 : 1;
}

export function computeEffectiveRate(
  baseRate: number,
  speed: VoiceSpeedPreset,
  rateMultiplier?: number,
): number {
  const factor = typeof rateMultiplier === 'number' ? rateMultiplier : speedPresetToMultiplier(speed);
  return Number(Math.max(0.55, Math.min(1.75, baseRate * factor)).toFixed(2));
}

export function computeWordsPerSecondDurationMs(
  text: string,
  rateMultiplier = 1,
  wordsPerSec = 2.5,
): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const safeMult = Math.max(0.5, rateMultiplier);
  const ms = Math.round((Math.max(1, words) / wordsPerSec) * 1000 / safeMult);
  return Math.max(2400, ms);
}

const DIGIT_WORDS: Record<string, string> = {
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
};

const ROMAN_WORDS: Record<string, string> = {
  I: 'one',
  II: 'two',
  III: 'three',
  IV: 'four',
  V: 'five',
  VI: 'six',
};

const KNOWN_MULTI_ELEMENT_FORMULAS = new Set([
  'HCl',
  'HBr',
  'HI',
  'HF',
  'NaF',
  'NaCl',
  'NaBr',
  'KCl',
  'ZnS',
  'CuO',
  'CuCl',
  'FeS',
  'FeO',
  'HgO',
  'CaO',
  'CO',
  'MnO',
  'MnS',
  'PbS',
  'LiI',
  'NaH',
  'BaO',
  'AlN',
  'LiOH',
  'NO',
]);

function speakDigits(numStr: string): string {
  if (DIGIT_WORDS[numStr]) return DIGIT_WORDS[numStr];
  return numStr
    .split('')
    .map((d) => DIGIT_WORDS[d] ?? d)
    .join(' ');
}

function speakElementSymbol(sym: string): string {
  if (sym.length === 1) return sym;
  return sym.toUpperCase().split('').join(' ');
}

function speakChemicalFormulaToken(token: string): string {
  let clean = token.trim();
  let chargePhrase = '';

  const caretCharge = clean.match(/\^(\d*)([+-])$/);
  if (caretCharge) {
    const mag = caretCharge[1] ? `${speakDigits(caretCharge[1])} ` : '';
    chargePhrase = ` ${mag}${caretCharge[2] === '+' ? 'plus' : 'minus'}`;
    clean = clean.slice(0, caretCharge.index);
  } else {
    const trailingCharge = clean.match(/^(.+?)(\d+)([+-])$/);
    if (trailingCharge) {
      clean = trailingCharge[1];
      chargePhrase = ` ${speakDigits(trailingCharge[2])} ${trailingCharge[3] === '+' ? 'plus' : 'minus'}`;
    } else if (/[+-]$/.test(clean) && clean.length >= 2) {
      const sign = clean.slice(-1);
      clean = clean.slice(0, -1);
      chargePhrase = ` ${sign === '+' ? 'plus' : 'minus'}`;
    }
  }

  // Walk character by character for chemical elements and subscript numbers
  const parts: string[] = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    if (ch === '(' || ch === ')') {
      i++;
      continue;
    }
    if (/[A-Z]/.test(ch)) {
      let sym = ch;
      if (i + 1 < clean.length && /[a-z]/.test(clean[i + 1])) {
        sym += clean[i + 1];
        i += 2;
      } else {
        i += 1;
      }
      parts.push(speakElementSymbol(sym));
      continue;
    }
    if (/\d/.test(ch)) {
      let digits = '';
      while (i < clean.length && /\d/.test(clean[i])) {
        digits += clean[i];
        i++;
      }
      parts.push(speakDigits(digits));
      continue;
    }
    i++;
  }

  return `${parts.join(' ')}${chargePhrase}`.trim();
}

function isChemicalTokenCandidate(tok: string): boolean {
  if (!tok) return false;
  if (/^(?:A|I|In|As|At|No|On|To|So|Or|Of|By|Be|He|Me|We|Is|It|Do|Go|If|Up|Us|My)$/.test(tok)) {
    return false;
  }
  if (!/^(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+(?:\^\d*[+-]|\d*[+-])?$/.test(tok)) {
    return false;
  }
  if (/[0-9^+-]|\(/.test(tok)) {
    return true;
  }
  return KNOWN_MULTI_ELEMENT_FORMULAS.has(tok);
}

/**
 * Converts chemistry formulas, Roman numerals, and symbols into clear speakable English text.
 * Examples:
 *  - "H2O" -> "H two O"
 *  - "Fe2O3" -> "F E two O three"
 *  - "iron (III) oxide" -> "iron three oxide"
 *  - "Ca2O2 → CaO" -> "C A two O two gives C A O"
 */
export function toSpeakableChemistryText(raw: string): string {
  let text = raw
    // Convert subscript/superscript unicode digits if present
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/⁰/g, '0')
    .replace(/¹/g, '1')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/⁴/g, '4')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/−/g, '-');

  // Arrows become "gives"
  text = text.replace(/\s*(?:→|->|=>)\s*/g, ' gives ');

  // Roman numerals in parentheses such as (III) become "three"
  text = text.replace(/\(\s*(VI|IV|V|III|II|I)\s*\)/g, (_, rn: string) => {
    return ROMAN_WORDS[rn] ?? rn;
  });

  // Clean standalone spaced charges like "PO4 3-" or "Mg2+" or "2+" / "3-"
  text = text.replace(/\b([A-Za-z0-9()]+)\s+(\d+[+-])(?=\s|[.,;:?!)]|$)/g, (_, base: string, chg: string) => {
    if (isChemicalTokenCandidate(base)) {
      return `${speakChemicalFormulaToken(base)} ${speakDigits(chg.slice(0, -1))} ${chg.endsWith('+') ? 'plus' : 'minus'}`;
    }
    return `${base} ${chg}`;
  });

  // Replace standalone signed charges like "(+2)" or "2+" or "6-"
  text = text.replace(/\(?\s*([+-])(\d+)\s*\)?/g, (_, sign: string, num: string) => {
    return ` ${sign === '+' ? 'plus' : 'minus'} ${speakDigits(num)} `;
  });

  // Replace chemical formula tokens (including parentheses like Mg3(PO4)2, Ca(NO3)2, Al2(SO4)3)
  text = text.replace(
    /\b(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+(?:\^\d*[+-]|\d*[+-])?(?=\s|[.,;:?!)]|$)/g,
    (match) => {
      if (isChemicalTokenCandidate(match)) {
        return speakChemicalFormulaToken(match);
      }
      return match;
    },
  );

  // Suffix hints spoken cleanly
  text = text
    .replace(/"-ide"/g, 'ide')
    .replace(/"-ous"/g, 'ous')
    .replace(/"-ic"/g, 'ic')
    .replace(/"-ite"/g, 'ite')
    .replace(/"-ate"/g, 'ate')
    .replace(/"-ous\s*\/\s*-ic"/gi, 'ous or ic')
    .replace(/-ous\s*\/\s*-ic/gi, 'ous or ic')
    .replace(/\bhydro-/gi, 'hydro ')
    .replace(/\b-ide\b/gi, 'ide')
    .replace(/\b-ous\b/gi, 'ous')
    .replace(/\b-ic\b/gi, 'ic')
    .replace(/\b-ite\b/gi, 'ite')
    .replace(/\b-ate\b/gi, 'ate');

  return text.replace(/\s+/g, ' ').trim();
}

export function splitIntoSentences(text: string): string[] {
  const matches = text.match(/[^.!?]+[.!?]*/g);
  if (!matches) return text.trim() ? [text.trim()] : [];
  return matches.map((s) => s.trim()).filter(Boolean);
}

export function getOptionalRecordedAudioUrl(ruleId: number, stepIndex: number): string | null {
  const key = `sub${ruleId}` as keyof typeof NOMEN_AUDIO;
  const list = NOMEN_AUDIO[key];
  if (!Array.isArray(list)) return null;
  const url = list[stepIndex];
  return typeof url === 'string' && url.trim().length > 0 ? url.trim() : null;
}

export interface SpeechControllerCallbacks {
  onStart?: () => void;
  onWordBoundary?: (charIndex: number, charLength: number) => void;
  onSentenceIndex?: (index: number) => void;
  onEnd?: () => void;
}

let activeAudioEl: HTMLAudioElement | null = null;
let fallbackIntervalIds: number[] = [];
let cachedVoiceInfo: SelectedVoiceResult | null = null;
let voiceWarningLogged = false;

export function stopDrNomenSpeech(): void {
  for (const id of fallbackIntervalIds) {
    window.clearTimeout(id);
  }
  fallbackIntervalIds = [];
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
}

export function pauseOrResumeDrNomenSpeech(shouldPause: boolean): void {
  if (activeAudioEl) {
    if (shouldPause) activeAudioEl.pause();
    else void activeAudioEl.play();
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (shouldPause) window.speechSynthesis.pause();
      else window.speechSynthesis.resume();
    } catch {
      // Ignore pause/resume errors
    }
  }
}

export function initDrNomenVoiceListener(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const refresh = () => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return;
    const result = selectMaleEnglishVoice(voices);
    cachedVoiceInfo = result;
    if (result.usedFallbackVoice && !voiceWarningLogged) {
      voiceWarningLogged = true;
      console.info(`[Dr. Nomen Voice] Fallback voice flag active: ${result.reason}`);
    }
  };
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
}

function scheduleTimedSentenceProgress(
  displayOrSpeakText: string,
  speakableText: string,
  rateMultiplier: number,
  callbacks: SpeechControllerCallbacks,
): void {
  callbacks.onStart?.();
  const sentences = splitIntoSentences(displayOrSpeakText);
  const totalMs = computeWordsPerSecondDurationMs(speakableText, rateMultiplier, 2.5);
  const wordCounts = sentences.map((s) => Math.max(1, s.trim().split(/\s+/).filter(Boolean).length));
  const totalWords = Math.max(1, wordCounts.reduce((sum, n) => sum + n, 0));

  let elapsedMs = 0;
  sentences.forEach((_, idx) => {
    const startAt = elapsedMs;
    const t = window.setTimeout(() => {
      callbacks.onSentenceIndex?.(idx);
    }, startAt);
    fallbackIntervalIds.push(t);
    elapsedMs += Math.round((wordCounts[idx] / totalWords) * totalMs);
  });

  const endTimer = window.setTimeout(() => {
    callbacks.onEnd?.();
  }, totalMs);
  fallbackIntervalIds.push(endTimer);
}

export function speakAsDrNomen(
  displayOrSpeakText: string,
  options: {
    speed: VoiceSpeedPreset;
    rateMultiplier?: number;
    muted: boolean;
    recordedAudioUrl?: string | null;
    isAlreadySpeakable?: boolean;
  } & SpeechControllerCallbacks,
): void {
  stopDrNomenSpeech();
  const speakableText = options.isAlreadySpeakable
    ? displayOrSpeakText
    : toSpeakableChemistryText(displayOrSpeakText);

  if (!speakableText) {
    options.onEnd?.();
    return;
  }

  const rateMultiplier =
    typeof options.rateMultiplier === 'number'
      ? options.rateMultiplier
      : speedPresetToMultiplier(options.speed);

  if (options.muted) {
    // Drive sentence-by-sentence captions visually at ~2.5 words/sec when muted
    scheduleTimedSentenceProgress(displayOrSpeakText, speakableText, rateMultiplier, options);
    return;
  }

  // Optional recorded audio overrides browser Web Speech API when configured
  if (options.recordedAudioUrl) {
    try {
      const audio = new Audio(options.recordedAudioUrl);
      activeAudioEl = audio;
      audio.playbackRate = Math.max(0.55, Math.min(1.75, rateMultiplier));
      const sentences = splitIntoSentences(displayOrSpeakText);
      audio.onplay = () => {
        options.onStart?.();
        options.onSentenceIndex?.(0);
      };
      audio.ontimeupdate = () => {
        if (!audio.duration || sentences.length <= 1) return;
        const idx = Math.min(
          sentences.length - 1,
          Math.floor((audio.currentTime / audio.duration) * sentences.length),
        );
        options.onSentenceIndex?.(idx);
      };
      audio.onended = () => {
        activeAudioEl = null;
        options.onEnd?.();
      };
      audio.onerror = () => {
        activeAudioEl = null;
        // Fall back to Web Speech API if custom audio URL failed
        speakAsDrNomen(displayOrSpeakText, { ...options, recordedAudioUrl: null });
      };
      void audio.play();
      return;
    } catch {
      // Fall through to speechSynthesis
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    scheduleTimedSentenceProgress(displayOrSpeakText, speakableText, rateMultiplier, options);
    return;
  }

  try {
    const voices = window.speechSynthesis.getVoices();
    const chosen =
      voices.length > 0
        ? selectMaleEnglishVoice(voices)
        : cachedVoiceInfo ?? {
            voice: null,
            usedFallbackVoice: true,
            pitch: 0.7,
            baseRate: 0.92,
            reason: 'Fallback deeper voice (voices pending)',
          };
    if (chosen.usedFallbackVoice && !voiceWarningLogged) {
      voiceWarningLogged = true;
      console.info(`[Dr. Nomen Voice] Fallback voice flag active: ${chosen.reason}`);
    }

    const utterance = new SpeechSynthesisUtterance(speakableText);
    if (chosen.voice) {
      utterance.voice = chosen.voice;
    }
    utterance.lang = chosen.voice?.lang || 'en-US';
    utterance.pitch = chosen.pitch;
    utterance.rate = computeEffectiveRate(chosen.baseRate, options.speed, options.rateMultiplier);
    utterance.volume = 1;

    let gotBoundary = false;
    let started = false;
    const sentences = splitIntoSentences(displayOrSpeakText);
    const totalMs = computeWordsPerSecondDurationMs(speakableText, rateMultiplier, 2.5);
    const wordCounts = sentences.map((s) =>
      Math.max(1, s.trim().split(/\s+/).filter(Boolean).length),
    );
    const totalWords = Math.max(1, wordCounts.reduce((sum, n) => sum + n, 0));

    utterance.onstart = () => {
      started = true;
      options.onStart?.();
      options.onSentenceIndex?.(0);
      let elapsedMs = 0;
      sentences.forEach((_, idx) => {
        const startAt = elapsedMs;
        elapsedMs += Math.round((wordCounts[idx] / totalWords) * totalMs);
        if (idx === 0) return;
        const t = window.setTimeout(() => {
          if (!gotBoundary) {
            options.onSentenceIndex?.(idx);
          }
        }, startAt);
        fallbackIntervalIds.push(t);
      });
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      gotBoundary = true;
      options.onWordBoundary?.(event.charIndex ?? 0, event.charLength ?? 4);
    };

    utterance.onend = () => {
      for (const id of fallbackIntervalIds) window.clearTimeout(id);
      fallbackIntervalIds = [];
      options.onEnd?.();
    };

    utterance.onerror = () => {
      for (const id of fallbackIntervalIds) window.clearTimeout(id);
      fallbackIntervalIds = [];
      if (!started) {
        // Headless or speech-blocked environments: smoothly run timed caption progression
        scheduleTimedSentenceProgress(displayOrSpeakText, speakableText, rateMultiplier, options);
      } else {
        options.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    scheduleTimedSentenceProgress(displayOrSpeakText, speakableText, rateMultiplier, options);
  }
}
