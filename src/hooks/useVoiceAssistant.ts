import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatTemplate,
  getSpeechErrorMessage,
  getTranslations,
} from '@/lib/i18n/translations';
import { parseVoiceUtterance } from '@/lib/voice/nluParser';
import {
  createSpeechRecognitionSession,
  isRecognitionSupported,
  isSynthesisSupported,
  speakText,
  stopSpeaking,
  type SpeechRecognitionSession,
} from '@/lib/voice/speechService';
import type {
  BalanceSummary,
  Employer,
  FinancialTransaction,
  LanguageCode,
  SpeechErrorCode,
  VoiceConversationTurn,
  VoiceIntent,
  VoiceParseResult,
  WorkRecord,
} from '@/types/kaamhisaab';

export type VoiceAssistantStatus =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'confirming'
  | 'error';

export interface VoiceSavePayload {
  intent: VoiceIntent;
  workRecord?: Omit<WorkRecord, 'id' | 'createdAt' | 'updatedAt'>;
  transaction?: Omit<FinancialTransaction, 'id' | 'createdAt' | 'updatedAt'>;
  parseResult: VoiceParseResult;
}

export interface UseVoiceAssistantOptions {
  language: LanguageCode;
  defaultDailyWage: number;
  defaultOvertimeRate: number;
  employers: Employer[];
  todayIso?: string;
  balanceSummary?: BalanceSummary;
  onBalanceQuery?: (result: VoiceParseResult) => string;
  autoSpeakResponses?: boolean;
}

