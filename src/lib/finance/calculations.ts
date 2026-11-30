import type {
  BalanceExplanationItem,
  BalanceSummary,
  EmployerBalanceSummary,
  FinancialTransaction,
  TransactionType,
  WorkRecord,
} from '@/types/kaamhisaab';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  fieldErrors: Record<string, string>;
}

export interface AdvanceRecoveryValidationResult extends ValidationResult {
  openAdvanceBalance: number;
  maxRecoverableForTarget: number;
}

export interface WorkRecordValidationInput {
  date?: string;
  employerId?: string;
  employerName?: string;
  hoursWorked?: number;
  dailyWage?: number;
  overtimeHours?: number;
  overtimePay?: number;
}

export interface TransactionValidationInput {
  date?: string;
  type?: TransactionType | string;
  amount?: number;
  relatedAdvanceId?: string;
  description?: string;
}

const VALID_TRANSACTION_TYPES: ReadonlySet<string> = new Set<TransactionType>([
  'wage_payment',
  'advance',
  'advance_recovery',
  'adjustment',
]);

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Rounds currency amounts to 2 decimal places accurately and avoids -0.
 */
export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * 100 + Math.sign(value) * 1e-9) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Rounds hour totals to 2 decimal places accurately and avoids -0.
 */
export function roundHours(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * 100 + Math.sign(value) * 1e-9) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidIsoDate(dateStr: string | undefined | null): boolean {
  if (typeof dateStr !== 'string') return false;
  const match = ISO_DATE_REGEX.exec(dateStr.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const check = new Date(year, month - 1, day, 12, 0, 0, 0);
  return (
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day
  );
}

/**
 * Calculates the unrecovered advance balance:
 *   openAdvanceBalance = confirmed advances taken - confirmed advance recoveries.
 *
 * Keeping advances separate from wage payments and only deducting confirmed
 * `advance_recovery` entries from payable wages prevents double deductions.
 */
export function calculateOpenAdvanceBalance(
  transactions: FinancialTransaction[],
  employerId?: string,
): number {
  let advancesTaken = 0;
  let recoveries = 0;

  for (const tx of transactions) {
    if (!tx.confirmed) continue;
    if (employerId && tx.employerId !== employerId) continue;

    if (tx.type === 'advance') {
      advancesTaken += tx.amount;
    } else if (tx.type === 'advance_recovery') {
      recoveries += tx.amount;
    }
  }

  return roundCurrency(advancesTaken - recoveries);
}

/**
 * Validates whether a proposed advance recovery amount is safe to apply
 * without causing over-recovery or double deduction against open advances.
 */
export function validateAdvanceRecovery(
  transactions: FinancialTransaction[],
  recoveryAmount: number,
  relatedAdvanceId?: string,
  excludeTransactionId?: string,
): AdvanceRecoveryValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  const activeTransactions = excludeTransactionId
    ? transactions.filter((tx) => tx.id !== excludeTransactionId)
    : transactions;

  const openAdvanceBalance = calculateOpenAdvanceBalance(activeTransactions);
  let maxRecoverableForTarget = Math.max(0, openAdvanceBalance);

  if (typeof recoveryAmount !== 'number' || !Number.isFinite(recoveryAmount) || recoveryAmount <= 0) {
    const msg = 'Advance recovery amount must be greater than 0.';
    errors.push(msg);
    fieldErrors.amount = msg;
  }

  if (relatedAdvanceId) {
    const targetAdvance = activeTransactions.find(
      (tx) => tx.id === relatedAdvanceId && tx.type === 'advance',
    );

    if (!targetAdvance) {
      const msg = 'Referenced advance record could not be found.';
      errors.push(msg);
      fieldErrors.relatedAdvanceId = msg;
    } else if (!targetAdvance.confirmed) {
      const msg = 'Cannot recover against an unconfirmed advance record.';
      errors.push(msg);
      fieldErrors.relatedAdvanceId = msg;
    } else {
      const alreadyRecoveredForTarget = activeTransactions
        .filter((tx) => tx.confirmed && tx.type === 'advance_recovery' && tx.relatedAdvanceId === relatedAdvanceId)
        .reduce((sum, tx) => sum + tx.amount, 0);

      const remainingOnTarget = roundCurrency(
        Math.max(0, targetAdvance.amount - alreadyRecoveredForTarget),
      );
      maxRecoverableForTarget = roundCurrency(
        Math.min(remainingOnTarget, Math.max(0, openAdvanceBalance)),
      );

      if (Number.isFinite(recoveryAmount) && recoveryAmount > maxRecoverableForTarget) {
        const msg = `Recovery amount (${roundCurrency(recoveryAmount)}) exceeds remaining balance (${maxRecoverableForTarget}) on the selected advance.`;
        errors.push(msg);
        fieldErrors.amount = msg;
      }
    }
  } else if (Number.isFinite(recoveryAmount) && recoveryAmount > openAdvanceBalance) {
    const msg = `Recovery amount (${roundCurrency(recoveryAmount)}) exceeds open advance balance (${Math.max(0, openAdvanceBalance)}).`;
    errors.push(msg);
    fieldErrors.amount = msg;
  }

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
    openAdvanceBalance,
    maxRecoverableForTarget,
  };
}

