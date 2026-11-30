import { createDemoState } from '@/data/demoData';
import type {
  Employer,
  FinancialTransaction,
  KaamHisaabState,
  StorageAdapter,
  StorageMode,
  WorkerProfile,
  WorkRecord,
} from '@/types/kaamhisaab';

export const LOCAL_STORAGE_KEY = 'kaamhisaab_v1_state';

let memoryFallbackState: KaamHisaabState | null = null;

function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const probeKey = '__kaamhisaab_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function cloneState(state: KaamHisaabState): KaamHisaabState {
  return JSON.parse(JSON.stringify(state)) as KaamHisaabState;
}

function isValidState(value: unknown): value is KaamHisaabState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<KaamHisaabState>;
  const profile = candidate.profile as Partial<WorkerProfile> | undefined;
  return (
    typeof candidate.version === 'number' &&
    Boolean(
      profile &&
        typeof profile === 'object' &&
        typeof profile.id === 'string' &&
        typeof profile.name === 'string',
    ) &&
    Array.isArray(candidate.employers) &&
    Array.isArray(candidate.workRecords) &&
    Array.isArray(candidate.transactions)
  );
}

export class LocalStorageAdapter implements StorageAdapter {
  private readonly storageKey: string;

  constructor(storageKey: string = LOCAL_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  getMode(): StorageMode {
    return 'local';
  }

  private readRawState(): KaamHisaabState {
    if (isLocalStorageAvailable()) {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isValidState(parsed)) {
            return parsed;
          }
        }
      } catch {
        // Fall through and reseed demo data if stored JSON is corrupted or unreadable
      }
      const seeded = createDemoState();
      this.writeRawState(seeded);
      return seeded;
    }

    if (!memoryFallbackState) {
      memoryFallbackState = createDemoState();
    }
    return cloneState(memoryFallbackState);
  }

  private writeRawState(state: KaamHisaabState): KaamHisaabState {
    const nextState: KaamHisaabState = {
      ...state,
      lastUpdatedAt: new Date().toISOString(),
    };
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify(nextState));
      } catch {
        memoryFallbackState = cloneState(nextState);
      }
    } else {
      memoryFallbackState = cloneState(nextState);
    }
    return cloneState(nextState);
  }

  async loadState(): Promise<KaamHisaabState> {
    return cloneState(this.readRawState());
  }

  async saveProfile(profile: WorkerProfile): Promise<WorkerProfile> {
    const state = this.readRawState();
    const updatedProfile: WorkerProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    this.writeRawState({
      ...state,
      profile: updatedProfile,
    });
    return { ...updatedProfile };
  }

  async upsertWorkRecord(record: WorkRecord): Promise<WorkRecord> {
    const state = this.readRawState();
    const now = new Date().toISOString();
    const existingIdx = state.workRecords.findIndex((item) => item.id === record.id);
    const saved: WorkRecord = {
      ...record,
      createdAt: record.createdAt || now,
      updatedAt: now,
    };

    const nextWorkRecords =
      existingIdx >= 0
        ? state.workRecords.map((item, idx) => (idx === existingIdx ? saved : item))
        : [saved, ...state.workRecords];

    this.writeRawState({
      ...state,
      workRecords: nextWorkRecords,
    });
    return { ...saved };
  }

  async deleteWorkRecord(id: string): Promise<void> {
    const state = this.readRawState();
    this.writeRawState({
      ...state,
      workRecords: state.workRecords.filter((item) => item.id !== id),
    });
  }

  async upsertTransaction(
    transaction: FinancialTransaction,
  ): Promise<FinancialTransaction> {
    const state = this.readRawState();
    const now = new Date().toISOString();
    const existingIdx = state.transactions.findIndex((item) => item.id === transaction.id);
    const saved: FinancialTransaction = {
      ...transaction,
      createdAt: transaction.createdAt || now,
      updatedAt: now,
    };

    const nextTransactions =
      existingIdx >= 0
        ? state.transactions.map((item, idx) => (idx === existingIdx ? saved : item))
        : [saved, ...state.transactions];

    this.writeRawState({
      ...state,
      transactions: nextTransactions,
    });
    return { ...saved };
  }

  async deleteTransaction(id: string): Promise<void> {
    const state = this.readRawState();
    this.writeRawState({
      ...state,
      transactions: state.transactions.filter((item) => item.id !== id),
    });
  }

  async upsertEmployer(employer: Employer): Promise<Employer> {
    const state = this.readRawState();
    const existingIdx = state.employers.findIndex((item) => item.id === employer.id);
    const saved: Employer = { ...employer };

    const nextEmployers =
      existingIdx >= 0
        ? state.employers.map((item, idx) => (idx === existingIdx ? saved : item))
        : [...state.employers, saved];

    this.writeRawState({
      ...state,
      employers: nextEmployers,
    });
    return { ...saved };
  }

  async deleteEmployer(id: string): Promise<void> {
    const state = this.readRawState();
    this.writeRawState({
      ...state,
      employers: state.employers.filter((item) => item.id !== id),
    });
  }

  async resetToDemo(): Promise<KaamHisaabState> {
    const demoState = createDemoState();
    return this.writeRawState(demoState);
  }

  async exportJson(): Promise<string> {
    const state = await this.loadState();
    return JSON.stringify(state, null, 2);
  }
}
