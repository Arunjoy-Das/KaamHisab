import { getSavedLanguage } from '@/lib/i18n/languageStorage';
import type {
  Employer,
  FinancialTransaction,
  KaamHisaabState,
  WorkerProfile,
  WorkRecord,
} from '@/types/kaamhisaab';

export const DEMO_WORKER_ID = 'worker-ramesh-majhi';

export interface DemoDataOptions {
  userId?: string;
  isDemoMode?: boolean;
}

function scopeId(rawId: string, userId?: string): string {
  return userId ? `${userId}:${rawId}` : rawId;
}

export function getWorkerIdForUser(userId?: string): string {
  return userId ? `worker-${userId}` : DEMO_WORKER_ID;
}

/**
 * Returns a YYYY-MM-DD date string in local time offset by `daysAgo` days.
 */
export function getRelativeLocalDate(daysAgo: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRelativeIsoTimestamp(daysAgo: number, hour = 18): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
}

export function createProductionWorkerProfile(userId: string): WorkerProfile {
  const now = new Date().toISOString();
  return {
    id: getWorkerIdForUser(userId),
    name: 'KaamHisaab Worker',
    trade: 'Mason / Rajmistri',
    location: 'Cuttack, Odisha',
    defaultDailyWage: 600,
    defaultOvertimeRatePerHour: 100,
    preferredLanguage: getSavedLanguage(),
    isDemoProfile: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function createDemoProfile(options?: DemoDataOptions): WorkerProfile {
  const timestamp = getRelativeIsoTimestamp(14, 8);
  const isDemo = options?.isDemoMode ?? true;
  return {
    id: getWorkerIdForUser(options?.userId),
    name: 'Ramesh Majhi',
    phone: '+91 98610 42108',
    trade: 'Mason / Rajmistri',
    location: 'Cuttack, Odisha',
    defaultDailyWage: 600,
    defaultOvertimeRatePerHour: 100,
    preferredLanguage: getSavedLanguage(),
    isDemoProfile: isDemo,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createDemoEmployers(options?: Pick<DemoDataOptions, 'userId'>): Employer[] {
  const userId = options?.userId;
  return [
    {
      id: scopeId('emp-kalinga-infra', userId),
      name: 'Kalinga Infra Builders',
      siteLocation: 'CDA Sector 9, Cuttack',
      contactPhone: '+91 94370 11223',
      defaultDailyWage: 600,
    },
    {
      id: scopeId('emp-sahoo-sons', userId),
      name: 'Sahoo & Sons Construction',
      siteLocation: 'Patia, Bhubaneswar',
      contactPhone: '+91 94371 55890',
      defaultDailyWage: 650,
    },
    {
      id: scopeId('emp-odisha-metro', userId),
      name: 'Odisha Metro Site-4',
      siteLocation: 'Trisulia Bridge Junction',
      contactPhone: '+91 99372 80412',
      defaultDailyWage: 600,
    },
  ];
}

export function createDemoWorkRecords(options?: Pick<DemoDataOptions, 'userId'>): WorkRecord[] {
  const userId = options?.userId;
  const kalingaId = scopeId('emp-kalinga-infra', userId);
  const sahooId = scopeId('emp-sahoo-sons', userId);
  const metroId = scopeId('emp-odisha-metro', userId);

  return [
    {
      id: scopeId('work-demo-01', userId),
      date: getRelativeLocalDate(13),
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 2,
      overtimePay: 200,
      notes: 'Boundary wall brick masonry and curing (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(13, 19),
      updatedAt: getRelativeIsoTimestamp(13, 19),
    },
    {
      id: scopeId('work-demo-02', userId),
      date: getRelativeLocalDate(12),
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'First-floor pillar plastering (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(12, 18),
      updatedAt: getRelativeIsoTimestamp(12, 18),
    },
    {
      id: scopeId('work-demo-03', userId),
      date: getRelativeLocalDate(11),
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      hoursWorked: 8,
      dailyWage: 650,
      overtimeHours: 1,
      overtimePay: 100,
      notes: 'Staircase shuttering & leveling (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(11, 19),
      updatedAt: getRelativeIsoTimestamp(11, 19),
    },
    {
      id: scopeId('work-demo-04', userId),
      date: getRelativeLocalDate(10),
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      hoursWorked: 8,
      dailyWage: 650,
      overtimeHours: 2,
      overtimePay: 200,
      notes: 'Slab casting preparation with team (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(10, 20),
      updatedAt: getRelativeIsoTimestamp(10, 20),
    },
    {
      id: scopeId('work-demo-05', userId),
      date: getRelativeLocalDate(9),
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'Compound gate pillar alignment (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(9, 18),
      updatedAt: getRelativeIsoTimestamp(9, 18),
    },
    {
      id: scopeId('work-demo-06', userId),
      date: getRelativeLocalDate(8),
      employerId: metroId,
      employerName: 'Odisha Metro Site-4',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 1,
      overtimePay: 100,
      notes: 'Pier cap concrete finishing (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(8, 19),
      updatedAt: getRelativeIsoTimestamp(8, 19),
    },
    {
      id: scopeId('work-demo-07', userId),
      date: getRelativeLocalDate(6),
      employerId: metroId,
      employerName: 'Odisha Metro Site-4',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 1,
      overtimePay: 100,
      notes: 'Drainage culvert wall brickwork (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(6, 19),
      updatedAt: getRelativeIsoTimestamp(6, 19),
    },
    {
      id: scopeId('work-demo-08', userId),
      date: getRelativeLocalDate(5),
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      hoursWorked: 8,
      dailyWage: 650,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'Kitchen & bathroom wall tiling base (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(5, 18),
      updatedAt: getRelativeIsoTimestamp(5, 18),
    },
    {
      id: scopeId('work-demo-09', userId),
      date: getRelativeLocalDate(4),
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 2,
      overtimePay: 200,
      notes: 'Roof parapet plastering, late shift (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(4, 20),
      updatedAt: getRelativeIsoTimestamp(4, 20),
    },
    {
      id: scopeId('work-demo-10', userId),
      date: getRelativeLocalDate(3),
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      hoursWorked: 8,
      dailyWage: 650,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'Balcony railing grouting (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(3, 18),
      updatedAt: getRelativeIsoTimestamp(3, 18),
    },
    {
      id: scopeId('work-demo-11', userId),
      date: getRelativeLocalDate(2),
      employerId: metroId,
      employerName: 'Odisha Metro Site-4',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'Walkway kerb stone setting (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(2, 18),
      updatedAt: getRelativeIsoTimestamp(2, 18),
    },
    {
      id: scopeId('work-demo-12', userId),
      date: getRelativeLocalDate(1),
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
      notes: 'Main entrance steps finishing (Demo entry)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(1, 18),
      updatedAt: getRelativeIsoTimestamp(1, 18),
    },
  ];
}

export function createDemoTransactions(
  options?: Pick<DemoDataOptions, 'userId'>,
): FinancialTransaction[] {
  const userId = options?.userId;
  const kalingaId = scopeId('emp-kalinga-infra', userId);
  const sahooId = scopeId('emp-sahoo-sons', userId);
  const metroId = scopeId('emp-odisha-metro', userId);
  const adv1Id = scopeId('tx-demo-adv-01', userId);

  return [
    {
      id: adv1Id,
      date: getRelativeLocalDate(11),
      type: 'advance',
      amount: 1000,
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      description: 'Advance taken for household & medical expenses (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(11, 13),
      updatedAt: getRelativeIsoTimestamp(11, 13),
    },
    {
      id: scopeId('tx-demo-pay-01', userId),
      date: getRelativeLocalDate(8),
      type: 'wage_payment',
      amount: 2000,
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      description: 'Weekly cash wage settlement (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(8, 20),
      updatedAt: getRelativeIsoTimestamp(8, 20),
    },
    {
      id: scopeId('tx-demo-rec-01', userId),
      date: getRelativeLocalDate(8),
      type: 'advance_recovery',
      amount: 400,
      employerId: kalingaId,
      employerName: 'Kalinga Infra Builders',
      relatedAdvanceId: adv1Id,
      description: 'Partial advance recovery from weekly settlement (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(8, 20),
      updatedAt: getRelativeIsoTimestamp(8, 20),
    },
    {
      id: scopeId('tx-demo-pay-02', userId),
      date: getRelativeLocalDate(5),
      type: 'wage_payment',
      amount: 1500,
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      description: 'UPI payment from Sahoo & Sons supervisor (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(5, 19),
      updatedAt: getRelativeIsoTimestamp(5, 19),
    },
    {
      id: scopeId('tx-demo-adv-02', userId),
      date: getRelativeLocalDate(4),
      type: 'advance',
      amount: 500,
      employerId: metroId,
      employerName: 'Odisha Metro Site-4',
      description: 'Mid-week kharcha advance (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(4, 14),
      updatedAt: getRelativeIsoTimestamp(4, 14),
    },
    {
      id: scopeId('tx-demo-pay-03', userId),
      date: getRelativeLocalDate(2),
      type: 'wage_payment',
      amount: 1200,
      employerId: metroId,
      employerName: 'Odisha Metro Site-4',
      description: 'Cash wage payment at Trisulia site (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(2, 19),
      updatedAt: getRelativeIsoTimestamp(2, 19),
    },
    {
      id: scopeId('tx-demo-adj-01', userId),
      date: getRelativeLocalDate(2),
      type: 'adjustment',
      amount: 150,
      employerId: sahooId,
      employerName: 'Sahoo & Sons Construction',
      description: 'Site travel & masonry tool allowance adjustment (Demo)',
      confirmed: true,
      source: 'demo',
      createdAt: getRelativeIsoTimestamp(2, 20),
      updatedAt: getRelativeIsoTimestamp(2, 20),
    },
  ];
}

export function createDemoState(options?: DemoDataOptions): KaamHisaabState {
  const isDemoMode = options?.isDemoMode ?? true;
  return {
    version: 1,
    profile: createDemoProfile({ userId: options?.userId, isDemoMode }),
    employers: createDemoEmployers({ userId: options?.userId }),
    workRecords: createDemoWorkRecords({ userId: options?.userId }),
    transactions: createDemoTransactions({ userId: options?.userId }),
    isDemoMode,
    lastUpdatedAt: new Date().toISOString(),
  };
}
