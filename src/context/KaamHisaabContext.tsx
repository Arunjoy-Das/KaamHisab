import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  calculateBalanceSummary,
  validateTransactionInput,
  validateWorkRecordInput,
} from '@/lib/finance/calculations';
import {
  buildDailySummaries,
  buildEmployerBreakdown,
  buildMonthlySummaries,
  buildWeeklySummaries,
} from '@/lib/finance/summaries';
import {
  getSavedLanguage,
  hasSavedLanguage,
  saveLanguagePreference,
} from '@/lib/i18n/languageStorage';
import { getTranslations, type TranslationDictionary } from '@/lib/i18n/translations';
import { getStorageAdapter, isSupabaseConfigured } from '@/lib/storage';
import type {
  AuthStateInfo,
  BalanceSummary,
  EarningsPeriodSummary,
  Employer,
  EmployerBalanceSummary,
  FinancialTransaction,
  KaamHisaabState,
  LanguageCode,
  StorageAdapter,
  StorageMode,
  WorkerProfile,
  WorkRecord,
} from '@/types/kaamhisaab';

export type NotificationType = 'success' | 'info' | 'warning' | 'error';

export interface AppNotification {
  id: string;
  type: NotificationType;
  message: string;
}

export type NewWorkRecordInput = Omit<WorkRecord, 'id' | 'createdAt' | 'updatedAt'>;
export type NewTransactionInput = Omit<
  FinancialTransaction,
  'id' | 'createdAt' | 'updatedAt'
>;
export type NewEmployerInput = Omit<Employer, 'id'>;

export interface KaamHisaabContextValue {
  state: KaamHisaabState | null;
  profile: WorkerProfile | null;
  employers: Employer[];
  workRecords: WorkRecord[];
  transactions: FinancialTransaction[];
  language: LanguageCode;
  t: TranslationDictionary;
  storageMode: StorageMode;
  supabaseConfigured: boolean;
  authState: AuthStateInfo;
  isDemoMode: boolean;
  isLoading: boolean;
  error: string | null;
  notification: AppNotification | null;
  balanceSummary: BalanceSummary;
  dailySummaries: EarningsPeriodSummary[];
  weeklySummaries: EarningsPeriodSummary[];
  monthlySummaries: EarningsPeriodSummary[];
  employerBreakdown: EmployerBalanceSummary[];
  addWorkRecord: (input: NewWorkRecordInput) => Promise<WorkRecord>;
  updateWorkRecord: (record: WorkRecord) => Promise<WorkRecord>;
  toggleConfirmWorkRecord: (id: string) => Promise<void>;
  deleteWorkRecord: (id: string) => Promise<void>;
  addTransaction: (input: NewTransactionInput) => Promise<FinancialTransaction>;
  updateTransaction: (tx: FinancialTransaction) => Promise<FinancialTransaction>;
  toggleConfirmTransaction: (id: string) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateProfile: (updates: Partial<WorkerProfile>) => Promise<WorkerProfile>;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  addEmployer: (input: NewEmployerInput) => Promise<Employer>;
  deleteEmployer: (id: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
  exportDataJson: () => Promise<string>;
  retryAuth: () => Promise<void>;
  notify: (type: NotificationType, message: string) => void;
  dismissNotification: () => void;
  clearError: () => void;
  reloadState: () => Promise<void>;
}

const EMPTY_BALANCE: BalanceSummary = {
  confirmedWorkEarnings: 0,
  confirmedOvertimeEarnings: 0,
  totalEarnings: 0,
  confirmedWagePayments: 0,
  totalAdvancesTaken: 0,
  recoverableAdvanceDeductions: 0,
  openAdvanceBalance: 0,
  applicableAdjustments: 0,
  outstandingBalance: 0,
  netPayableAfterOpenAdvances: 0,
  unconfirmedEarnings: 0,
  unconfirmedWorkCount: 0,
  unconfirmedTransactionCount: 0,
  recordedWorkingDays: 0,
  totalWorkRecordsCount: 0,
  totalHoursWorked: 0,
  totalOvertimeHours: 0,
  explanation: [],
  byEmployer: [],
};

const KaamHisaabContext = createContext<KaamHisaabContextValue | null>(null);

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message.trim() ? err.message : fallback;
}

