import { createElement } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { App } from '@/App';
import { calculateBalanceSummary } from '@/lib/finance/calculations';
import {
  SupabaseStorageAdapter,
  SupabaseStorageError,
} from '@/lib/storage/supabaseAdapter';
import type { StorageAdapter } from '@/types/kaamhisaab';

const storageOverrides = vi.hoisted(() => ({
  adapter: null as StorageAdapter | null,
}));

vi.mock('@/lib/storage', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/storage')>();
  return {
    ...actual,
    getStorageAdapter: () =>
      storageOverrides.adapter ?? actual.getStorageAdapter(),
    createSupabaseStorageAdapter: () =>
      storageOverrides.adapter ?? actual.createSupabaseStorageAdapter(),
    isSupabaseConfigured: () =>
      storageOverrides.adapter !== null ? true : actual.isSupabaseConfigured(),
  };
});

interface DbError {
  code?: string;
  status?: number;
  message: string;
}

interface MockWorkerRow {
  id: string;
  auth_user_id: string;
  name: string;
  phone: string | null;
  trade: string;
  location: string;
  default_daily_wage: number;
  default_overtime_rate_per_hour: number;
  preferred_language: 'or' | 'hi' | 'en';
  is_demo_profile: boolean;
  created_at: string;
  updated_at: string;
}

interface MockEmployerRow {
  id: string;
  worker_id: string;
  name: string;
  site_location: string | null;
  contact_phone: string | null;
  default_daily_wage: number | null;
}

interface MockWorkRecordRow {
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
  source: 'voice' | 'manual' | 'demo';
  raw_transcript: string | null;
  created_at: string;
  updated_at: string;
}

interface MockTransactionRow {
  id: string;
  worker_id: string;
  date: string;
  type: 'wage_payment' | 'advance' | 'advance_recovery' | 'adjustment';
  amount: number;
  employer_id: string | null;
  employer_name: string | null;
  related_advance_id: string | null;
  description: string;
  confirmed: boolean;
  source: 'voice' | 'manual' | 'demo';
  raw_transcript: string | null;
  created_at: string;
  updated_at: string;
}

interface SharedMockDatabase {
  workers: MockWorkerRow[];
  employers: MockEmployerRow[];
  work_records: MockWorkRecordRow[];
  transactions: MockTransactionRow[];
}

function createSharedMockDatabase(): SharedMockDatabase {
  return {
    workers: [],
    employers: [],
    work_records: [],
    transactions: [],
  };
}

interface MockClientHandle {
  client: SupabaseClient;
  setSessionUser: (userId: string | null, isAnonymous?: boolean) => void;
  simulateSignOut: () => void;
  setNextAuthError: (err: DbError | null) => void;
  setNextQueryError: (err: DbError | null) => void;
  setRequireEmailConfirmation: (val: boolean) => void;
}

