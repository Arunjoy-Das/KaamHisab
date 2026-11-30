import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  createDemoState,
  createProductionWorkerProfile,
  getWorkerIdForUser,
} from '@/data/demoData';
import type {
  AuthActionResult,
  AuthErrorCode,
  AuthStateInfo,
  Employer,
  FinancialTransaction,
  KaamHisaabState,
  StorageAdapter,
  StorageMode,
  WorkerProfile,
  WorkRecord,
} from '@/types/kaamhisaab';

export type SupabaseStorageErrorCode =
  | 'AUTH_FAILED'
  | 'SESSION_EXPIRED'
  | 'SCHEMA_MISSING'
  | 'RLS_DENIED'
  | 'CONSTRAINT_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class SupabaseStorageError extends Error {
  readonly code: SupabaseStorageErrorCode;
  readonly cause?: unknown;

  constructor(code: SupabaseStorageErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = 'SupabaseStorageError';
    this.code = code;
    this.cause = cause;
  }
}

export interface SupabaseStorageAdapterOptions {
  client?: SupabaseClient;
}

interface WorkerRow {
  id: string;
  auth_user_id?: string;
  name: string;
  phone: string | null;
  trade: string;
  location: string;
  default_daily_wage: number;
  default_overtime_rate_per_hour: number;
  preferred_language: WorkerProfile['preferredLanguage'];
  is_demo_profile: boolean;
  created_at: string;
  updated_at: string;
}

interface EmployerRow {
  id: string;
  worker_id: string;
  name: string;
  site_location: string | null;
  contact_phone: string | null;
  default_daily_wage: number | null;
}

interface WorkRecordRow {
  id: string;
  worker_id: string;
  date: string;
  employer_id: string;
  employer_name: string;
  hours_worked: number;
  daily_wage: number;
  overtime_hours: number;
  overtime_pay: number;
  notes: string | null;
  confirmed: boolean;
  source: WorkRecord['source'];
  raw_transcript: string | null;
  created_at: string;
  updated_at: string;
}

interface TransactionRow {
  id: string;
  worker_id: string;
  date: string;
  type: FinancialTransaction['type'];
  amount: number;
  employer_id: string | null;
  employer_name: string | null;
  related_advance_id: string | null;
  description: string;
  confirmed: boolean;
  source: FinancialTransaction['source'];
  raw_transcript: string | null;
  created_at: string;
  updated_at: string;
}

interface SupabaseLikeError {
  code?: string;
  status?: number;
  message?: string;
  details?: string;
  hint?: string;
  name?: string;
}

function getSupabaseEnv(): { url: string; anonKey: string } {
  const url =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_SUPABASE_URL ?? '').trim()
      : '';
  const anonKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(
          import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
            import.meta.env.VITE_SUPABASE_ANON_KEY ||
            '',
        ).trim()
      : '';
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey);
}

function isAdapterOptions(value: unknown): value is SupabaseStorageAdapterOptions {
  return Boolean(
    value &&
      typeof value === 'object' &&
      !('loadState' in value) &&
      ('client' in value || Object.keys(value).length === 0),
  );
}

function toSupabaseStorageError(
  error: unknown,
  fallbackCode: SupabaseStorageErrorCode = 'UNKNOWN',
): SupabaseStorageError {
  if (error instanceof SupabaseStorageError) {
    return error;
  }

  const err = (error && typeof error === 'object' ? error : {}) as SupabaseLikeError;
  const code = String(err.code ?? '');
  const status = typeof err.status === 'number' ? err.status : undefined;
  const rawMessage =
    typeof err.message === 'string' && err.message.trim()
      ? err.message
      : error instanceof Error
        ? error.message
        : 'Unexpected Supabase storage error.';
  const combined = `${code} ${rawMessage} ${err.details ?? ''} ${err.hint ?? ''}`.toLowerCase();

  if (
    code === 'PGRST205' ||
    code === '42P01' ||
    code === '42703' ||
    status === 404 ||
    /schema cache|does not exist|could not find the table/i.test(combined)
  ) {
    return new SupabaseStorageError('SCHEMA_MISSING', rawMessage, error);
  }

  if (
    code === 'PGRST301' ||
    code === 'session_not_found' ||
    code === 'invalid_jwt' ||
    status === 401 ||
    /jwt expired|session.*expired|auth session missing/i.test(combined)
  ) {
    return new SupabaseStorageError('SESSION_EXPIRED', rawMessage, error);
  }

  if (
    code === '42501' ||
    status === 403 ||
    /row-level security|permission denied|insufficient_privilege/i.test(combined)
  ) {
    return new SupabaseStorageError('RLS_DENIED', rawMessage, error);
  }

  if (
    code === '23505' ||
    code === '23503' ||
    code === '23502' ||
    code === '23514' ||
    code === '22P02' ||
    status === 409 ||
    /violates .* constraint|duplicate key|foreign key/i.test(combined)
  ) {
    return new SupabaseStorageError('CONSTRAINT_ERROR', rawMessage, error);
  }

  if (
    error instanceof TypeError ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /failed to fetch|networkerror|network request failed|fetch failed|econnrefused|enotfound/i.test(
      combined,
    )
  ) {
    return new SupabaseStorageError('NETWORK_ERROR', rawMessage, error);
  }

  if (fallbackCode === 'AUTH_FAILED' || err.name === 'AuthApiError') {
    return new SupabaseStorageError('AUTH_FAILED', rawMessage, error);
  }

  return new SupabaseStorageError(fallbackCode, rawMessage, error);
}