export type DraftFieldName =
  | 'date'
  | 'employerId'
  | 'employerName'
  | 'hoursWorked'
  | 'dailyWage'
  | 'overtimeHours'
  | 'overtimePay'
  | 'notes'
  | 'amount'
  | 'type'
  | 'description';

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createTurnId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `turn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function recomputeMissingFields(result: VoiceParseResult): string[] {
  if (result.intent === 'log_work' && result.workRecordDraft) {
    const d = result.workRecordDraft;
    const missing: string[] = [];
    if (!d.date) missing.push('date');
    const hours = Number(d.hoursWorked ?? 0);
    const otHours = Number(d.overtimeHours ?? 0);
    if (hours <= 0 && otHours <= 0) {
      missing.push('hoursWorked');
    }
    if (hours > 0 && (d.dailyWage === undefined || d.dailyWage === null || Number.isNaN(Number(d.dailyWage)))) {
      missing.push('dailyWage');
    }
    if (
      otHours > 0 &&
      hours <= 0 &&
      (d.overtimePay === undefined || d.overtimePay === null || Number.isNaN(Number(d.overtimePay)))
    ) {
      missing.push('overtimePay');
    }
    return missing;
  }

  if (
    (result.intent === 'log_payment' ||
      result.intent === 'log_advance' ||
      result.intent === 'log_adjustment') &&
    result.transactionDraft
  ) {
    const d = result.transactionDraft;
    const missing: string[] = [];
    if (!d.date) missing.push('date');
    if (d.amount === undefined || d.amount === null || Number(d.amount) <= 0 || Number.isNaN(Number(d.amount))) {
      missing.push('amount');
    }
    return missing;
  }

  return [];
}

export function useVoiceAssistant(options: UseVoiceAssistantOptions) {
  const {
    language,
    defaultDailyWage,
    defaultOvertimeRate,
    employers,
    todayIso,
    balanceSummary,
    onBalanceQuery,
    autoSpeakResponses = false,
  } = options;

  const [status, setStatus] = useState<VoiceAssistantStatus>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [editableTranscript, setEditableTranscript] = useState('');
  const [parseResult, setParseResult] = useState<VoiceParseResult | null>(null);
  const [conversationHistory, setConversationHistory] = useState<VoiceConversationTurn[]>([]);
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const sessionRef = useRef<SpeechRecognitionSession | null>(null);
  const hadErrorRef = useRef(false);
  const latestTranscriptRef = useRef('');

  const recognitionSupported = isRecognitionSupported();
  const synthesisSupported = isSynthesisSupported();

  const speak = useCallback(
    (text: string) => {
      if (!text.trim()) return false;
      return speakText(text, language, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [language],
  );

  const stopVoicePlayback = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const buildBalanceReply = useCallback(
    (result: VoiceParseResult): string => {
      if (onBalanceQuery) {
        return onBalanceQuery(result);
      }
      const t = getTranslations(language);
      if (!balanceSummary) {
        return result.summary;
      }
      return formatTemplate(t.voice.prompts.balanceReplyTemplate, {
        earnings: balanceSummary.totalEarnings,
        paid: balanceSummary.confirmedWagePayments,
        outstanding: balanceSummary.outstandingBalance,
        advances: balanceSummary.openAdvanceBalance,
      });
    },
    [balanceSummary, language, onBalanceQuery],
  );

  const submitTextTranscript = useCallback(
    (text: string): VoiceParseResult => {
      const trimmed = text.trim();
      setFinalTranscript(trimmed);
      setEditableTranscript(trimmed);
      setInterimTranscript('');
      setErrorCode(null);
      setErrorMessage(null);
      setStatus('processing');

      const effectiveToday = todayIso ?? getLocalTodayIso();
      const parsed = parseVoiceUtterance(trimmed, {
        language,
        todayIso: effectiveToday,
        defaultDailyWage,
        defaultOvertimeRate,
        employers,
      });

      if (!trimmed) {
        setParseResult(parsed);
        setErrorCode('no-speech');
        setErrorMessage(getSpeechErrorMessage(language, 'no-speech'));
        setStatus('error');
        return parsed;
      }

      const userTurn: VoiceConversationTurn = {
        id: createTurnId(),
        role: 'user',
        text: trimmed,
        language,
        timestamp: new Date().toISOString(),
      };

      let assistantText = parsed.confirmationPrompt ?? parsed.followUpQuestion ?? parsed.summary;
      if (parsed.intent === 'query_balance') {
        assistantText = buildBalanceReply(parsed);
      } else if (parsed.intent === 'unknown') {
        assistantText = parsed.followUpQuestion ?? parsed.ambiguousReason ?? parsed.summary;
      } else if (parsed.followUpQuestion) {
        assistantText = `${parsed.summary} — ${parsed.followUpQuestion}`;
      }

      const assistantTurn: VoiceConversationTurn = {
        id: createTurnId(),
        role: 'assistant',
        text: assistantText,
        language,
        timestamp: new Date().toISOString(),
        parseResult: parsed,
        confirmed: parsed.intent === 'query_balance' ? true : false,
      };

      setConversationHistory((prev) => [...prev, userTurn, assistantTurn]);
      setParseResult(parsed);

      if (parsed.needsConfirmation) {
        setStatus('confirming');
      } else {
        setStatus('idle');
      }

      if (autoSpeakResponses && assistantText) {
        speak(assistantText);
      }

      return parsed;
    },
    [
      autoSpeakResponses,
      buildBalanceReply,
      defaultDailyWage,
      defaultOvertimeRate,
      employers,
      language,
      speak,
      todayIso,
    ],
  );

  const startListening = useCallback(() => {
    stopVoicePlayback();
    setErrorCode(null);
    setErrorMessage(null);
    setInterimTranscript('');
    hadErrorRef.current = false;
    latestTranscriptRef.current = '';

    if (!isRecognitionSupported()) {
      const msg = getSpeechErrorMessage(language, 'not-supported');
      setErrorCode('not-supported');
      setErrorMessage(msg);
      setStatus('error');
      return false;
    }

    sessionRef.current?.abort();

    const session = createSpeechRecognitionSession({
      language,
      interimResults: true,
      continuous: false,
      onStart: () => {
        setStatus('listening');
      },
      onResult: ({ interimTranscript: interim, finalTranscript: final }) => {
        setInterimTranscript(interim);
        if (final) {
          setFinalTranscript(final);
          setEditableTranscript(final);
          latestTranscriptRef.current = final;
        } else if (interim) {
          setEditableTranscript(interim);
          latestTranscriptRef.current = interim;
        }
      },
      onError: (code) => {
        hadErrorRef.current = true;
        const msg = getSpeechErrorMessage(language, code);
        setErrorCode(code);
        setErrorMessage(msg);
        setStatus('error');
      },
      onEnd: () => {
        if (hadErrorRef.current) return;
        const captured = latestTranscriptRef.current.trim();
        if (captured) {
          submitTextTranscript(captured);
        } else {
          const msg = getSpeechErrorMessage(language, 'no-speech');
          setErrorCode('no-speech');
          setErrorMessage(msg);
          setStatus('error');
        }
      },
    });

    sessionRef.current = session;
    setStatus('listening');
    return session.start();
  }, [language, stopVoicePlayback, submitTextTranscript]);

  const stopListening = useCallback(() => {
    sessionRef.current?.stop();
  }, []);

  const updateDraftField = useCallback(
    (field: DraftFieldName, value: string | number | undefined) => {
      setParseResult((prev) => {
        if (!prev) return prev;
        const next: VoiceParseResult = {
          ...prev,
          workRecordDraft: prev.workRecordDraft ? { ...prev.workRecordDraft } : undefined,
          transactionDraft: prev.transactionDraft ? { ...prev.transactionDraft } : undefined,
        };

        if (next.intent === 'log_work' && next.workRecordDraft) {
          if (field === 'date' && typeof value === 'string') {
            next.workRecordDraft.date = value;
          } else if (field === 'employerId' && typeof value === 'string') {
            next.workRecordDraft.employerId = value;
            const matched = employers.find((e) => e.id === value);
            if (matched) {
              next.workRecordDraft.employerName = matched.name;
            }
          } else if (field === 'employerName' && typeof value === 'string') {
            next.workRecordDraft.employerName = value;
          } else if (field === 'hoursWorked') {
            next.workRecordDraft.hoursWorked = value === undefined ? undefined : Number(value);
          } else if (field === 'dailyWage') {
            next.workRecordDraft.dailyWage = value === undefined ? undefined : Number(value);
          } else if (field === 'overtimeHours') {
            next.workRecordDraft.overtimeHours = value === undefined ? undefined : Number(value);
          } else if (field === 'overtimePay') {
            next.workRecordDraft.overtimePay = value === undefined ? undefined : Number(value);
          } else if (field === 'notes' && typeof value === 'string') {
            next.workRecordDraft.notes = value;
          }
        } else if (next.transactionDraft) {
          if (field === 'date' && typeof value === 'string') {
            next.transactionDraft.date = value;
          } else if (field === 'employerId' && typeof value === 'string') {
            next.transactionDraft.employerId = value || undefined;
            const matched = employers.find((e) => e.id === value);
            next.transactionDraft.employerName = matched?.name;
          } else if (field === 'employerName' && typeof value === 'string') {
            next.transactionDraft.employerName = value;
          } else if (field === 'amount') {
            next.transactionDraft.amount = value === undefined ? undefined : Number(value);
          } else if (field === 'type' && typeof value === 'string') {
            next.transactionDraft.type = value as FinancialTransaction['type'];
          } else if (field === 'description' && typeof value === 'string') {
            next.transactionDraft.description = value;
          }
        }

        next.missingFields = recomputeMissingFields(next);
        return next;
      });
    },
    [employers],
  );

  const confirmDraft = useCallback(
    async (onSave: (payload: VoiceSavePayload) => void | Promise<void>): Promise<boolean> => {
      if (!parseResult || !parseResult.needsConfirmation) {
        return false;
      }

      const missing = recomputeMissingFields(parseResult);
      if (missing.length > 0) {
        setParseResult((prev) => (prev ? { ...prev, missingFields: missing } : prev));
        return false;
      }

      const t = getTranslations(language);

      try {
        if (parseResult.intent === 'log_work' && parseResult.workRecordDraft) {
          const d = parseResult.workRecordDraft;
          const fallbackEmployer = employers[0];
          const workRecord: Omit<WorkRecord, 'id' | 'createdAt' | 'updatedAt'> = {
            date: d.date ?? (todayIso ?? getLocalTodayIso()),
            employerId: d.employerId ?? fallbackEmployer?.id ?? 'emp-general',
            employerName: d.employerName ?? fallbackEmployer?.name ?? 'General Site',
            hoursWorked: Number(d.hoursWorked ?? 0),
            dailyWage: Number(d.dailyWage ?? 0),
            overtimeHours: Number(d.overtimeHours ?? 0),
            overtimePay: Number(d.overtimePay ?? 0),
            notes: d.notes,
            confirmed: true,
            source: 'voice',
            rawTranscript: parseResult.rawTranscript,
          };

          await onSave({
            intent: parseResult.intent,
            workRecord,
            parseResult,
          });
        } else if (parseResult.transactionDraft) {
          const d = parseResult.transactionDraft;
          const transaction: Omit<FinancialTransaction, 'id' | 'createdAt' | 'updatedAt'> = {
            date: d.date ?? (todayIso ?? getLocalTodayIso()),
            type: d.type ?? 'wage_payment',
            amount: Number(d.amount ?? 0),
            employerId: d.employerId,
            employerName: d.employerName,
            relatedAdvanceId: d.relatedAdvanceId,
            description: d.description?.trim() || parseResult.rawTranscript,
            confirmed: true,
            source: 'voice',
            rawTranscript: parseResult.rawTranscript,
          };

          await onSave({
            intent: parseResult.intent,
            transaction,
            parseResult,
          });
        } else {
          return false;
        }

        const savedTurn: VoiceConversationTurn = {
          id: createTurnId(),
          role: 'assistant',
          text: t.voice.prompts.savedSuccess,
          language,
          timestamp: new Date().toISOString(),
          confirmed: true,
        };

        setConversationHistory((prev) =>
          prev
            .map((turn, idx) =>
              idx === prev.length - 1 && turn.role === 'assistant'
                ? { ...turn, confirmed: true }
                : turn,
            )
            .concat(savedTurn),
        );
        setParseResult(null);
        setStatus('idle');
        setErrorCode(null);
        setErrorMessage(null);

        if (autoSpeakResponses) {
          speak(t.voice.prompts.savedSuccess);
        }

        return true;
      } catch {
        setErrorCode('unknown');
        setErrorMessage(t.errors.genericSaveError);
        setStatus('error');
        return false;
      }
    },
    [autoSpeakResponses, employers, language, parseResult, speak, todayIso],
  );

  const cancelDraft = useCallback(() => {
    const t = getTranslations(language);
    setParseResult(null);
    setStatus('idle');
    setErrorCode(null);
    setErrorMessage(null);
    setConversationHistory((prev) => [
      ...prev,
      {
        id: createTurnId(),
        role: 'assistant',
        text: t.voice.prompts.cancelledMessage,
        language,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, [language]);

  const clearError = useCallback(() => {
    setErrorCode(null);
    setErrorMessage(null);
    if (status === 'error') {
      setStatus(parseResult?.needsConfirmation ? 'confirming' : 'idle');
    }
  }, [parseResult, status]);

  const clearHistory = useCallback(() => {
    setConversationHistory([]);
  }, []);

  useEffect(() => {
    if (errorCode) {
      setErrorMessage(getSpeechErrorMessage(language, errorCode));
    }
  }, [errorCode, language]);

  useEffect(() => {
    return () => {
      sessionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  return {
    status,
    interimTranscript,
    finalTranscript,
    editableTranscript,
    setEditableTranscript,
    parseResult,
    missingFields: parseResult?.missingFields ?? [],
    conversationHistory,
    errorCode,
    errorMessage,
    isSpeaking,
    isRecognitionSupported: recognitionSupported,
    isSynthesisSupported: synthesisSupported,
    startListening,
    stopListening,
    submitTextTranscript,
    updateDraftField,
    confirmDraft,
    cancelDraft,
    speak,
    stopVoicePlayback,
    clearError,
    clearHistory,
  };
}