export function KaamHisaabProvider({
  children,
  adapter: adapterProp,
}: {
  children: React.ReactNode;
  adapter?: StorageAdapter;
}) {
  const adapter = useMemo(() => adapterProp ?? getStorageAdapter(), [adapterProp]);
  const storageMode = adapter.getMode();
  const supabaseConfigured = isSupabaseConfigured();

  const [state, setState] = useState<KaamHisaabState | null>(null);
  const [fallbackLanguage, setFallbackLanguage] = useState<LanguageCode>(() => getSavedLanguage());
  const [authState, setAuthState] = useState<AuthStateInfo>(
    () => adapter.getAuthState?.() ?? { status: 'local_only' },
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<AppNotification | null>(null);

  const notify = useCallback((type: NotificationType, message: string) => {
    setNotification({
      id: generateId('notif'),
      type,
      message,
    });
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => {
      setNotification((curr) => (curr?.id === notification.id ? null : curr));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const reloadState = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const loaded = await adapter.loadState();
      if (hasSavedLanguage()) {
        const savedLang = getSavedLanguage();
        loaded.profile = { ...loaded.profile, preferredLanguage: savedLang };
        setFallbackLanguage(savedLang);
      } else {
        saveLanguagePreference(loaded.profile.preferredLanguage);
        setFallbackLanguage(loaded.profile.preferredLanguage);
      }
      setState(loaded);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load KaamHisaab data.');
      setError(msg);
    } finally {
      if (adapter.getAuthState) {
        setAuthState(adapter.getAuthState());
      }
      setIsLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    void reloadState();
  }, [reloadState]);

  const language: LanguageCode =
    state?.profile.preferredLanguage ?? fallbackLanguage;
  const t = useMemo(() => getTranslations(language), [language]);

  const authExpiredMessageRef = useRef(t.profile.authExpired);
  authExpiredMessageRef.current = t.profile.authExpired;

  useEffect(() => {
    if (!adapter.onAuthStateChange) return;
    const unsubscribe = adapter.onAuthStateChange((nextAuth) => {
      setAuthState(nextAuth);
      if (nextAuth.status === 'expired') {
        setError(authExpiredMessageRef.current);
      }
    });
    return unsubscribe;
  }, [adapter]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const retryAuth = useCallback(async () => {
    if (!adapter.retryAuth) {
      await reloadState();
      return;
    }
    setError(null);
    try {
      const nextAuth = await adapter.retryAuth();
      setAuthState(nextAuth);
      if (nextAuth.status === 'authenticated') {
        await reloadState();
      } else if (nextAuth.status === 'error' || nextAuth.status === 'expired') {
        const msg =
          nextAuth.errorMessage ??
          (nextAuth.status === 'expired'
            ? authExpiredMessageRef.current
            : getTranslations(language).profile.authError);
        setError(msg);
        notify('error', msg);
      }
    } catch (err) {
      const msg = getErrorMessage(err, getTranslations(language).profile.authError);
      setError(msg);
      notify('error', msg);
    }
  }, [adapter, language, notify, reloadState]);

  const workRecords = state?.workRecords ?? [];
  const transactions = state?.transactions ?? [];
  const employers = state?.employers ?? [];
  const profile = state?.profile ?? null;

  const balanceSummary = useMemo(() => {
    if (!state) return EMPTY_BALANCE;
    return calculateBalanceSummary(state.workRecords, state.transactions);
  }, [state]);

  const dailySummaries = useMemo(() => {
    if (!state) return [];
    return buildDailySummaries(state.workRecords, state.transactions, 14);
  }, [state]);

  const weeklySummaries = useMemo(() => {
    if (!state) return [];
    return buildWeeklySummaries(state.workRecords, state.transactions, 6);
  }, [state]);

  const monthlySummaries = useMemo(() => {
    if (!state) return [];
    return buildMonthlySummaries(state.workRecords, state.transactions, 6);
  }, [state]);

  const employerBreakdown = useMemo(() => {
    if (!state) return [];
    return buildEmployerBreakdown(state.workRecords, state.transactions);
  }, [state]);

  const reportFailure = useCallback(
    (err: unknown, fallback: string): string => {
      const msg = getErrorMessage(err, fallback);
      setError(msg);
      notify('error', msg);
      if (adapter.getAuthState) {
        setAuthState(adapter.getAuthState());
      }
      return msg;
    },
    [adapter, notify],
  );

  const resolveOrCreateEmployer = useCallback(
    async (
      rawEmployerId: string | undefined,
      rawEmployerName: string | undefined,
    ): Promise<{ employerId: string; employerName: string; createdEmployer?: Employer }> => {
      const currentEmployers = state?.employers ?? [];
      const trimmedId = rawEmployerId?.trim() ?? '';
      const trimmedName = rawEmployerName?.trim() ?? '';

      if (trimmedId && trimmedId !== 'emp-general') {
        const byId = currentEmployers.find((e) => e.id === trimmedId);
        if (byId) {
          return { employerId: byId.id, employerName: byId.name };
        }
      }

      const targetName = trimmedName || 'General Site';
      const byName = currentEmployers.find(
        (e) => e.name.trim().toLowerCase() === targetName.toLowerCase(),
      );
      if (byName) {
        return { employerId: byName.id, employerName: byName.name };
      }

      // Create a real employer row first so work_records.employer_id FK is always valid
      const createdEmployer = await adapter.upsertEmployer({
        id: generateId('emp'),
        name: targetName,
      });
      return {
        employerId: createdEmployer.id,
        employerName: createdEmployer.name,
        createdEmployer,
      };
    },
    [adapter, state?.employers],
  );

  const addWorkRecord = useCallback(
    async (input: NewWorkRecordInput): Promise<WorkRecord> => {
      const validation = validateWorkRecordInput(input);
      if (!validation.valid) {
        const msg = validation.errors[0] ?? 'Invalid work record input.';
        setError(msg);
        throw new Error(msg);
      }

      const now = new Date().toISOString();
      try {
        const resolved = await resolveOrCreateEmployer(
          input.employerId,
          input.employerName,
        );
        const record: WorkRecord = {
          ...input,
          employerId: resolved.employerId,
          employerName: resolved.employerName,
          id: generateId('work'),
          notes: input.notes?.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };

        const saved = await adapter.upsertWorkRecord(record);
        setState((prev) => {
          if (!prev) return prev;
          const nextEmployers =
            resolved.createdEmployer &&
            !prev.employers.some((e) => e.id === resolved.createdEmployer!.id)
              ? [...prev.employers, resolved.createdEmployer]
              : prev.employers;
          return {
            ...prev,
            employers: nextEmployers,
            workRecords: [saved, ...prev.workRecords],
            lastUpdatedAt: now,
          };
        });
        setError(null);
        notify('success', getTranslations(language).work.recordSaved);
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to save work record.');
        throw err;
      }
    },
    [adapter, language, notify, reportFailure, resolveOrCreateEmployer],
  );

  const updateWorkRecord = useCallback(
    async (record: WorkRecord): Promise<WorkRecord> => {
      const validation = validateWorkRecordInput(record);
      if (!validation.valid) {
        const msg = validation.errors[0] ?? 'Invalid work record input.';
        setError(msg);
        throw new Error(msg);
      }

      const now = new Date().toISOString();
      try {
        const resolved = await resolveOrCreateEmployer(
          record.employerId,
          record.employerName,
        );
        const updatedInput: WorkRecord = {
          ...record,
          employerId: resolved.employerId,
          employerName: resolved.employerName,
          notes: record.notes?.trim() || undefined,
          updatedAt: now,
        };

        const saved = await adapter.upsertWorkRecord(updatedInput);
        setState((prev) => {
          if (!prev) return prev;
          const nextEmployers =
            resolved.createdEmployer &&
            !prev.employers.some((e) => e.id === resolved.createdEmployer!.id)
              ? [...prev.employers, resolved.createdEmployer]
              : prev.employers;
          return {
            ...prev,
            employers: nextEmployers,
            workRecords: prev.workRecords.map((item) =>
              item.id === saved.id ? saved : item,
            ),
            lastUpdatedAt: now,
          };
        });
        setError(null);
        notify('success', getTranslations(language).work.recordSaved);
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to update work record.');
        throw err;
      }
    },
    [adapter, language, notify, reportFailure, resolveOrCreateEmployer],
  );

  const toggleConfirmWorkRecord = useCallback(
    async (id: string): Promise<void> => {
      if (!state) return;
      const target = state.workRecords.find((r) => r.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      try {
        const saved = await adapter.upsertWorkRecord({
          ...target,
          confirmed: !target.confirmed,
          updatedAt: now,
        });
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            workRecords: prev.workRecords.map((r) => (r.id === id ? saved : r)),
            lastUpdatedAt: now,
          };
        });
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to update work record confirmation.');
      }
    },
    [adapter, reportFailure, state],
  );

  const deleteWorkRecord = useCallback(
    async (id: string): Promise<void> => {
      try {
        await adapter.deleteWorkRecord(id);
        const now = new Date().toISOString();
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            workRecords: prev.workRecords.filter((r) => r.id !== id),
            lastUpdatedAt: now,
          };
        });
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to delete work record.');
      }
    },
    [adapter, reportFailure],
  );

  const addTransaction = useCallback(
    async (input: NewTransactionInput): Promise<FinancialTransaction> => {
      const existing = state?.transactions ?? [];
      const validation = validateTransactionInput(input, existing);
      if (!validation.valid) {
        const msg = validation.errors[0] ?? 'Invalid transaction input.';
        setError(msg);
        throw new Error(msg);
      }

      const now = new Date().toISOString();
      const tx: FinancialTransaction = {
        ...input,
        id: generateId('tx'),
        description: input.description.trim(),
        createdAt: now,
        updatedAt: now,
      };

      try {
        const saved = await adapter.upsertTransaction(tx);
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            transactions: [saved, ...prev.transactions],
            lastUpdatedAt: now,
          };
        });
        setError(null);
        notify('success', getTranslations(language).ledger.transactionSaved);
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to save transaction.');
        throw err;
      }
    },
    [adapter, language, notify, reportFailure, state?.transactions],
  );

  const updateTransaction = useCallback(
    async (tx: FinancialTransaction): Promise<FinancialTransaction> => {
      const existing = state?.transactions ?? [];
      const validation = validateTransactionInput(tx, existing, tx.id);
      if (!validation.valid) {
        const msg = validation.errors[0] ?? 'Invalid transaction input.';
        setError(msg);
        throw new Error(msg);
      }

      const now = new Date().toISOString();
      try {
        const saved = await adapter.upsertTransaction({
          ...tx,
          description: tx.description.trim(),
          updatedAt: now,
        });
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            transactions: prev.transactions.map((item) =>
              item.id === saved.id ? saved : item,
            ),
            lastUpdatedAt: now,
          };
        });
        setError(null);
        notify('success', getTranslations(language).ledger.transactionSaved);
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to update transaction.');
        throw err;
      }
    },
    [adapter, language, notify, reportFailure, state?.transactions],
  );

  const toggleConfirmTransaction = useCallback(
    async (id: string): Promise<void> => {
      if (!state) return;
      const target = state.transactions.find((tx) => tx.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      try {
        const saved = await adapter.upsertTransaction({
          ...target,
          confirmed: !target.confirmed,
          updatedAt: now,
        });
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            transactions: prev.transactions.map((tx) =>
              tx.id === id ? saved : tx,
            ),
            lastUpdatedAt: now,
          };
        });
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to update transaction confirmation.');
      }
    },
    [adapter, reportFailure, state],
  );

  const deleteTransaction = useCallback(
    async (id: string): Promise<void> => {
      try {
        await adapter.deleteTransaction(id);
        const now = new Date().toISOString();
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            transactions: prev.transactions.filter((tx) => tx.id !== id),
            lastUpdatedAt: now,
          };
        });
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to delete transaction.');
      }
    },
    [adapter, reportFailure],
  );

  const updateProfile = useCallback(
    async (updates: Partial<WorkerProfile>): Promise<WorkerProfile> => {
      if (!state) {
        const msg = 'Profile is not available until data finishes loading.';
        setError(msg);
        notify('error', msg);
        throw new Error(msg);
      }
      const now = new Date().toISOString();
      const nextProfile: WorkerProfile = {
        ...state.profile,
        ...updates,
        updatedAt: now,
      };
      try {
        const saved = await adapter.saveProfile(nextProfile);
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            profile: saved,
            lastUpdatedAt: now,
          };
        });
        saveLanguagePreference(saved.preferredLanguage);
        setFallbackLanguage(saved.preferredLanguage);
        setError(null);
        notify(
          'success',
          getTranslations(saved.preferredLanguage).profile.profileSaved,
        );
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to save worker profile.');
        throw err;
      }
    },
    [adapter, notify, reportFailure, state],
  );

  const setLanguage = useCallback(
    async (lang: LanguageCode): Promise<void> => {
      saveLanguagePreference(lang);
      if (!state) {
        setFallbackLanguage(lang);
        return;
      }
      const now = new Date().toISOString();
      const nextProfile: WorkerProfile = {
        ...state.profile,
        preferredLanguage: lang,
        updatedAt: now,
      };
      try {
        const saved = await adapter.saveProfile(nextProfile);
        setState((prev) =>
          prev
            ? {
                ...prev,
                profile: saved,
                lastUpdatedAt: now,
              }
            : prev,
        );
        saveLanguagePreference(saved.preferredLanguage);
        setFallbackLanguage(saved.preferredLanguage);
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to update language preference.');
      }
    },
    [adapter, reportFailure, state],
  );

  const addEmployer = useCallback(
    async (input: NewEmployerInput): Promise<Employer> => {
      const trimmedName = input.name.trim();
      if (!trimmedName) {
        const msg = 'Employer name is required.';
        setError(msg);
        throw new Error(msg);
      }
      const employer: Employer = {
        ...input,
        id: generateId('emp'),
        name: trimmedName,
        siteLocation: input.siteLocation?.trim() || undefined,
        contactPhone: input.contactPhone?.trim() || undefined,
      };
      try {
        const saved = await adapter.upsertEmployer(employer);
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            employers: [...prev.employers, saved],
            lastUpdatedAt: new Date().toISOString(),
          };
        });
        setError(null);
        return saved;
      } catch (err) {
        reportFailure(err, 'Failed to add employer.');
        throw err;
      }
    },
    [adapter, reportFailure],
  );

  const deleteEmployer = useCallback(
    async (id: string): Promise<void> => {
      try {
        await adapter.deleteEmployer(id);
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            employers: prev.employers.filter((e) => e.id !== id),
            lastUpdatedAt: new Date().toISOString(),
          };
        });
        setError(null);
      } catch (err) {
        reportFailure(err, 'Failed to delete employer.');
      }
    },
    [adapter, reportFailure],
  );

  const resetDemoData = useCallback(async (): Promise<void> => {
    try {
      const resetState = await adapter.resetToDemo();
      setState(resetState);
      setFallbackLanguage(resetState.profile.preferredLanguage);
      setError(null);
      const resetTranslations = getTranslations(
        resetState.profile.preferredLanguage,
      );
      notify(
        'info',
        storageMode === 'supabase'
          ? resetTranslations.app.cloudDemoBadge
          : resetTranslations.app.demoBadge,
      );
    } catch (err) {
      reportFailure(err, 'Failed to reset demo data.');
    }
  }, [adapter, notify, reportFailure, storageMode]);

  const exportDataJson = useCallback(async (): Promise<string> => {
    try {
      return await adapter.exportJson();
    } catch (err) {
      reportFailure(err, 'Failed to export JSON data.');
      throw err;
    }
  }, [adapter, reportFailure]);

  const value = useMemo<KaamHisaabContextValue>(
    () => ({
      state,
      profile,
      employers,
      workRecords,
      transactions,
      language,
      t,
      storageMode,
      supabaseConfigured,
      authState,
      isDemoMode: state ? state.isDemoMode : storageMode !== 'supabase',
      isLoading,
      error,
      notification,
      balanceSummary,
      dailySummaries,
      weeklySummaries,
      monthlySummaries,
      employerBreakdown,
      addWorkRecord,
      updateWorkRecord,
      toggleConfirmWorkRecord,
      deleteWorkRecord,
      addTransaction,
      updateTransaction,
      toggleConfirmTransaction,
      deleteTransaction,
      updateProfile,
      setLanguage,
      addEmployer,
      deleteEmployer,
      resetDemoData,
      exportDataJson,
      retryAuth,
      notify,
      dismissNotification,
      clearError,
      reloadState,
    }),
    [
      state,
      profile,
      employers,
      workRecords,
      transactions,
      language,
      t,
      storageMode,
      supabaseConfigured,
      authState,
      isLoading,
      error,
      notification,
      balanceSummary,
      dailySummaries,
      weeklySummaries,
      monthlySummaries,
      employerBreakdown,
      addWorkRecord,
      updateWorkRecord,
      toggleConfirmWorkRecord,
      deleteWorkRecord,
      addTransaction,
      updateTransaction,
      toggleConfirmTransaction,
      deleteTransaction,
      updateProfile,
      setLanguage,
      addEmployer,
      deleteEmployer,
      resetDemoData,
      exportDataJson,
      retryAuth,
      notify,
      dismissNotification,
      clearError,
      reloadState,
    ],
  );

  return (
    <KaamHisaabContext.Provider value={value}>
      {children}
    </KaamHisaabContext.Provider>
  );
}

export function useKaamHisaab(): KaamHisaabContextValue {
  const ctx = useContext(KaamHisaabContext);
  if (!ctx) {
    throw new Error('useKaamHisaab must be used within KaamHisaabProvider');
  }
  return ctx;
}