function createStatefulMockSupabaseClient(
  db: SharedMockDatabase,
  options?: {
    initialUserId?: string | null;
    nextAnonymousUserId?: () => string;
  },
): MockClientHandle {
  let currentUser: { id: string; email?: string; is_anonymous: boolean } | null =
    options?.initialUserId
      ? { id: options.initialUserId, is_anonymous: true }
      : null;

  const listeners = new Set<
    (
      event: string,
      session: {
        user: { id: string; email?: string; is_anonymous: boolean };
      } | null,
    ) => void
  >();

  let anonCounter = 0;
  let nextAuthError: DbError | null = null;
  let nextQueryError: DbError | null = null;
  let requireEmailConfirmation = false;
  const emailUsers = new Map<string, { id: string; password: string }>();

  const makeSession = () => (currentUser ? { user: { ...currentUser } } : null);

  const ownsWorkerId = (workerId: string, uid: string): boolean => {
    const w = db.workers.find((row) => row.id === workerId);
    return Boolean(w && w.auth_user_id === uid);
  };

  const canReadRow = (
    table: keyof SharedMockDatabase,
    row: Record<string, unknown>,
    uid: string,
  ): boolean => {
    if (table === 'workers') {
      return row.auth_user_id === uid;
    }
    return typeof row.worker_id === 'string' && ownsWorkerId(row.worker_id, uid);
  };

  const createQueryBuilder = (table: keyof SharedMockDatabase) => {
    let op: 'select' | 'upsert' | 'delete' = 'select';
    let upsertPayload: Record<string, unknown>[] = [];
    const filters: Array<{ col: string; val: unknown }> = [];
    let orderSpec: { col: string; ascending: boolean } | null = null;
    let limitCount: number | null = null;
    let expectSingle = false;

    const execute = async (): Promise<{ data: unknown; error: DbError | null }> => {
      if (nextQueryError) {
        const err = nextQueryError;
        nextQueryError = null;
        return { data: null, error: err };
      }

      if (!currentUser) {
        return {
          data: null,
          error: {
            code: '42501',
            status: 403,
            message: 'new row violates row-level security policy (unauthenticated)',
          },
        };
      }
      const uid = currentUser.id;

      if (op === 'select') {
        let rows = (db[table] as unknown as Record<string, unknown>[]).filter((r) =>
          canReadRow(table, r, uid),
        );
        for (const f of filters) {
          rows = rows.filter((r) => r[f.col] === f.val);
        }
        if (orderSpec) {
          const { col, ascending } = orderSpec;
          rows = [...rows].sort((a, b) => {
            const cmp = String(a[col] ?? '').localeCompare(String(b[col] ?? ''));
            return ascending ? cmp : -cmp;
          });
        }
        if (limitCount !== null) {
          rows = rows.slice(0, limitCount);
        }
        if (expectSingle) {
          if (rows.length === 0) {
            return {
              data: null,
              error: { code: 'PGRST116', status: 406, message: 'No rows found' },
            };
          }
          return { data: { ...rows[0] }, error: null };
        }
        return { data: rows.map((r) => ({ ...r })), error: null };
      }

      if (op === 'upsert') {
        const savedRows: Record<string, unknown>[] = [];

        for (const raw of upsertPayload) {
          const id = String(raw.id ?? '');
          const now = new Date().toISOString();

          if (table === 'workers') {
            const authUserId = String(raw.auth_user_id ?? uid);
            if (authUserId !== uid) {
              return {
                data: null,
                error: {
                  code: '42501',
                  status: 403,
                  message: 'new row violates row-level security policy for table "workers"',
                },
              };
            }

            const existingByIdIdx = db.workers.findIndex((w) => w.id === id);
            if (existingByIdIdx >= 0 && db.workers[existingByIdIdx].auth_user_id !== uid) {
              return {
                data: null,
                error: {
                  code: '23505',
                  status: 409,
                  message: 'duplicate key value violates unique constraint "workers_pkey"',
                },
              };
            }

            const existingByAuthIdx = db.workers.findIndex(
              (w) => w.auth_user_id === uid && w.id !== id,
            );
            if (existingByAuthIdx >= 0) {
              return {
                data: null,
                error: {
                  code: '23505',
                  status: 409,
                  message: 'duplicate key value violates unique constraint "idx_workers_auth_user_id"',
                },
              };
            }

            const nextRow: MockWorkerRow = {
              id,
              auth_user_id: uid,
              name: String(raw.name ?? 'Worker'),
              phone: (raw.phone as string | null) ?? null,
              trade: String(raw.trade ?? 'Daily Wage Worker'),
              location: String(raw.location ?? 'Odisha'),
              default_daily_wage: Number(raw.default_daily_wage ?? 600),
              default_overtime_rate_per_hour: Number(
                raw.default_overtime_rate_per_hour ?? 100,
              ),
              preferred_language: (raw.preferred_language as 'or' | 'hi' | 'en') ?? 'or',
              is_demo_profile: Boolean(raw.is_demo_profile),
              created_at: String(raw.created_at ?? now),
              updated_at: String(raw.updated_at ?? now),
            };

            if (existingByIdIdx >= 0) {
              db.workers[existingByIdIdx] = nextRow;
            } else {
              db.workers.push(nextRow);
            }
            savedRows.push({ ...nextRow });
            continue;
          }

          // Child tables: check RLS via worker_id
          const workerId = String(raw.worker_id ?? '');
          if (!ownsWorkerId(workerId, uid)) {
            return {
              data: null,
              error: {
                code: '42501',
                status: 403,
                message: `new row violates row-level security policy for table "${table}"`,
              },
            };
          }

          if (table === 'employers') {
            const existingIdx = db.employers.findIndex((e) => e.id === id);
            if (existingIdx >= 0 && !ownsWorkerId(db.employers[existingIdx].worker_id, uid)) {
              return {
                data: null,
                error: {
                  code: '23505',
                  status: 409,
                  message: 'duplicate key value violates unique constraint "employers_pkey"',
                },
              };
            }
            const nextRow: MockEmployerRow = {
              id,
              worker_id: workerId,
              name: String(raw.name ?? ''),
              site_location: (raw.site_location as string | null) ?? null,
              contact_phone: (raw.contact_phone as string | null) ?? null,
              default_daily_wage:
                raw.default_daily_wage !== null && raw.default_daily_wage !== undefined
                  ? Number(raw.default_daily_wage)
                  : null,
            };
            if (existingIdx >= 0) db.employers[existingIdx] = nextRow;
            else db.employers.push(nextRow);
            savedRows.push({ ...nextRow });
            continue;
          }

          if (table === 'work_records') {
            const employerId = String(raw.employer_id ?? '');
            const empExists = db.employers.some((e) => e.id === employerId);
            if (!empExists) {
              return {
                data: null,
                error: {
                  code: '23503',
                  status: 409,
                  message:
                    'insert or update on table "work_records" violates foreign key constraint "work_records_employer_id_fkey"',
                },
              };
            }

            const existingIdx = db.work_records.findIndex((r) => r.id === id);
            if (
              existingIdx >= 0 &&
              !ownsWorkerId(db.work_records[existingIdx].worker_id, uid)
            ) {
              return {
                data: null,
                error: {
                  code: '23505',
                  status: 409,
                  message: 'duplicate key value violates unique constraint "work_records_pkey"',
                },
              };
            }

            const nextRow: MockWorkRecordRow = {
              id,
              worker_id: workerId,
              date: String(raw.date),
              employer_id: employerId,
              employer_name: String(raw.employer_name),
              hours_worked: Number(raw.hours_worked),
              daily_wage: Number(raw.daily_wage),
              overtime_hours: Number(raw.overtime_hours ?? 0),
              overtime_pay: Number(raw.overtime_pay ?? 0),
              notes: (raw.notes as string | null) ?? null,
              confirmed: Boolean(raw.confirmed),
              source: (raw.source as 'voice' | 'manual' | 'demo') ?? 'manual',
              raw_transcript: (raw.raw_transcript as string | null) ?? null,
              created_at: String(raw.created_at ?? now),
              updated_at: String(raw.updated_at ?? now),
            };
            if (existingIdx >= 0) db.work_records[existingIdx] = nextRow;
            else db.work_records.push(nextRow);
            savedRows.push({ ...nextRow });
            continue;
          }

          if (table === 'transactions') {
            const existingIdx = db.transactions.findIndex((t) => t.id === id);
            if (
              existingIdx >= 0 &&
              !ownsWorkerId(db.transactions[existingIdx].worker_id, uid)
            ) {
              return {
                data: null,
                error: {
                  code: '23505',
                  status: 409,
                  message: 'duplicate key value violates unique constraint "transactions_pkey"',
                },
              };
            }
            const nextRow: MockTransactionRow = {
              id,
              worker_id: workerId,
              date: String(raw.date),
              type: raw.type as MockTransactionRow['type'],
              amount: Number(raw.amount),
              employer_id: (raw.employer_id as string | null) ?? null,
              employer_name: (raw.employer_name as string | null) ?? null,
              related_advance_id: (raw.related_advance_id as string | null) ?? null,
              description: String(raw.description ?? ''),
              confirmed: Boolean(raw.confirmed),
              source: (raw.source as 'voice' | 'manual' | 'demo') ?? 'manual',
              raw_transcript: (raw.raw_transcript as string | null) ?? null,
              created_at: String(raw.created_at ?? now),
              updated_at: String(raw.updated_at ?? now),
            };
            if (existingIdx >= 0) db.transactions[existingIdx] = nextRow;
            else db.transactions.push(nextRow);
            savedRows.push({ ...nextRow });
          }
        }

        if (expectSingle) {
          return { data: savedRows[0] ?? null, error: null };
        }
        return { data: savedRows, error: null };
      }

      // DELETE
      const rows = db[table] as unknown as Record<string, unknown>[];
      const toDelete = rows.filter(
        (r) =>
          canReadRow(table, r, uid) && filters.every((f) => r[f.col] === f.val),
      );

      if (table === 'employers') {
        for (const emp of toDelete) {
          const referenced = db.work_records.some((w) => w.employer_id === emp.id);
          if (referenced) {
            return {
              data: null,
              error: {
                code: '23503',
                status: 409,
                message:
                  'update or delete on table "employers" violates foreign key constraint "work_records_employer_id_fkey"',
              },
            };
          }
        }
      }

      const deleteSet = new Set(toDelete);
      if (table === 'workers') {
        db.workers = db.workers.filter((r) => !deleteSet.has(r as unknown as Record<string, unknown>));
      } else if (table === 'employers') {
        db.employers = db.employers.filter((r) => !deleteSet.has(r as unknown as Record<string, unknown>));
      } else if (table === 'work_records') {
        db.work_records = db.work_records.filter((r) => !deleteSet.has(r as unknown as Record<string, unknown>));
      } else if (table === 'transactions') {
        const deletedIds = new Set(toDelete.map((r) => String(r.id)));
        db.transactions = db.transactions
          .filter((r) => !deleteSet.has(r as unknown as Record<string, unknown>))
          .map((tx) =>
            tx.related_advance_id && deletedIds.has(tx.related_advance_id)
              ? { ...tx, related_advance_id: null }
              : tx,
          );
      }

      return { data: toDelete, error: null };
    };

    const builder: Record<string, unknown> = {
      select: () => {
        if (op === 'select') {
          op = 'select';
        }
        return builder;
      },
      upsert: (payload: Record<string, unknown> | Record<string, unknown>[]) => {
        op = 'upsert';
        upsertPayload = Array.isArray(payload) ? payload : [payload];
        return builder;
      },
      delete: () => {
        op = 'delete';
        return builder;
      },
      eq: (col: string, val: unknown) => {
        filters.push({ col, val });
        return builder;
      },
      order: (col: string, opts?: { ascending?: boolean }) => {
        orderSpec = { col, ascending: opts?.ascending ?? true };
        return builder;
      },
      limit: (count: number) => {
        limitCount = count;
        return builder;
      },
      single: () => {
        expectSingle = true;
        return execute();
      },
      then: (
        onFulfilled?: (val: { data: unknown; error: DbError | null }) => unknown,
        onRejected?: (err: unknown) => unknown,
      ) => execute().then(onFulfilled, onRejected),
    };

    return builder;
  };

  const client = {
    auth: {
      getSession: async () => {
        if (nextAuthError) {
          const err = nextAuthError;
          nextAuthError = null;
          return { data: { session: null }, error: err };
        }
        return { data: { session: makeSession() }, error: null };
      },
      signInAnonymously: async () => {
        if (nextAuthError) {
          const err = nextAuthError;
          nextAuthError = null;
          return { data: { user: null, session: null }, error: err };
        }
        anonCounter += 1;
        const userId =
          options?.nextAnonymousUserId?.() ?? `anon-user-${anonCounter}`;
        currentUser = { id: userId, is_anonymous: true };
        const session = makeSession();
        for (const cb of listeners) {
          cb('SIGNED_IN', session);
        }
        return { data: { user: session!.user, session }, error: null };
      },
      signInWithPassword: async ({
        email,
        password,
      }: {
        email: string;
        password: string;
      }) => {
        if (nextAuthError) {
          const err = nextAuthError;
          nextAuthError = null;
          return { data: { user: null, session: null }, error: err };
        }
        const registered = emailUsers.get(email.toLowerCase());
        if (registered && registered.password !== password) {
          return {
            data: { user: null, session: null },
            error: { status: 400, message: 'Invalid login credentials' },
          };
        }
        const userId = registered?.id ?? `email-user-${email.toLowerCase()}`;
        if (!registered) {
          emailUsers.set(email.toLowerCase(), { id: userId, password });
        }
        currentUser = { id: userId, email, is_anonymous: false };
        const session = makeSession();
        for (const cb of listeners) {
          cb('SIGNED_IN', session);
        }
        return { data: { user: session!.user, session }, error: null };
      },
      signUp: async ({
        email,
        password,
      }: {
        email: string;
        password: string;
      }) => {
        if (nextAuthError) {
          const err = nextAuthError;
          nextAuthError = null;
          return { data: { user: null, session: null }, error: err };
        }
        const userId = `email-user-${email.toLowerCase()}`;
        emailUsers.set(email.toLowerCase(), { id: userId, password });
        const user = { id: userId, email, is_anonymous: false };
        if (requireEmailConfirmation) {
          return { data: { user, session: null }, error: null };
        }
        currentUser = user;
        const session = makeSession();
        for (const cb of listeners) {
          cb('SIGNED_IN', session);
        }
        return { data: { user, session }, error: null };
      },
      signOut: async () => {
        currentUser = null;
        for (const cb of listeners) {
          cb('SIGNED_OUT', null);
        }
        return { error: null };
      },
      onAuthStateChange: (
        cb: (
          event: string,
          session: {
            user: { id: string; email?: string; is_anonymous: boolean };
          } | null,
        ) => void,
      ) => {
        listeners.add(cb);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                listeners.delete(cb);
              },
            },
          },
        };
      },
    },
    from: (table: keyof SharedMockDatabase) => createQueryBuilder(table),
  } as unknown as SupabaseClient;

  return {
    client,
    setSessionUser: (userId, isAnonymous = true) => {
      currentUser = userId ? { id: userId, is_anonymous: isAnonymous } : null;
      const session = makeSession();
      for (const cb of listeners) {
        cb(currentUser ? 'SIGNED_IN' : 'SIGNED_OUT', session);
      }
    },
    simulateSignOut: () => {
      currentUser = null;
      for (const cb of listeners) {
        cb('SIGNED_OUT', null);
      }
    },
    setNextAuthError: (err) => {
      nextAuthError = err;
    },
    setNextQueryError: (err) => {
      nextQueryError = err;
    },
    setRequireEmailConfirmation: (val) => {
      requireEmailConfirmation = val;
    },
  };
}