/**
 * Validates input fields for creating or updating a WorkRecord.
 */
export function validateWorkRecordInput(input: WorkRecordValidationInput): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  if (!isValidIsoDate(input.date)) {
    const msg = 'A valid date in YYYY-MM-DD format is required.';
    errors.push(msg);
    fieldErrors.date = msg;
  }

  const hasEmployerId = typeof input.employerId === 'string' && input.employerId.trim().length > 0;
  const hasEmployerName = typeof input.employerName === 'string' && input.employerName.trim().length > 0;
  if (!hasEmployerId && !hasEmployerName) {
    const msg = 'Employer or site name is required.';
    errors.push(msg);
    fieldErrors.employerId = msg;
  }

  const hoursWorked = input.hoursWorked ?? 0;
  if (typeof input.hoursWorked !== 'number' || !Number.isFinite(input.hoursWorked) || hoursWorked < 0) {
    const msg = 'Hours worked cannot be negative.';
    errors.push(msg);
    fieldErrors.hoursWorked = msg;
  } else if (hoursWorked > 24) {
    const msg = 'Hours worked in a single day cannot exceed 24.';
    errors.push(msg);
    fieldErrors.hoursWorked = msg;
  }

  const overtimeHours = input.overtimeHours ?? 0;
  if (
    input.overtimeHours !== undefined &&
    (typeof input.overtimeHours !== 'number' || !Number.isFinite(input.overtimeHours) || overtimeHours < 0)
  ) {
    const msg = 'Overtime hours cannot be negative.';
    errors.push(msg);
    fieldErrors.overtimeHours = msg;
  } else if (overtimeHours > 24) {
    const msg = 'Overtime hours in a single day cannot exceed 24.';
    errors.push(msg);
    fieldErrors.overtimeHours = msg;
  }

  if (
    Number.isFinite(hoursWorked) &&
    Number.isFinite(overtimeHours) &&
    hoursWorked >= 0 &&
    overtimeHours >= 0 &&
    hoursWorked === 0 &&
    overtimeHours === 0
  ) {
    const msg = 'Work record must include at least regular hours or overtime hours.';
    errors.push(msg);
    if (!fieldErrors.hoursWorked) fieldErrors.hoursWorked = msg;
  }

  if (
    Number.isFinite(hoursWorked) &&
    Number.isFinite(overtimeHours) &&
    hoursWorked + overtimeHours > 24
  ) {
    const msg = 'Combined regular and overtime hours cannot exceed 24 hours in a day.';
    errors.push(msg);
    if (!fieldErrors.overtimeHours) fieldErrors.overtimeHours = msg;
  }

  const dailyWage = input.dailyWage ?? 0;
  if (typeof input.dailyWage !== 'number' || !Number.isFinite(input.dailyWage) || dailyWage < 0) {
    const msg = 'Daily wage cannot be negative.';
    errors.push(msg);
    fieldErrors.dailyWage = msg;
  }

  const overtimePay = input.overtimePay ?? 0;
  if (
    input.overtimePay !== undefined &&
    (typeof input.overtimePay !== 'number' || !Number.isFinite(input.overtimePay) || overtimePay < 0)
  ) {
    const msg = 'Overtime pay cannot be negative.';
    errors.push(msg);
    fieldErrors.overtimePay = msg;
  }

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

/**
 * Validates input fields for creating or updating a FinancialTransaction.
 * If `existingTransactions` is provided and `type === 'advance_recovery'`,
 * also enforces advance-recovery bounds to prevent double deductions.
 */
