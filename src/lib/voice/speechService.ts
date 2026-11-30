import type { LanguageCode, SpeechErrorCode } from '@/types/kaamhisaab';

const BCP47_LANGUAGE_MAP: Record<LanguageCode, string> = {
  or: 'or-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
  message?: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function getBcp47Language(language: LanguageCode): string {
  return BCP47_LANGUAGE_MAP[language] ?? 'en-IN';
}

export function isRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function classifySpeechError(rawError?: string): SpeechErrorCode {
  switch (rawError) {
    case 'not-allowed':
    case 'permission-denied':
      return 'permission-denied';
    case 'service-not-allowed':
      return 'service-not-allowed';
    case 'language-not-supported':
      return 'language-not-supported';
    case 'no-speech':
      return 'no-speech';
    case 'audio-capture':
      return 'audio-capture';
    case 'network':
      return 'network';
    case 'aborted':
      return 'aborted';
    case 'not-supported':
      return 'not-supported';
    default:
      return 'unknown';
  }
}

export interface SpeechRecognitionCallbacks {
  language: LanguageCode;
  continuous?: boolean;
  interimResults?: boolean;
  onStart?: () => void;
  onResult: (payload: { interimTranscript: string; finalTranscript: string }) => void;
  onError: (code: SpeechErrorCode, rawMessage?: string) => void;
  onEnd?: () => void;
}

export interface SpeechRecognitionSession {
  start: () => boolean;
  stop: () => void;
  abort: () => void;
}

/**
 * Creates a real Web Speech API recognition session.
 * Never fakes speech recognition: if unsupported, invokes `onError('not-supported')`.
 */
export function createSpeechRecognitionSession(
  callbacks: SpeechRecognitionCallbacks,
): SpeechRecognitionSession {
  let recognition: SpeechRecognitionInstanceLike | null = null;
  let accumulatedFinal = '';

  const start = (): boolean => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      callbacks.onError(
        'not-supported',
        'SpeechRecognition API is not supported in this browser.',
      );
      return false;
    }

    try {
      accumulatedFinal = '';
      recognition = new RecognitionCtor();
      recognition.lang = getBcp47Language(callbacks.language);
      recognition.interimResults = callbacks.interimResults ?? true;
      recognition.continuous = callbacks.continuous ?? false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        callbacks.onStart?.();
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const transcript = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += transcript;
          } else {
            interim += transcript;
          }
        }

        if (finalChunk) {
          accumulatedFinal = `${accumulatedFinal} ${finalChunk}`.trim();
        }

        callbacks.onResult({
          interimTranscript: interim.trim(),
          finalTranscript: accumulatedFinal,
        });
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        const code = classifySpeechError(event.error);
        callbacks.onError(code, event.message ?? event.error);
      };

      recognition.onend = () => {
        callbacks.onEnd?.();
      };

      recognition.start();
      return true;
    } catch (error) {
      const errName =
        error instanceof Error ? error.name : undefined;
      const errMsg = error instanceof Error ? error.message : String(error);
      if (errName === 'NotAllowedError' || errName === 'SecurityError') {
        callbacks.onError('permission-denied', errMsg);
      } else if (errName === 'LanguageNotSupportedError') {
        callbacks.onError('language-not-supported', errMsg);
      } else {
        callbacks.onError('unknown', errMsg);
      }
      return false;
    }
  };

  const stop = (): void => {
    try {
      recognition?.stop();
    } catch {
      // Ignore stop errors if recognition is already ended.
    }
  };

  const abort = (): void => {
    try {
      recognition?.abort();
    } catch {
      // Ignore abort errors if recognition is already ended.
    }
  };

  return { start, stop, abort };
}

export function pickVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  language: LanguageCode,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) return undefined;
  const targetBcp47 = getBcp47Language(language).toLowerCase();
  const baseLang = language.toLowerCase();

  const exact = voices.find((v) => v.lang.toLowerCase() === targetBcp47);
  if (exact) return exact;

  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  if (prefix) return prefix;

  // Fallback for Odia if OS lacks an Odia voice: prefer an Indian English or Hindi voice if present
  if (language === 'or') {
    const indianFallback = voices.find((v) =>
      v.lang.toLowerCase().endsWith('-in'),
    );
    if (indianFallback) return indianFallback;
  }

  return undefined;
}

export interface SpeakTextOptions {
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/**
 * Speaks `text` via `window.speechSynthesis`, selecting an appropriate
 * `or-IN` / `hi-IN` / `en-IN` voice if installed and degrading gracefully
 * without throwing if the OS lacks a matching voice or speechSynthesis.
 */
export function speakText(
  text: string,
  language: LanguageCode,
  options?: SpeakTextOptions,
): boolean {
  const trimmed = text.trim();
  if (!trimmed || !isSynthesisSupported()) {
    options?.onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new window.SpeechSynthesisUtterance(trimmed);
    utterance.lang = getBcp47Language(language);
    utterance.rate = options?.rate ?? 0.95;
    utterance.pitch = options?.pitch ?? 1;

    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const selectedVoice = pickVoiceForLanguage(voices, language);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      options?.onStart?.();
    };
    utterance.onend = () => {
      options?.onEnd?.();
    };
    utterance.onerror = () => {
      options?.onError?.();
      options?.onEnd?.();
    };

    synth.speak(utterance);
    return true;
  } catch {
    options?.onError?.();
    options?.onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (!isSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancellation errors in restricted environments.
  }
}