function mapWorkerRowToProfile(row: WorkerRow): WorkerProfile {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? undefined,
    trade: row.trade,
    location: row.location,
    defaultDailyWage: Number(row.default_daily_wage),
    defaultOvertimeRatePerHour: Number(row.default_overtime_rate_per_hour),
    preferredLanguage: row.preferred_language,
    isDemoProfile: row.is_demo_profile,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEmployerRow(row: EmployerRow): Employer {
  return {
    id: row.id,
    name: row.name,
    siteLocation: row.site_location ?? undefined,
    contactPhone: row.contact_phone ?? undefined,
    defaultDailyWage:
      row.default_daily_wage !== null ? Number(row.default_daily_wage) : undefined,
  };
}

function mapWorkRecordRow(row: WorkRecordRow): WorkRecord {
  return {
    id: row.id,
    date: row.date,
    employerId: row.employer_id,
    employerName: row.employer_name,
    hoursWorked: Number(row.hours_worked),
    dailyWage: Number(row.daily_wage),
    overtimeHours: Number(row.overtime_hours),
    overtimePay: Number(row.overtime_pay),
    notes: row.notes ?? undefined,
    confirmed: Boolean(row.confirmed),
    source: row.source,
    rawTranscript: row.raw_transcript ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTransactionRow(row: TransactionRow): FinancialTransaction {
  return {
    id: row.id,
    date: row.date,
    type: row.type,
    amount: Number(row.amount),
    employerId: row.employer_id ?? undefined,
    employerName: row.employer_name ?? undefined,
    relatedAdvanceId: row.related_advance_id ?? undefined,
    description: row.description,
    confirmed: Boolean(row.confirmed),
    source: row.source,
    rawTranscript: row.raw_transcript ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function classifyAuthError(error: unknown, fallbackMessage: string): {
  code: AuthErrorCode;
  message: string;
} {
  const err = (error && typeof error === 'object' ? error : {}) as SupabaseLikeError;
  const code = String(err.code ?? '').toLowerCase();
  const status = typeof err.status === 'number' ? err.status : undefined;
  const rawMessage =
    typeof err.message === 'string' && err.message.trim()
      ? err.message
      : error instanceof Error
        ? error.message
        : fallbackMessage;
  const lower = `${code} ${rawMessage}`.toLowerCase();

  if (
    code === 'email_not_confirmed' ||
    /email not confirmed|confirm your email/i.test(lower)
  ) {
    return { code: 'email_not_confirmed', message: rawMessage };
  }
  if (
    code === 'invalid_credentials' ||
    /invalid login credentials|invalid email or password/i.test(lower)
  ) {
    return { code: 'invalid_credentials', message: rawMessage };
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    /already registered|already exists/i.test(lower)
  ) {
    return { code: 'user_already_exists', message: rawMessage };
  }
  if (
    code === 'weak_password' ||
    /password should be at least|weak password/i.test(lower)
  ) {
    return { code: 'weak_password', message: rawMessage };
  }
  if (
    status === 429 ||
    code.includes('rate_limit') ||
    /rate limit|too many requests|for security purposes/i.test(lower)
  ) {
    return { code: 'rate_limit', message: rawMessage };
  }
  if (
    error instanceof TypeError ||
    status === 0 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /failed to fetch|networkerror|network request failed|fetch failed|econnrefused|enotfound/i.test(lower)
  ) {
    return { code: 'network_error', message: rawMessage };
  }

  return { code: 'unknown', message: rawMessage };
}

export class SupabaseStorageAdapter implements StorageAdapter {
  private readonly client: SupabaseClient | null;
  private authState: AuthStateInfo = { status: 'authenticating' };
  private readonly authListeners = new Set<(state: AuthStateInfo) => void>();
  private authPromise: Promise<{ userId: string; isAnonymous: boolean }> | null = null;
  private authSubscription: { unsubscribe: () => void } | null = null;
  private isSigningOut = false;

  constructor(options?: SupabaseStorageAdapterOptions);
  /** @deprecated Fallback parameter ignored; SupabaseStorageAdapter never falls back to localStorage. */
  constructor(legacyFallback?: StorageAdapter, options?: SupabaseStorageAdapterOptions);
  constructor(
    optionsOrFallback?: SupabaseStorageAdapterOptions | StorageAdapter,
    maybeOptions?: SupabaseStorageAdapterOptions,
  ) {
    const resolvedOptions = isAdapterOptions(optionsOrFallback)
      ? optionsOrFallback
      : maybeOptions;

    if (resolvedOptions?.client) {
      this.client = resolvedOptions.client;
    } else {
      const { url, anonKey } = getSupabaseEnv();
      if (url && anonKey) {
        try {
          this.client = createClient(url, anonKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true,
            },
          });
        } catch (err) {
          this.client = null;
          this.authState = {
            status: 'error',
            errorMessage:
              err instanceof Error ? err.message : 'Invalid Supabase configuration.',
          };
        }
      } else {
        this.client = null;
        this.authState = {
          status: 'error',
          errorMessage: 'Supabase URL or publishable key is not configured.',
        };
      }
    }

    if (this.client?.auth && typeof this.client.auth.onAuthStateChange === 'function') {
      const { data } = this.client.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
          this.setAuthState({
            status: 'authenticated',
            userId: session.user.id,
            isAnonymous: Boolean(session.user.is_anonymous),
          });
        } else if (event === 'SIGNED_OUT' && this.isSigningOut) {
          this.setAuthState({ status: 'unauthenticated' });
        } else if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          this.setAuthState({
            status: 'expired',
            errorMessage: 'Supabase session expired. Retry authentication to reconnect.',
          });
        }
      });
      this.authSubscription = data?.subscription ?? null;
    }
  }

  getMode(): StorageMode {
    return 'supabase';
  }

  getAuthState(): AuthStateInfo {
    return { ...this.authState };
  }

  onAuthStateChange(cb: (state: AuthStateInfo) => void): () => void {
    this.authListeners.add(cb);
    return () => {
      this.authListeners.delete(cb);
    };
  }

  dispose(): void {
    this.authSubscription?.unsubscribe();
    this.authSubscription = null;
    this.authListeners.clear();
  }

  private setAuthState(next: AuthStateInfo): void {
    this.authState = { ...next };
    for (const listener of this.authListeners) {
      listener(this.getAuthState());
    }
  }

  async retryAuth(): Promise<AuthStateInfo> {
    this.authPromise = null;
    try {
      await this.ensureAuthenticatedSession();
    } catch {
      // authState already updated inside ensureAuthenticatedSession
    }
    return this.getAuthState();
  }

  /** Restore an existing session without auto-signing-in. */
  async restoreSession(): Promise<AuthStateInfo> {
    if (!this.client) {
      const msg =
        this.authState.errorMessage ||
        'Supabase client is not initialized.';
      this.setAuthState({ status: 'unauthenticated', errorMessage: msg });
      return this.getAuthState();
    }
    const { data, error } = await this.client.auth.getSession();
    if (error) {
      this.setAuthState({ status: 'unauthenticated', errorMessage: error.message });
      return this.getAuthState();
    }
    if (data.session?.user) {
      this.setAuthState({
        status: 'authenticated',
        userId: data.session.user.id,
        isAnonymous: Boolean(data.session.user.is_anonymous),
      });
    } else {
      this.setAuthState({ status: 'unauthenticated' });
    }
    return this.getAuthState();
  }

  async signInWithEmail(
    email: string,
    password: string,
  ): Promise<AuthActionResult> {
    if (!this.client) {
      return {
        status: 'error',
        errorCode: 'not_configured',
        errorMessage: 'Supabase client not initialized.',
      };
    }
    this.setAuthState({ status: 'authenticating' });
    try {
      const { data, error } = await this.client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !data.user) {
        const classified = classifyAuthError(error, 'Sign-in failed.');
        this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
        return {
          status: 'error',
          errorCode: classified.code,
          errorMessage: classified.message,
        };
      }
      this.setAuthState({
        status: 'authenticated',
        userId: data.user.id,
        isAnonymous: false,
      });
      return {
        status: 'authenticated',
        userId: data.user.id,
        email: data.user.email,
        isAnonymous: false,
      };
    } catch (err) {
      const classified = classifyAuthError(err, 'Sign-in failed.');
      this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
      return {
        status: 'error',
        errorCode: classified.code,
        errorMessage: classified.message,
      };
    }
  }

  async signUpWithEmail(
    email: string,
    password: string,
    fullName?: string,
  ): Promise<AuthActionResult> {
    if (!this.client) {
      return {
        status: 'error',
        errorCode: 'not_configured',
        errorMessage: 'Supabase client not initialized.',
      };
    }
    this.setAuthState({ status: 'authenticating' });
    try {
      const { data, error } = await this.client.auth.signUp({
        email: email.trim(),
        password,
        options: fullName?.trim()
          ? { data: { full_name: fullName.trim() } }
          : undefined,
      });
      if (error) {
        const classified = classifyAuthError(error, 'Sign-up failed.');
        this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
        return {
          status: 'error',
          errorCode: classified.code,
          errorMessage: classified.message,
        };
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        this.setAuthState({ status: 'unauthenticated' });
        return {
          status: 'error',
          errorCode: 'user_already_exists',
          errorMessage: 'An account with this email already exists.',
        };
      }
      // Email confirmation required when session is null but user exists
      if (data.user && !data.session) {
        this.setAuthState({ status: 'unauthenticated' });
        return {
          status: 'unauthenticated',
          userId: data.user.id,
          email: data.user.email,
          requiresEmailConfirmation: true,
        };
      }
      if (data.user && data.session) {
        this.setAuthState({
          status: 'authenticated',
          userId: data.user.id,
          isAnonymous: false,
        });
        return {
          status: 'authenticated',
          userId: data.user.id,
          email: data.user.email,
          isAnonymous: false,
        };
      }
      return { status: 'error', errorCode: 'unknown', errorMessage: 'Sign-up returned no user.' };
    } catch (err) {
      const classified = classifyAuthError(err, 'Sign-up failed.');
      this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
      return {
        status: 'error',
        errorCode: classified.code,
        errorMessage: classified.message,
      };
    }
  }

  async resetPasswordForEmail(email: string): Promise<AuthActionResult> {
    if (!this.client) {
      return {
        status: 'error',
        errorCode: 'not_configured',
        errorMessage: 'Supabase client not initialized.',
      };
    }
    try {
      const redirectTo =
        typeof window !== 'undefined' ? window.location.origin : undefined;
      const { error } = await this.client.auth.resetPasswordForEmail(
        email.trim(),
        redirectTo ? { redirectTo } : undefined,
      );
      if (error) {
        const classified = classifyAuthError(error, 'Could not send reset email.');
        return {
          status: 'error',
          errorCode: classified.code,
          errorMessage: classified.message,
        };
      }
      return {
        status: 'unauthenticated',
        email: email.trim(),
        requiresEmailConfirmation: true,
      };
    } catch (err) {
      const classified = classifyAuthError(err, 'Could not send reset email.');
      return {
        status: 'error',
        errorCode: classified.code,
        errorMessage: classified.message,
      };
    }
  }

  async signInAnonymously(): Promise<AuthActionResult> {
    if (!this.client) {
      return {
        status: 'error',
        errorCode: 'not_configured',
        errorMessage: 'Supabase client not initialized.',
      };
    }
    this.setAuthState({ status: 'authenticating' });
    try {
      const { data, error } = await this.client.auth.signInAnonymously();
      if (error || !data.user) {
        const classified = classifyAuthError(error, 'Anonymous sign-in failed.');
        this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
        return {
          status: 'error',
          errorCode: classified.code,
          errorMessage: classified.message,
        };
      }
      this.setAuthState({
        status: 'authenticated',
        userId: data.user.id,
        isAnonymous: true,
      });
      return { status: 'authenticated', userId: data.user.id, isAnonymous: true };
    } catch (err) {
      const classified = classifyAuthError(err, 'Anonymous sign-in failed.');
      this.setAuthState({ status: 'unauthenticated', errorMessage: classified.message });
      return {
        status: 'error',
        errorCode: classified.code,
        errorMessage: classified.message,
      };
    }
  }

  async signOut(): Promise<void> {
    this.isSigningOut = true;
    try {
      if (this.client) {
        await this.client.auth.signOut();
      }
    } finally {
      this.isSigningOut = false;
    }
    this.authPromise = null;
    this.setAuthState({ status: 'unauthenticated' });
  }

  private async ensureAuthenticatedSession(): Promise<{
    userId: string;
    isAnonymous: boolean;
  }> {
    if (!this.client) {
      const message =
        this.authState.errorMessage ||
        'Supabase client is not initialized. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.';
      this.setAuthState({ status: 'error', errorMessage: message });
      throw new SupabaseStorageError('AUTH_FAILED', message);
    }

    if (this.authPromise) {
      return this.authPromise;
    }

    const client = this.client;
    const promise = (async () => {
      if (this.authState.status !== 'authenticated') {
        this.setAuthState({ status: 'authenticating' });
      }

      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) {
        const classified = toSupabaseStorageError(sessionError, 'AUTH_FAILED');
        this.setAuthState({
          status: classified.code === 'SESSION_EXPIRED' ? 'expired' : 'error',
          errorMessage: classified.message,
        });
        throw classified;
      }

      if (sessionData.session?.user) {
        const user = sessionData.session.user;
        this.setAuthState({
          status: 'authenticated',
          userId: user.id,
          isAnonymous: Boolean(user.is_anonymous),
        });
        return {
          userId: user.id,
          isAnonymous: Boolean(user.is_anonymous),
        };
      }

      // Phase 2: throw instead of auto-signing-in anonymously when called from loadState
      // (anonymous sign-in must be an explicit user action via signInAnonymously())
      const classified = toSupabaseStorageError(
        new Error('No active session. Please sign in.'),
        'AUTH_FAILED',
      );
      this.setAuthState({ status: 'unauthenticated' });
      throw classified;
    })();

    this.authPromise = promise;
    try {
      return await promise;
    } finally {
      this.authPromise = null;
    }
  }

  private async runRemote<T>(
    operation: (client: SupabaseClient, userId: string, workerId: string) => Promise<T>,
  ): Promise<T> {
    const { userId } = await this.ensureAuthenticatedSession();
    const workerId = getWorkerIdForUser(userId);
    try {
      return await operation(this.client!, userId, workerId);
    } catch (error) {
      const classified = toSupabaseStorageError(error);
      if (classified.code === 'SESSION_EXPIRED') {
        this.setAuthState({
          status: 'expired',
          errorMessage: classified.message,
        });
      }
      throw classified;
    }
  }

  async loadState(): Promise<KaamHisaabState> {
    return this.runRemote(async (client, userId, workerId) => {
      const { data: workers, error: workerError } = await client
        .from('workers')
        .select('*')
        .eq('auth_user_id', userId)
        .limit(1);

      if (workerError) throw workerError;

      if (!workers || workers.length === 0) {
        const freshProfile = createProductionWorkerProfile(userId);
        const now = new Date().toISOString();
        const { data: insertedWorker, error: insertError } = await client
          .from('workers')
          .upsert({
            id: freshProfile.id,
            auth_user_id: userId,
            name: freshProfile.name,
            phone: freshProfile.phone ?? null,
            trade: freshProfile.trade,
            location: freshProfile.location,
            default_daily_wage: freshProfile.defaultDailyWage,
            default_overtime_rate_per_hour: freshProfile.defaultOvertimeRatePerHour,
            preferred_language: freshProfile.preferredLanguage,
            is_demo_profile: false,
            created_at: freshProfile.createdAt,
            updated_at: now,
          })
          .select('*')
          .single();

        if (insertError) throw insertError;

        return {
          version: 1,
          profile: mapWorkerRowToProfile(insertedWorker as WorkerRow),
          employers: [],
          workRecords: [],
          transactions: [],
          isDemoMode: false,
          lastUpdatedAt: now,
        };
      }

      const workerRow = workers[0] as WorkerRow;
      const effectiveWorkerId = workerRow.id || workerId;

      const [employersRes, workRes, txRes] = await Promise.all([
        client.from('employers').select('*').eq('worker_id', effectiveWorkerId),
        client
          .from('work_records')
          .select('*')
          .eq('worker_id', effectiveWorkerId)
          .order('date', { ascending: false }),
        client
          .from('transactions')
          .select('*')
          .eq('worker_id', effectiveWorkerId)
          .order('date', { ascending: false }),
      ]);

      if (employersRes.error) throw employersRes.error;
      if (workRes.error) throw workRes.error;
      if (txRes.error) throw txRes.error;

      return {
        version: 1,
        profile: mapWorkerRowToProfile(workerRow),
        employers: (employersRes.data as EmployerRow[]).map(mapEmployerRow),
        workRecords: (workRes.data as WorkRecordRow[]).map(mapWorkRecordRow),
        transactions: (txRes.data as TransactionRow[]).map(mapTransactionRow),
        isDemoMode: Boolean(workerRow.is_demo_profile),
        lastUpdatedAt: new Date().toISOString(),
      };
    });
  }

  async saveProfile(profile: WorkerProfile): Promise<WorkerProfile> {
    return this.runRemote(async (client, userId, workerId) => {
      const now = new Date().toISOString();
      const payload = {
        id: workerId,
        auth_user_id: userId,
        name: profile.name,
        phone: profile.phone ?? null,
        trade: profile.trade,
        location: profile.location,
        default_daily_wage: profile.defaultDailyWage,
        default_overtime_rate_per_hour: profile.defaultOvertimeRatePerHour,
        preferred_language: profile.preferredLanguage,
        is_demo_profile: Boolean(profile.isDemoProfile),
        updated_at: now,
      };
      const { data, error } = await client
        .from('workers')
        .upsert(payload)
        .select('*')
        .single();

      if (error) throw error;
      return mapWorkerRowToProfile(data as WorkerRow);
    });
  }

  async upsertWorkRecord(record: WorkRecord): Promise<WorkRecord> {
    return this.runRemote(async (client, _userId, workerId) => {
      if (!record.employerId?.trim() || record.employerId === 'emp-general') {
        throw new SupabaseStorageError(
          'CONSTRAINT_ERROR',
          'A valid persisted employerId is required before saving a work record.',
        );
      }
      const now = new Date().toISOString();
      const payload = {
        id: record.id,
        worker_id: workerId,
        date: record.date,
        employer_id: record.employerId,
        employer_name: record.employerName,
        hours_worked: record.hoursWorked,
        daily_wage: record.dailyWage,
        overtime_hours: record.overtimeHours,
        overtime_pay: record.overtimePay,
        notes: record.notes ?? null,
        confirmed: record.confirmed,
        source: record.source,
        raw_transcript: record.rawTranscript ?? null,
        created_at: record.createdAt || now,
        updated_at: now,
      };

      const { data, error } = await client
        .from('work_records')
        .upsert(payload)
        .select('*')
        .single();

      if (error) throw error;
      return mapWorkRecordRow(data as WorkRecordRow);
    });
  }

  async deleteWorkRecord(id: string): Promise<void> {
    return this.runRemote(async (client, _userId, workerId) => {
      const { error } = await client
        .from('work_records')
        .delete()
        .eq('id', id)
        .eq('worker_id', workerId);
      if (error) throw error;
    });
  }

  async upsertTransaction(
    transaction: FinancialTransaction,
  ): Promise<FinancialTransaction> {
    return this.runRemote(async (client, _userId, workerId) => {
      const now = new Date().toISOString();
      const payload = {
        id: transaction.id,
        worker_id: workerId,
        date: transaction.date,
        type: transaction.type,
        amount: transaction.amount,
        employer_id: transaction.employerId ?? null,
        employer_name: transaction.employerName ?? null,
        related_advance_id: transaction.relatedAdvanceId ?? null,
        description: transaction.description,
        confirmed: transaction.confirmed,
        source: transaction.source,
        raw_transcript: transaction.rawTranscript ?? null,
        created_at: transaction.createdAt || now,
        updated_at: now,
      };

      const { data, error } = await client
        .from('transactions')
        .upsert(payload)
        .select('*')
        .single();

      if (error) throw error;
      return mapTransactionRow(data as TransactionRow);
    });
  }

  async deleteTransaction(id: string): Promise<void> {
    return this.runRemote(async (client, _userId, workerId) => {
      const { error } = await client
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('worker_id', workerId);
      if (error) throw error;
    });
  }

  async upsertEmployer(employer: Employer): Promise<Employer> {
    return this.runRemote(async (client, _userId, workerId) => {
      const payload = {
        id: employer.id,
        worker_id: workerId,
        name: employer.name,
        site_location: employer.siteLocation ?? null,
        contact_phone: employer.contactPhone ?? null,
        default_daily_wage: employer.defaultDailyWage ?? null,
      };

      const { data, error } = await client
        .from('employers')
        .upsert(payload)
        .select('*')
        .single();

      if (error) throw error;
      return mapEmployerRow(data as EmployerRow);
    });
  }

  async deleteEmployer(id: string): Promise<void> {
    return this.runRemote(async (client, _userId, workerId) => {
      const { error } = await client
        .from('employers')
        .delete()
        .eq('id', id)
        .eq('worker_id', workerId);
      if (error) throw error;
    });
  }

  async resetToDemo(): Promise<KaamHisaabState> {
    return this.runRemote(async (client, userId, workerId) => {
      const demo = createDemoState({ userId, isDemoMode: true });
      const now = new Date().toISOString();

      // Clear existing user data in FK-safe order before seeding isolated demo rows
      const { error: delTxError } = await client
        .from('transactions')
        .delete()
        .eq('worker_id', workerId);
      if (delTxError) throw delTxError;

      const { error: delWorkError } = await client
        .from('work_records')
        .delete()
        .eq('worker_id', workerId);
      if (delWorkError) throw delWorkError;

      const { error: delEmpError } = await client
        .from('employers')
        .delete()
        .eq('worker_id', workerId);
      if (delEmpError) throw delEmpError;

      const { error: profileError } = await client.from('workers').upsert({
        id: workerId,
        auth_user_id: userId,
        name: demo.profile.name,
        phone: demo.profile.phone ?? null,
        trade: demo.profile.trade,
        location: demo.profile.location,
        default_daily_wage: demo.profile.defaultDailyWage,
        default_overtime_rate_per_hour: demo.profile.defaultOvertimeRatePerHour,
        preferred_language: demo.profile.preferredLanguage,
        is_demo_profile: true,
        created_at: demo.profile.createdAt,
        updated_at: now,
      });
      if (profileError) throw profileError;

      if (demo.employers.length > 0) {
        const { error: empError } = await client.from('employers').upsert(
          demo.employers.map((emp) => ({
            id: emp.id,
            worker_id: workerId,
            name: emp.name,
            site_location: emp.siteLocation ?? null,
            contact_phone: emp.contactPhone ?? null,
            default_daily_wage: emp.defaultDailyWage ?? null,
          })),
        );
        if (empError) throw empError;
      }

      if (demo.workRecords.length > 0) {
        const { error: workError } = await client.from('work_records').upsert(
          demo.workRecords.map((record) => ({
            id: record.id,
            worker_id: workerId,
            date: record.date,
            employer_id: record.employerId,
            employer_name: record.employerName,
            hours_worked: record.hoursWorked,
            daily_wage: record.dailyWage,
            overtime_hours: record.overtimeHours,
            overtime_pay: record.overtimePay,
            notes: record.notes ?? null,
            confirmed: record.confirmed,
            source: record.source,
            raw_transcript: record.rawTranscript ?? null,
            created_at: record.createdAt || now,
            updated_at: now,
          })),
        );
        if (workError) throw workError;
      }

      if (demo.transactions.length > 0) {
        const { error: txError } = await client.from('transactions').upsert(
          demo.transactions.map((tx) => ({
            id: tx.id,
            worker_id: workerId,
            date: tx.date,
            type: tx.type,
            amount: tx.amount,
            employer_id: tx.employerId ?? null,
            employer_name: tx.employerName ?? null,
            related_advance_id: tx.relatedAdvanceId ?? null,
            description: tx.description,
            confirmed: tx.confirmed,
            source: tx.source,
            raw_transcript: tx.rawTranscript ?? null,
            created_at: tx.createdAt || now,
            updated_at: now,
          })),
        );
        if (txError) throw txError;
      }

      return demo;
    });
  }

  async exportJson(): Promise<string> {
    const state = await this.loadState();
    return JSON.stringify(state, null, 2);
  }
}
