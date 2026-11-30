import type {
  EarningsPeriodSummary,
  EmployerBalanceSummary,
  FinancialTransaction,
  WorkRecord,
} from '@/types/kaamhisaab';
import {
  calculateEmployerBreakdown,
  isValidIsoDate,
  roundCurrency,
  roundHours,
} from './calculations';

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function getTodayLocalIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, deltaDays: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays, 12, 0, 0, 0);
  return next;
}

function resolveReferenceDate(referenceDate?: string): Date {
  if (referenceDate && isValidIsoDate(referenceDate)) {
    return parseLocalDate(referenceDate);
  }
  return parseLocalDate(getTodayLocalIso());
}

function formatShortDay(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  return `${date.getDate()} ${MONTH_SHORT_NAMES[date.getMonth()]}`;
}

function formatWeekRangeLabel(startIso: string, endIso: string): string {
  const start = parseLocalDate(startIso);
  const end = parseLocalDate(endIso);
  const startMonth = MONTH_SHORT_NAMES[start.getMonth()];
  const endMonth = MONTH_SHORT_NAMES[end.getMonth()];
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${startMonth}`;
  }
  return `${start.getDate()} ${startMonth}–${end.getDate()} ${endMonth}`;
}

function formatMonthLabel(year: number, monthIndex: number): string {
  return `${MONTH_SHORT_NAMES[monthIndex]} ${year}`;
}

function getMondayOfWeek(date: Date): Date {
  const dayOfWeek = date.getDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  return addDays(date, -daysSinceMonday);
}

interface PeriodBucketSpec {
  key: string;
  label: string;
  periodStart: string;
  periodEnd: string;
}

function aggregatePeriods(
  buckets: PeriodBucketSpec[],
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
  getBucketKeyForDate: (date: string) => string,
): EarningsPeriodSummary[] {
  interface MutableBucket {
    spec: PeriodBucketSpec;
    workDates: Set<string>;
    hoursWorked: number;
    overtimeHours: number;
    workEarnings: number;
    overtimeEarnings: number;
    wagePayments: number;
    advances: number;
    advanceRecoveries: number;
    adjustments: number;
  }

  const bucketMap = new Map<string, MutableBucket>();
  for (const spec of buckets) {
    bucketMap.set(spec.key, {
      spec,
      workDates: new Set<string>(),
      hoursWorked: 0,
      overtimeHours: 0,
      workEarnings: 0,
      overtimeEarnings: 0,
      wagePayments: 0,
      advances: 0,
      advanceRecoveries: 0,
      adjustments: 0,
    });
  }

  for (const record of workRecords) {
    if (!record.confirmed || !isValidIsoDate(record.date)) continue;
    const bucket = bucketMap.get(getBucketKeyForDate(record.date));
    if (!bucket) continue;

    bucket.workDates.add(record.date);
    bucket.hoursWorked += record.hoursWorked;
    bucket.overtimeHours += record.overtimeHours;
    bucket.workEarnings += record.dailyWage;
    bucket.overtimeEarnings += record.overtimePay;
  }

  for (const tx of transactions) {
    if (!tx.confirmed || !isValidIsoDate(tx.date)) continue;
    const bucket = bucketMap.get(getBucketKeyForDate(tx.date));
    if (!bucket) continue;

    switch (tx.type) {
      case 'wage_payment':
        bucket.wagePayments += tx.amount;
        break;
      case 'advance':
        bucket.advances += tx.amount;
        break;
      case 'advance_recovery':
        bucket.advanceRecoveries += tx.amount;
        break;
      case 'adjustment':
        bucket.adjustments += tx.amount;
        break;
    }
  }

  return buckets.map((spec) => {
    const bucket = bucketMap.get(spec.key)!;
    const workEarnings = roundCurrency(bucket.workEarnings);
    const overtimeEarnings = roundCurrency(bucket.overtimeEarnings);
    const totalEarnings = roundCurrency(workEarnings + overtimeEarnings);
    const wagePayments = roundCurrency(bucket.wagePayments);
    const advances = roundCurrency(bucket.advances);
    const advanceRecoveries = roundCurrency(bucket.advanceRecoveries);
    const adjustments = roundCurrency(bucket.adjustments);
    const netBalanceChange = roundCurrency(
      totalEarnings - wagePayments - advanceRecoveries + adjustments,
    );

    return {
      key: spec.key,
      label: spec.label,
      periodStart: spec.periodStart,
      periodEnd: spec.periodEnd,
      workDays: bucket.workDates.size,
      hoursWorked: roundHours(bucket.hoursWorked),
      overtimeHours: roundHours(bucket.overtimeHours),
      workEarnings,
      overtimeEarnings,
      totalEarnings,
      wagePayments,
      advances,
      advanceRecoveries,
      adjustments,
      netBalanceChange,
    };
  });
}

/**
 * Builds chronological daily summaries ending on `referenceDate` (defaults to today).
 * Only confirmed records contribute to financial totals.
 */
export function buildDailySummaries(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
  days = 14,
  referenceDate?: string,
): EarningsPeriodSummary[] {
  if (!Number.isFinite(days)) return [];
  const count = Math.floor(days);
  if (count <= 0) return [];

  const end = resolveReferenceDate(referenceDate);
  const buckets: PeriodBucketSpec[] = [];

  for (let offset = count - 1; offset >= 0; offset--) {
    const dayDate = addDays(end, -offset);
    const iso = formatLocalDate(dayDate);
    buckets.push({
      key: iso,
      label: formatShortDay(iso),
      periodStart: iso,
      periodEnd: iso,
    });
  }

  return aggregatePeriods(buckets, workRecords, transactions, (date) => date);
}

/**
 * Builds chronological Monday–Sunday weekly summaries ending with the week
 * containing `referenceDate` (defaults to today).
 */
export function buildWeeklySummaries(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
  weeks = 6,
  referenceDate?: string,
): EarningsPeriodSummary[] {
  if (!Number.isFinite(weeks)) return [];
  const count = Math.floor(weeks);
  if (count <= 0) return [];

  const ref = resolveReferenceDate(referenceDate);
  const currentWeekMonday = getMondayOfWeek(ref);
  const buckets: PeriodBucketSpec[] = [];

  for (let offset = count - 1; offset >= 0; offset--) {
    const monday = addDays(currentWeekMonday, -offset * 7);
    const sunday = addDays(monday, 6);
    const startIso = formatLocalDate(monday);
    const endIso = formatLocalDate(sunday);
    buckets.push({
      key: startIso,
      label: formatWeekRangeLabel(startIso, endIso),
      periodStart: startIso,
      periodEnd: endIso,
    });
  }

  return aggregatePeriods(buckets, workRecords, transactions, (date) =>
    formatLocalDate(getMondayOfWeek(parseLocalDate(date))),
  );
}

/**
 * Builds chronological calendar-month summaries ending with the month
 * containing `referenceDate` (defaults to today).
 */
export function buildMonthlySummaries(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
  months = 6,
  referenceDate?: string,
): EarningsPeriodSummary[] {
  if (!Number.isFinite(months)) return [];
  const count = Math.floor(months);
  if (count <= 0) return [];

  const ref = resolveReferenceDate(referenceDate);
  const refYear = ref.getFullYear();
  const refMonth = ref.getMonth();
  const buckets: PeriodBucketSpec[] = [];

  for (let offset = count - 1; offset >= 0; offset--) {
    const monthStart = new Date(refYear, refMonth - offset, 1, 12, 0, 0, 0);
    const year = monthStart.getFullYear();
    const monthIndex = monthStart.getMonth();
    const monthEnd = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0);
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

    buckets.push({
      key,
      label: formatMonthLabel(year, monthIndex),
      periodStart: formatLocalDate(monthStart),
      periodEnd: formatLocalDate(monthEnd),
    });
  }

  return aggregatePeriods(buckets, workRecords, transactions, (date) => date.slice(0, 7));
}

/**
 * Builds employer-wise financial breakdown from confirmed work and transaction records.
 */
export function buildEmployerBreakdown(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
): EmployerBalanceSummary[] {
  return calculateEmployerBreakdown(workRecords, transactions);
}