describe('SupabaseStorageAdapter Phase 2 Auth, Isolation & Strict Errors', () => {
  it('handles explicit anonymous sign-in, session persistence across reload, auth failures, and session expiry recovery', async () => {
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      nextAnonymousUserId: () => 'user-uuid-001',
    });

    const adapter1 = new SupabaseStorageAdapter({ client: mockHandle.client });
    expect(adapter1.getMode()).toBe('supabase');

    // Phase 2: restoreSession() returns 'unauthenticated' when no session exists,
    // and loadState() throws AUTH_FAILED instead of auto-signing-in silently.
    const initialAuth = await adapter1.restoreSession();
    expect(initialAuth.status).toBe('unauthenticated');
    await expect(adapter1.loadState()).rejects.toMatchObject({
      name: 'SupabaseStorageError',
      code: 'AUTH_FAILED',
    });

    // Explicit anonymous sign-in authenticates and allows loadState() to create clean production profile
    const anonRes = await adapter1.signInAnonymously();
    expect(anonRes.status).toBe('authenticated');
    expect(anonRes.userId).toBe('user-uuid-001');

    const state1 = await adapter1.loadState();
    expect(adapter1.getAuthState()).toEqual({
      status: 'authenticated',
      userId: 'user-uuid-001',
      isAnonymous: true,
    });
    expect(state1.profile.id).toBe('worker-user-uuid-001');
    expect(state1.isDemoMode).toBe(false);
    expect(state1.workRecords).toHaveLength(0);

    // Reload with a fresh adapter sharing the persisted session
    const adapter2 = new SupabaseStorageAdapter({ client: mockHandle.client });
    const restored = await adapter2.restoreSession();
    expect(restored.status).toBe('authenticated');
    const state2 = await adapter2.loadState();
    expect(state2.profile.id).toBe('worker-user-uuid-001');
    expect(adapter2.getAuthState().userId).toBe('user-uuid-001');

    // Session expiry via unexpected SIGNED_OUT updates authState to 'expired',
    // and retryAuth() recovers once a session is available again
    const seenStatuses: string[] = [];
    const unsubscribe = adapter2.onAuthStateChange((s) => seenStatuses.push(s.status));
    mockHandle.simulateSignOut();
    expect(adapter2.getAuthState().status).toBe('expired');
    expect(seenStatuses).toContain('expired');

    mockHandle.setSessionUser('user-uuid-001', true);
    const recovered = await adapter2.retryAuth();
    expect(recovered.status).toBe('authenticated');

    // Explicit signOut() transitions cleanly to 'unauthenticated' (not 'expired')
    await adapter2.signOut();
    expect(adapter2.getAuthState().status).toBe('unauthenticated');

    unsubscribe();
    adapter1.dispose();
    adapter2.dispose();

    // Auth failure throws SupabaseStorageError('AUTH_FAILED') and sets error authState
    const failingMock = createStatefulMockSupabaseClient(db);
    failingMock.setNextAuthError({
      status: 400,
      message: 'Session read failed',
    });
    const failingAdapter = new SupabaseStorageAdapter({ client: failingMock.client });
    await expect(failingAdapter.loadState()).rejects.toMatchObject({
      name: 'SupabaseStorageError',
      code: 'AUTH_FAILED',
    });
    expect(failingAdapter.getAuthState().status).toBe('error');
    failingAdapter.dispose();
  });

  it('creates and updates production worker profile without seeding demo data', async () => {
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      initialUserId: 'prod-user-100',
    });
    const adapter = new SupabaseStorageAdapter({ client: mockHandle.client });

    const initial = await adapter.loadState();
    expect(initial.isDemoMode).toBe(false);
    expect(initial.profile.id).toBe('worker-prod-user-100');
    expect(initial.profile.isDemoProfile).toBe(false);
    expect(initial.employers).toHaveLength(0);
    expect(initial.workRecords).toHaveLength(0);
    expect(initial.transactions).toHaveLength(0);

    const updated = await adapter.saveProfile({
      ...initial.profile,
      name: 'Suresh Behera',
      location: 'Puri, Odisha',
      defaultDailyWage: 750,
    });
    expect(updated.name).toBe('Suresh Behera');

    // Verify persisted in DB across fresh reload
    const reloaded = await new SupabaseStorageAdapter({
      client: mockHandle.client,
    }).loadState();
    expect(reloaded.profile.name).toBe('Suresh Behera');
    expect(reloaded.profile.defaultDailyWage).toBe(750);
    expect(reloaded.isDemoMode).toBe(false);
    adapter.dispose();
  });

  it('throws classified SupabaseStorageError (SCHEMA_MISSING, RLS_DENIED, CONSTRAINT_ERROR) with zero silent localStorage fallback', async () => {
    window.localStorage.clear();
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      initialUserId: 'strict-user-1',
    });
    const adapter = new SupabaseStorageAdapter({ client: mockHandle.client });
    await adapter.loadState();

    // 1. SCHEMA_MISSING (404 / PGRST205)
    mockHandle.setNextQueryError({
      code: 'PGRST205',
      status: 404,
      message: "Could not find the table 'public.work_records' in the schema cache",
    });
    await expect(
      adapter.upsertWorkRecord({
        id: 'w-err-1',
        date: '2026-11-28',
        employerId: 'emp-1',
        employerName: 'Test Site',
        hoursWorked: 8,
        dailyWage: 600,
        overtimeHours: 0,
        overtimePay: 0,
        confirmed: true,
        source: 'manual',
        createdAt: '2026-11-28T10:00:00Z',
        updatedAt: '2026-11-28T10:00:00Z',
      }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof SupabaseStorageError && err.code === 'SCHEMA_MISSING',
    );
    expect(adapter.getMode()).toBe('supabase');
    expect(window.localStorage.length).toBe(0);

    // 2. RLS_DENIED (42501)
    mockHandle.setNextQueryError({
      code: '42501',
      status: 403,
      message: 'new row violates row-level security policy',
    });
    await expect(adapter.deleteTransaction('tx-1')).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof SupabaseStorageError && err.code === 'RLS_DENIED',
    );

    // 3. CONSTRAINT_ERROR (23503 ON DELETE RESTRICT when employer has work records)
    await adapter.upsertEmployer({
      id: 'emp-strict-1',
      name: 'Kalinga Site',
    });
    await adapter.upsertWorkRecord({
      id: 'work-strict-1',
      date: '2026-11-28',
      employerId: 'emp-strict-1',
      employerName: 'Kalinga Site',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
      confirmed: true,
      source: 'manual',
      createdAt: '2026-11-28T10:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
    });

    await expect(adapter.deleteEmployer('emp-strict-1')).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof SupabaseStorageError && err.code === 'CONSTRAINT_ERROR',
    );
    expect(adapter.getMode()).toBe('supabase');
    expect(window.localStorage.length).toBe(0);
    adapter.dispose();
  });

  it('isolates two separate users (User A vs User B) across CRUD, resetToDemo, RLS, and wage balance calculations', async () => {
    const db = createSharedMockDatabase();
    const mockA = createStatefulMockSupabaseClient(db, {
      initialUserId: 'user-a-uuid',
    });
    const mockB = createStatefulMockSupabaseClient(db, {
      initialUserId: 'user-b-uuid',
    });

    const adapterA = new SupabaseStorageAdapter({ client: mockA.client });
    const adapterB = new SupabaseStorageAdapter({ client: mockB.client });

    // Both users initialize independently
    const initA = await adapterA.loadState();
    const initB = await adapterB.loadState();
    expect(initA.profile.id).toBe('worker-user-a-uuid');
    expect(initB.profile.id).toBe('worker-user-b-uuid');

    // Both users run resetToDemo() without PK collisions (scoped IDs)
    const demoA = await adapterA.resetToDemo();
    const demoB = await adapterB.resetToDemo();
    expect(demoA.isDemoMode).toBe(true);
    expect(demoB.isDemoMode).toBe(true);
    expect(demoA.employers[0].id).toContain('user-a-uuid:');
    expect(demoB.employers[0].id).toContain('user-b-uuid:');

    // User A adds a ₹900 work record and ₹200 wage payment
    await adapterA.upsertWorkRecord({
      id: 'user-a-extra-work',
      date: '2026-11-28',
      employerId: demoA.employers[0].id,
      employerName: demoA.employers[0].name,
      hoursWorked: 8,
      dailyWage: 900,
      overtimeHours: 0,
      overtimePay: 0,
      confirmed: true,
      source: 'manual',
      createdAt: '2026-11-28T18:00:00Z',
      updatedAt: '2026-11-28T18:00:00Z',
    });
    await adapterA.upsertTransaction({
      id: 'user-a-extra-pay',
      date: '2026-11-28',
      type: 'wage_payment',
      amount: 200,
      employerId: demoA.employers[0].id,
      employerName: demoA.employers[0].name,
      description: 'Extra cash payment',
      confirmed: true,
      source: 'manual',
      createdAt: '2026-11-28T19:00:00Z',
      updatedAt: '2026-11-28T19:00:00Z',
    });

    // User B adds a ₹1,500 advance (should NOT affect User A or User B outstandingBalance)
    await adapterB.upsertTransaction({
      id: 'user-b-extra-adv',
      date: '2026-11-28',
      type: 'advance',
      amount: 1500,
      employerId: demoB.employers[0].id,
      employerName: demoB.employers[0].name,
      description: 'User B advance',
      confirmed: true,
      source: 'manual',
      createdAt: '2026-11-28T15:00:00Z',
      updatedAt: '2026-11-28T15:00:00Z',
    });

    // Reload both users independently
    const reloadedA = await new SupabaseStorageAdapter({
      client: mockA.client,
    }).loadState();
    const reloadedB = await new SupabaseStorageAdapter({
      client: mockB.client,
    }).loadState();

    // RLS isolation: User A cannot see User B's rows and vice versa
    expect(reloadedA.workRecords).toHaveLength(13);
    expect(reloadedB.workRecords).toHaveLength(12);
    expect(
      reloadedA.transactions.some((tx) => tx.id === 'user-b-extra-adv'),
    ).toBe(false);
    expect(
      reloadedB.workRecords.some((r) => r.id === 'user-a-extra-work'),
    ).toBe(false);

    // User A cannot overwrite User B's primary key under RLS / PK constraints
    await expect(
      adapterA.upsertWorkRecord({
        ...reloadedB.workRecords[0],
        dailyWage: 9999,
      }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof SupabaseStorageError &&
        (err.code === 'RLS_DENIED' || err.code === 'CONSTRAINT_ERROR'),
    );

    // Independent wage balance summaries
    const summaryA = calculateBalanceSummary(
      reloadedA.workRecords,
      reloadedA.transactions,
    );
    const summaryB = calculateBalanceSummary(
      reloadedB.workRecords,
      reloadedB.transactions,
    );

    // Demo baseline: earnings 8300, wagePayments 4700, recovery 400, adjustment +150 -> outstanding 3350, openAdvances 1100
    // User A: +900 earnings, +200 wagePayments -> earnings 9200, outstanding 3350 + 900 - 200 = 4050
    expect(summaryA.totalEarnings).toBe(9200);
    expect(summaryA.outstandingBalance).toBe(4050);

    // User B: +1500 advance -> earnings 8300, outstanding stays 3350, openAdvances 2600
    expect(summaryB.totalEarnings).toBe(8300);
    expect(summaryB.outstandingBalance).toBe(3350);
    expect(summaryB.openAdvanceBalance).toBe(2600);

    adapterA.dispose();
    adapterB.dispose();
  });

  it('renders KaamHisaabProvider UI with Cloud Synced vs Cloud Demo badges and error/retry recovery', async () => {
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      initialUserId: 'ui-cloud-user',
    });
    const adapter = new SupabaseStorageAdapter({ client: mockHandle.client });
    storageOverrides.adapter = adapter;

    try {
      render(createElement(App));

      // Wait for initial clean production profile load and switch to English
      await screen.findByRole('heading', { name: /KaamHisaab Worker/i });
      fireEvent.click(screen.getByRole('button', { name: 'English (English)' }));
      await screen.findByRole('heading', { name: /Welcome, KaamHisaab Worker/i });

      // Production mode badge appears in header
      expect(
        screen.getByText('Cloud Synced (Supabase)'),
      ).toBeInTheDocument();

      // Navigate to Profile -> check auth badge & switch to Cloud Demo via Reset Demo Data
      const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
      fireEvent.click(within(nav).getByRole('button', { name: 'Profile' }));
      await screen.findByRole('heading', {
        level: 1,
        name: 'Worker Profile & Settings',
      });

      expect(
        screen.getByText(/Secure cloud session active/i),
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Reset Demo Data' }));
      const resetDialog = await screen.findByRole('dialog');
      fireEvent.click(
        within(resetDialog).getByRole('button', { name: 'Reset Demo Data' }),
      );

      await waitFor(() => {
        expect(
          screen.getAllByText('Cloud Demo (Supabase)').length,
        ).toBeGreaterThanOrEqual(1);
      });

      // Simulate session expiry -> error banner + Reconnect button appear; clicking Reconnect recovers
      act(() => {
        mockHandle.simulateSignOut();
      });

      const alertBanner = await screen.findByRole('alert');
      expect(alertBanner).toHaveTextContent(/Session expired/i);

      mockHandle.setSessionUser('ui-cloud-user', true);
      const reconnectButtons = screen.getAllByRole('button', {
        name: 'Reconnect',
      });
      fireEvent.click(reconnectButtons[0]);

      await waitFor(() => {
        expect(
          screen.getByText(/Secure cloud session active/i),
        ).toBeInTheDocument();
      });
    } finally {
      storageOverrides.adapter = null;
      adapter.dispose();
    }
  });

  it('supports Phase 2 Public Demo and Real User Login entry flows from LandingPage and AuthPage', async () => {
    window.localStorage.clear();
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      nextAnonymousUserId: () => 'guest-trial-user',
    });
    const adapter = new SupabaseStorageAdapter({ client: mockHandle.client });
    storageOverrides.adapter = adapter;

    try {
      render(createElement(App));

      // 1. Unauthenticated with Supabase configured -> starts on LandingPage in English by default
      const startDemoBtn = await screen.findByRole('button', {
        name: /Explore Demo/i,
      });
      expect(
        screen.getByRole('button', { name: /Sign In \/ Create Account/i }),
      ).toBeInTheDocument();
      expect(document.documentElement.lang).toBe('en');

      // Language selection persists across unmount/remount
      fireEvent.click(screen.getByRole('button', { name: 'ଓଡ଼ିଆ (Odia)' }));
      expect(await screen.findByRole('button', { name: /ଡେମୋ ଆରମ୍ଭ କରନ୍ତୁ/i })).toBeInTheDocument();
      expect(window.localStorage.getItem('kaamhisaab_language')).toBe('or');

      // Switch back to English
      fireEvent.click(screen.getByRole('button', { name: 'English (English)' }));
      expect(await screen.findByRole('button', { name: /Explore Demo/i })).toBeInTheDocument();

      // 2. Click Explore Demo -> enters LocalStorage demo mode without Supabase login
      fireEvent.click(startDemoBtn);
      await screen.findByRole('heading', { name: /Welcome, Ramesh Majhi/i });

      // Exit Demo returns to LandingPage
      fireEvent.click(
        screen.getAllByRole('button', { name: /Exit Demo/i })[0],
      );
      await screen.findByRole('button', { name: /Sign In \/ Create Account/i });

      // 3. Click Sign In / Create Account -> navigates to AuthPage
      fireEvent.click(
        screen.getByRole('button', { name: /Sign In \/ Create Account/i }),
      );
      await screen.findByRole('heading', { name: 'Your KaamHisaab Account' });

      // Phone tab shows planned notice
      fireEvent.click(screen.getByRole('tab', { name: 'Phone OTP' }));
      expect(screen.getByText('Phone OTP Login (Coming Soon)')).toBeInTheDocument();

      // Register tab supports validation + email confirmation notice
      mockHandle.setRequireEmailConfirmation(true);
      fireEvent.click(screen.getByRole('tab', { name: 'Create Account' }));
      fireEvent.change(screen.getByLabelText('Full Name'), {
        target: { value: 'Bikash Swain' },
      });
      fireEvent.change(screen.getByLabelText('Email Address'), {
        target: { value: 'bikash@example.com' },
      });
      fireEvent.change(screen.getByLabelText('Password'), {
        target: { value: 'secret123' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
      expect(
        await screen.findByText(/Account created! Please check your email inbox/i),
      ).toBeInTheDocument();

      // Sign In tab supports show/hide password and authenticates -> Cloud Synced mode
      fireEvent.click(screen.getByRole('tab', { name: 'Sign In' }));
      const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
      expect(passwordInput.type).toBe('password');
      fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
      expect(passwordInput.type).toBe('text');

      fireEvent.change(screen.getByLabelText('Email Address'), {
        target: { value: 'bikash@example.com' },
      });
      fireEvent.change(passwordInput, {
        target: { value: 'secret123' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

      await screen.findByRole('heading', { name: /Welcome, KaamHisaab Worker/i });
      expect(
        await screen.findByText('Cloud Synced (Supabase)'),
      ).toBeInTheDocument();

      // Sign Out logs out cleanly and returns to LandingPage
      fireEvent.click(
        screen.getAllByRole('button', { name: /Sign Out/i })[0],
      );
      await screen.findByRole('button', { name: /Sign In \/ Create Account/i });
      expect(adapter.getAuthState().status).toBe('unauthenticated');
    } finally {
      storageOverrides.adapter = null;
      adapter.dispose();
    }
  });

  it('resolves or creates a real employer before saving work records on fresh Supabase accounts (no FK violation)', async () => {
    window.localStorage.clear();
    const db = createSharedMockDatabase();
    const mockHandle = createStatefulMockSupabaseClient(db, {
      initialUserId: 'fresh-fk-user',
    });
    const adapter = new SupabaseStorageAdapter({ client: mockHandle.client });
    storageOverrides.adapter = adapter;

    try {
      const view = render(createElement(App));
      await screen.findByRole('heading', { name: /Welcome, KaamHisaab Worker/i });

      // 1. Fresh account has 0 employers; save via Voice Assistant without any pre-existing employer
      fireEvent.click(
        within(
          screen.getByRole('navigation', { name: 'Primary Navigation' }),
        ).getByRole('button', { name: 'Voice' }),
      );
      const transcriptInput = await screen.findByPlaceholderText(
        /Type or edit what you said/i,
      );
      fireEvent.change(transcriptInput, {
        target: { value: 'Today I worked 8 hours for 600 rupees' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Parse Text' }));
      fireEvent.click(await screen.findByRole('button', { name: 'Confirm & Save' }));

      await waitFor(() => {
        expect(db.employers.length).toBe(1);
        expect(db.work_records.length).toBe(1);
      });
      expect(db.employers[0].name).toBe('General Site');
      expect(db.employers[0].id).not.toBe('emp-general');
      expect(db.work_records[0].employer_id).toBe(db.employers[0].id);

      // 2. Navigate to Work Records: save with existing employer AND with a newly added employer
      fireEvent.click(
        within(
          screen.getByRole('navigation', { name: 'Primary Navigation' }),
        ).getByRole('button', { name: 'Work' }),
      );
      await screen.findByRole('heading', { name: 'Work Records' });

      // Save with existing employer (General Site)
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      await waitFor(() => {
        expect(db.work_records.length).toBe(2);
      });

      // Add a new employer via Quick Add Employer and save a record with it
      fireEvent.click(screen.getByRole('button', { name: /Quick Add Employer/i }));
      fireEvent.change(screen.getByPlaceholderText(/Employer or contractor name/i), {
        target: { value: 'Odisha Infra Co' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Add' }));
      await waitFor(() => {
        expect(db.employers.some((e) => e.name === 'Odisha Infra Co')).toBe(true);
      });

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      await waitFor(() => {
        expect(db.work_records.length).toBe(3);
      });
      const newEmp = db.employers.find((e) => e.name === 'Odisha Infra Co')!;
      expect(db.work_records.some((r) => r.employer_id === newEmp.id)).toBe(true);

      // 3. Update an existing work record via History confirm toggle
      fireEvent.click(
        within(
          screen.getByRole('navigation', { name: 'Primary Navigation' }),
        ).getByRole('button', { name: 'History' }),
      );
      await screen.findByRole('heading', { name: 'Work & Payment History' });
      const confirmButtons = screen.getAllByRole('button', { name: 'Unconfirm' });
      fireEvent.click(confirmButtons[0]);
      await waitFor(() => {
        expect(db.work_records.some((r) => !r.confirmed)).toBe(true);
      });

      // 4. Reload (unmount & remount) -> all employers and work records persist from Supabase
      view.unmount();
      render(createElement(App));
      await screen.findByRole('heading', { name: /Welcome, KaamHisaab Worker/i });
      expect(screen.getAllByText(/General Site/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Odisha Infra Co/i).length).toBeGreaterThanOrEqual(1);
      expect(db.employers).toHaveLength(2);
      expect(db.work_records).toHaveLength(3);
    } finally {
      storageOverrides.adapter = null;
      adapter.dispose();
    }
  });
});