export function validateTransactionInput(
  input: TransactionValidationInput,
  existingTransactions?: FinancialTransaction[],
  excludeTransactionId?: string,
): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  if (!isValidIsoDate(input.date)) {
    const msg = 'A valid date in YYYY-MM-DD format is required.';
    errors.push(msg);
    fieldErrors.date = msg;
  }

  if (typeof input.type !== 'string' || !VALID_TRANSACTION_TYPES.has(input.type)) {
    const msg = 'Transaction type must be wage_payment, advance, advance_recovery, or adjustment.';
    errors.push(msg);
    fieldErrors.type = msg;
  }

  if (typeof input.amount !== 'number' || !Number.isFinite(input.amount)) {
    const msg = 'Transaction amount must be a valid number.';
    errors.push(msg);
    fieldErrors.amount = msg;
  } else if (input.type === 'adjustment') {
    if (input.amount === 0) {
      const msg = 'Adjustment amount cannot be 0.';
      errors.push(msg);
      fieldErrors.amount = msg;
    }
  } else if (input.amount <= 0) {
    const msg = 'Amount must be greater than 0.';
    errors.push(msg);
    fieldErrors.amount = msg;
  }

  if (typeof input.description !== 'string' || input.description.trim().length === 0) {
    const msg = 'A short description is required for audit clarity.';
    errors.push(msg);
    fieldErrors.description = msg;
  }

  if (
    input.type === 'advance_recovery' &&
    existingTransactions &&
    typeof input.amount === 'number' &&
    Number.isFinite(input.amount) &&
    input.amount > 0
  ) {
    const recoveryCheck = validateAdvanceRecovery(
      existingTransactions,
      input.amount,
      input.relatedAdvanceId,
      excludeTransactionId,
    );
    if (!recoveryCheck.valid) {
      for (const err of recoveryCheck.errors) {
        if (!errors.includes(err)) errors.push(err);
      }
      for (const [field, msg] of Object.entries(recoveryCheck.fieldErrors)) {
        if (!fieldErrors[field]) fieldErrors[field] = msg;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

interface MutableEmployerAcc {
  employerId: string;
  employerName: string;
  dates: Set<string>;
  totalHoursWorked: number;
  totalOvertimeHours: number;
  workEarnings: number;
  overtimeEarnings: number;
  wagePayments: number;
  advancesTaken: number;
  advanceRecoveries: number;
  adjustments: number;
}

const UNASSIGNED_EMPLOYER_ID = '__unassigned__';
const UNASSIGNED_EMPLOYER_NAME = 'General / Unassigned';

/**
 * Computes confirmed financial totals grouped by employer.
 */
export function calculateEmployerBreakdown(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
): EmployerBalanceSummary[] {
  const map = new Map<string, MutableEmployerAcc>();

  const getOrCreate = (employerId?: string, employerName?: string): MutableEmployerAcc => {
    const id = employerId?.trim() || UNASSIGNED_EMPLOYER_ID;
    const name = employerName?.trim() || (id === UNASSIGNED_EMPLOYER_ID ? UNASSIGNED_EMPLOYER_NAME : id);
    let acc = map.get(id);
    if (!acc) {
      acc = {
        employerId: id,
        employerName: name,
        dates: new Set<string>(),
        totalHoursWorked: 0,
        totalOvertimeHours: 0,
        workEarnings: 0,
        overtimeEarnings: 0,
        wagePayments: 0,
        advancesTaken: 0,
        advanceRecoveries: 0,
        adjustments: 0,
      };
      map.set(id, acc);
    } else if (acc.employerName === acc.employerId && name !== acc.employerId) {
      acc.employerName = name;
    }
    return acc;
  };

  for (const record of workRecords) {
    if (!record.confirmed) continue;
    const acc = getOrCreate(record.employerId, record.employerName);
    acc.dates.add(record.date);
    acc.totalHoursWorked += record.hoursWorked;
    acc.totalOvertimeHours += record.overtimeHours;
    acc.workEarnings += record.dailyWage;
    acc.overtimeEarnings += record.overtimePay;
  }

  for (const tx of transactions) {
    if (!tx.confirmed) continue;
    const acc = getOrCreate(tx.employerId, tx.employerName);
    switch (tx.type) {
      case 'wage_payment':
        acc.wagePayments += tx.amount;
        break;
      case 'advance':
        acc.advancesTaken += tx.amount;
        break;
      case 'advance_recovery':
        acc.advanceRecoveries += tx.amount;
        break;
      case 'adjustment':
        acc.adjustments += tx.amount;
        break;
    }
  }

  const summaries: EmployerBalanceSummary[] = [];
  for (const acc of map.values()) {
    const workEarnings = roundCurrency(acc.workEarnings);
    const overtimeEarnings = roundCurrency(acc.overtimeEarnings);
    const totalEarnings = roundCurrency(workEarnings + overtimeEarnings);
    const wagePayments = roundCurrency(acc.wagePayments);
    const advancesTaken = roundCurrency(acc.advancesTaken);
    const advanceRecoveries = roundCurrency(acc.advanceRecoveries);
    const openAdvanceBalance = roundCurrency(advancesTaken - advanceRecoveries);
    const adjustments = roundCurrency(acc.adjustments);
    const outstandingBalance = roundCurrency(
      totalEarnings - wagePayments - advanceRecoveries + adjustments,
    );

    summaries.push({
      employerId: acc.employerId,
      employerName: acc.employerName,
      workDays: acc.dates.size,
      totalHoursWorked: roundHours(acc.totalHoursWorked),
      totalOvertimeHours: roundHours(acc.totalOvertimeHours),
      workEarnings,
      overtimeEarnings,
      totalEarnings,
      wagePayments,
      advancesTaken,
      advanceRecoveries,
      openAdvanceBalance,
      adjustments,
      outstandingBalance,
    });
  }

  return summaries.sort((a, b) => {
    if (b.outstandingBalance !== a.outstandingBalance) {
      return b.outstandingBalance - a.outstandingBalance;
    }
    if (b.totalEarnings !== a.totalEarnings) {
      return b.totalEarnings - a.totalEarnings;
    }
    return a.employerName.localeCompare(b.employerName);
  });
}

/**
 * Calculates the complete deterministic worker financial balance summary.
 *
 * Core formula:
 *   totalEarnings = confirmedWorkEarnings + confirmedOvertimeEarnings
 *   outstandingBalance = totalEarnings - confirmedWagePayments - recoverableAdvanceDeductions + applicableAdjustments
 *   openAdvanceBalance = totalAdvancesTaken - recoverableAdvanceDeductions
 *   netPayableAfterOpenAdvances = outstandingBalance - max(0, openAdvanceBalance)
 *
 * Unconfirmed records are excluded from confirmed totals and surfaced separately
 * in `unconfirmedEarnings`, `unconfirmedWorkCount`, and `unconfirmedTransactionCount`.
 */
export function calculateBalanceSummary(
  workRecords: WorkRecord[],
  transactions: FinancialTransaction[],
): BalanceSummary {
  let confirmedWorkEarnings = 0;
  let confirmedOvertimeEarnings = 0;
  let unconfirmedEarnings = 0;
  let unconfirmedWorkCount = 0;
  let totalHoursWorked = 0;
  let totalOvertimeHours = 0;
  const confirmedDates = new Set<string>();

  const explanationEntries: Array<{ sortDate: string; sortTs: string; item: BalanceExplanationItem }> = [];

  for (const record of workRecords) {
    if (!record.confirmed) {
      unconfirmedWorkCount += 1;
      unconfirmedEarnings += record.dailyWage + record.overtimePay;
      continue;
    }

    confirmedDates.add(record.date);
    confirmedWorkEarnings += record.dailyWage;
    confirmedOvertimeEarnings += record.overtimePay;
    totalHoursWorked += record.hoursWorked;
    totalOvertimeHours += record.overtimeHours;

    explanationEntries.push({
      sortDate: record.date,
      sortTs: record.createdAt,
      item: {
        id: `exp-work-${record.id}`,
        date: record.date,
        category: 'work',
        label: 'Work Wage',
        amount: roundCurrency(record.dailyWage),
        sign: '+',
        employerName: record.employerName,
        description: record.notes || `${record.hoursWorked}h regular shift`,
        recordId: record.id,
      },
    });

    if (record.overtimePay > 0 || record.overtimeHours > 0) {
      explanationEntries.push({
        sortDate: record.date,
        sortTs: record.createdAt,
        item: {
          id: `exp-ot-${record.id}`,
          date: record.date,
          category: 'overtime',
          label: 'Overtime Pay',
          amount: roundCurrency(record.overtimePay),
          sign: '+',
          employerName: record.employerName,
          description: `${record.overtimeHours}h overtime`,
          recordId: record.id,
        },
      });
    }
  }

  let confirmedWagePayments = 0;
  let totalAdvancesTaken = 0;
  let recoverableAdvanceDeductions = 0;
  let applicableAdjustments = 0;
  let unconfirmedTransactionCount = 0;

  for (const tx of transactions) {
    if (!tx.confirmed) {
      unconfirmedTransactionCount += 1;
      continue;
    }

    switch (tx.type) {
      case 'wage_payment':
        confirmedWagePayments += tx.amount;
        explanationEntries.push({
          sortDate: tx.date,
          sortTs: tx.createdAt,
          item: {
            id: `exp-tx-${tx.id}`,
            date: tx.date,
            category: 'wage_payment',
            label: 'Wage Payment',
            amount: roundCurrency(tx.amount),
            sign: '-',
            employerName: tx.employerName,
            description: tx.description,
            recordId: tx.id,
          },
        });
        break;
      case 'advance':
        totalAdvancesTaken += tx.amount;
        explanationEntries.push({
          sortDate: tx.date,
          sortTs: tx.createdAt,
          item: {
            id: `exp-tx-${tx.id}`,
            date: tx.date,
            category: 'advance',
            label: 'Advance Taken (Tracked Separately)',
            amount: roundCurrency(tx.amount),
            sign: '=',
            employerName: tx.employerName,
            description: `${tx.description} [Not deducted until advance recovery]`,
            recordId: tx.id,
          },
        });
        break;
      case 'advance_recovery':
        recoverableAdvanceDeductions += tx.amount;
        explanationEntries.push({
          sortDate: tx.date,
          sortTs: tx.createdAt,
          item: {
            id: `exp-tx-${tx.id}`,
            date: tx.date,
            category: 'advance_recovery',
            label: 'Advance Deduction',
            amount: roundCurrency(tx.amount),
            sign: '-',
            employerName: tx.employerName,
            description: tx.description,
            recordId: tx.id,
          },
        });
        break;
      case 'adjustment':
        applicableAdjustments += tx.amount;
        explanationEntries.push({
          sortDate: tx.date,
          sortTs: tx.createdAt,
          item: {
            id: `exp-tx-${tx.id}`,
            date: tx.date,
            category: 'adjustment',
            label: tx.amount >= 0 ? 'Positive Adjustment' : 'Deduction Adjustment',
            amount: roundCurrency(Math.abs(tx.amount)),
            sign: tx.amount >= 0 ? '+' : '-',
            employerName: tx.employerName,
            description: tx.description,
            recordId: tx.id,
          },
        });
        break;
    }
  }

  const roundedWorkEarnings = roundCurrency(confirmedWorkEarnings);
  const roundedOvertimeEarnings = roundCurrency(confirmedOvertimeEarnings);
  const totalEarnings = roundCurrency(roundedWorkEarnings + roundedOvertimeEarnings);
  const roundedWagePayments = roundCurrency(confirmedWagePayments);
  const roundedAdvancesTaken = roundCurrency(totalAdvancesTaken);
  const roundedAdvanceDeductions = roundCurrency(recoverableAdvanceDeductions);
  const openAdvanceBalance = roundCurrency(roundedAdvancesTaken - roundedAdvanceDeductions);
  const roundedAdjustments = roundCurrency(applicableAdjustments);

  const outstandingBalance = roundCurrency(
    totalEarnings - roundedWagePayments - roundedAdvanceDeductions + roundedAdjustments,
  );
  const netPayableAfterOpenAdvances = roundCurrency(
    outstandingBalance - Math.max(0, openAdvanceBalance),
  );

  explanationEntries.sort((a, b) => {
    const dateDiff = a.sortDate.localeCompare(b.sortDate);
    if (dateDiff !== 0) return dateDiff;
    return a.sortTs.localeCompare(b.sortTs);
  });

  const explanation: BalanceExplanationItem[] = explanationEntries.map((entry) => entry.item);

  explanation.push({
    id: 'exp-net-outstanding',
    category: 'net',
    label: 'Gross Outstanding Wages',
    amount: outstandingBalance,
    sign: '=',
    description:
      'Total Earnings - Confirmed Wage Payments - Advance Deductions + Adjustments',
  });

  if (openAdvanceBalance > 0) {
    explanation.push({
      id: 'exp-net-after-open-advances',
      category: 'net',
      label: 'Net Payable After Open Advances',
      amount: netPayableAfterOpenAdvances,
      sign: '=',
      description: `Gross Outstanding (${outstandingBalance}) - Unrecovered Advances (${openAdvanceBalance})`,
    });
  }

  return {
    confirmedWorkEarnings: roundedWorkEarnings,
    confirmedOvertimeEarnings: roundedOvertimeEarnings,
    totalEarnings,
    confirmedWagePayments: roundedWagePayments,
    totalAdvancesTaken: roundedAdvancesTaken,
    recoverableAdvanceDeductions: roundedAdvanceDeductions,
    openAdvanceBalance,
    applicableAdjustments: roundedAdjustments,
    outstandingBalance,
    netPayableAfterOpenAdvances,
    unconfirmedEarnings: roundCurrency(unconfirmedEarnings),
    unconfirmedWorkCount,
    unconfirmedTransactionCount,
    recordedWorkingDays: confirmedDates.size,
    totalWorkRecordsCount: workRecords.length,
    totalHoursWorked: roundHours(totalHoursWorked),
    totalOvertimeHours: roundHours(totalOvertimeHours),
    explanation,
    byEmployer: calculateEmployerBreakdown(workRecords, transactions),
  };
}
