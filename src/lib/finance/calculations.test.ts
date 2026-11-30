import { describe, expect, it } from 'vitest';
import type { FinancialTransaction, WorkRecord } from '@/types/kaamhisaab';
import {
  calculateBalanceSummary,
  calculateOpenAdvanceBalance,
  isValidIsoDate,
  roundCurrency,
  roundHours,
  validateAdvanceRecovery,
  validateTransactionInput,
  validateWorkRecordInput,
} from './calculations';
import {
  buildDailySummaries,
  buildEmployerBreakdown,
  buildMonthlySummaries,
  buildWeeklySummaries,
} from './summaries';
import { createDemoTransactions, createDemoWorkRecords } from '@/data/demoData';

function makeWorkRecord(overrides: Partial<WorkRecord> = {}): WorkRecord {
  return {
    id: 'work-1',
    date: '2026-11-20',
    employerId: 'emp-1',
    employerName: 'Kalinga Infra Builders',
    hoursWorked: 8,
    dailyWage: 600,
    overtimeHours: 0,
    overtimePay: 0,
    confirmed: true,
    source: 'manual',
    createdAt: '2026-11-20T18:00:00.000Z',
    updatedAt: '2026-11-20T18:00:00.000Z',
    ...overrides,
  };
}

function makeTransaction(overrides: Partial<FinancialTransaction> = {}): FinancialTransaction {
  return {
    id: 'tx-1',
    date: '2026-11-20',
    type: 'wage_payment',
    amount: 500,
    employerId: 'emp-1',
    employerName: 'Kalinga Infra Builders',
    description: 'Cash payment',
    confirmed: true,
    source: 'manual',
    createdAt: '2026-11-20T19:00:00.000Z',
    updatedAt: '2026-11-20T19:00:00.000Z',
    ...overrides,
  };
}

describe('calculateBalanceSummary', () => {
  it('sums confirmed work and overtime earnings while excluding unconfirmed records', () => {
    const workRecords: WorkRecord[] = [
      makeWorkRecord({ id: 'w1', date: '2026-11-18', dailyWage: 600, overtimeHours: 2, overtimePay: 200, confirmed: true }),
      makeWorkRecord({ id: 'w2', date: '2026-11-18', dailyWage: 300, hoursWorked: 4, overtimeHours: 0, overtimePay: 0, confirmed: true }),
      makeWorkRecord({ id: 'w3', date: '2026-11-19', dailyWage: 650, overtimeHours: 1, overtimePay: 100, confirmed: false }),
    ];

    const summary = calculateBalanceSummary(workRecords, []);

    expect(summary.confirmedWorkEarnings).toBe(900);
    expect(summary.confirmedOvertimeEarnings).toBe(200);
    expect(summary.totalEarnings).toBe(1100);
    expect(summary.unconfirmedEarnings).toBe(750);
    expect(summary.unconfirmedWorkCount).toBe(1);
    expect(summary.recordedWorkingDays).toBe(1); // two confirmed records on same date = 1 working day
    expect(summary.totalWorkRecordsCount).toBe(3);
    expect(summary.totalHoursWorked).toBe(12);
    expect(summary.totalOvertimeHours).toBe(2);
    expect(summary.outstandingBalance).toBe(1100);
  });

  it('prevents double deduction between advances, advance recoveries, and wage payments', () => {
    const workRecords: WorkRecord[] = [
      makeWorkRecord({ id: 'w1', date: '2026-11-10', dailyWage: 600, overtimePay: 100, overtimeHours: 1 }),
      makeWorkRecord({ id: 'w2', date: '2026-11-11', dailyWage: 600, overtimePay: 0 }),
      makeWorkRecord({ id: 'w3', date: '2026-11-12', dailyWage: 600, overtimePay: 200, overtimeHours: 2 }),
    ];
    // Total earnings = 1800 + 300 = 2100

    const transactions: FinancialTransaction[] = [
      // Taking 1000 advance does NOT directly subtract from outstandingBalance
      makeTransaction({ id: 'adv-1', date: '2026-11-10', type: 'advance', amount: 1000, description: 'Medical advance' }),
      // Wage payment of 500
      makeTransaction({ id: 'pay-1', date: '2026-11-12', type: 'wage_payment', amount: 500, description: 'Weekly cash' }),
      // Confirmed recovery of 400 against adv-1
      makeTransaction({
        id: 'rec-1',
        date: '2026-11-12',
        type: 'advance_recovery',
        amount: 400,
        relatedAdvanceId: 'adv-1',
        description: 'Partial advance recovery',
      }),
      // Unconfirmed payment must not affect totals
      makeTransaction({ id: 'pay-unconf', date: '2026-11-12', type: 'wage_payment', amount: 300, confirmed: false, description: 'Pending UPI' }),
    ];

    const summary = calculateBalanceSummary(workRecords, transactions);

    expect(summary.totalEarnings).toBe(2100);
    expect(summary.confirmedWagePayments).toBe(500);
    expect(summary.totalAdvancesTaken).toBe(1000);
    expect(summary.recoverableAdvanceDeductions).toBe(400);
    expect(summary.openAdvanceBalance).toBe(600);
    // Outstanding balance = 2100 - 500 - 400 + 0 = 1200 (NOT 2100 - 500 - 1000 - 400!)
    expect(summary.outstandingBalance).toBe(1200);
    // Net payable after open advances = 1200 - 600 = 600
    expect(summary.netPayableAfterOpenAdvances).toBe(600);
    expect(summary.unconfirmedTransactionCount).toBe(1);
  });

  it('handles positive and negative adjustments and builds transaction-level explanations', () => {
    const workRecords = [
      makeWorkRecord({ id: 'w1', date: '2026-11-15', dailyWage: 600, overtimePay: 100, overtimeHours: 1 }),
    ];
    const transactions = [
      makeTransaction({ id: 'p1', date: '2026-11-15', type: 'wage_payment', amount: 200, description: 'Cash' }),
      makeTransaction({ id: 'adj-pos', date: '2026-11-16', type: 'adjustment', amount: 150, description: 'Travel allowance' }),
      makeTransaction({ id: 'adj-neg', date: '2026-11-17', type: 'adjustment', amount: -50, description: 'Tool damage correction' }),
    ];

    const summary = calculateBalanceSummary(workRecords, transactions);

    // 700 - 200 + (150 - 50) = 600
    expect(summary.applicableAdjustments).toBe(100);
    expect(summary.outstandingBalance).toBe(600);

    const workItem = summary.explanation.find((e) => e.id === 'exp-work-w1');
    const otItem = summary.explanation.find((e) => e.id === 'exp-ot-w1');
    const posAdjItem = summary.explanation.find((e) => e.id === 'exp-tx-adj-pos');
    const negAdjItem = summary.explanation.find((e) => e.id === 'exp-tx-adj-neg');
    const netItem = summary.explanation.find((e) => e.id === 'exp-net-outstanding');

    expect(workItem).toMatchObject({ sign: '+', amount: 600, category: 'work' });
    expect(otItem).toMatchObject({ sign: '+', amount: 100, category: 'overtime' });
    expect(posAdjItem).toMatchObject({ sign: '+', amount: 150, category: 'adjustment' });
    expect(negAdjItem).toMatchObject({ sign: '-', amount: 50, category: 'adjustment' });
    expect(netItem).toMatchObject({ sign: '=', amount: 600, category: 'net' });
  });

  it('produces consistent totals on demo data', () => {
    const work = createDemoWorkRecords();
    const txs = createDemoTransactions();
    const summary = calculateBalanceSummary(work, txs);

    expect(summary.recordedWorkingDays).toBe(12);
    expect(summary.confirmedWorkEarnings).toBe(7400);
    expect(summary.confirmedOvertimeEarnings).toBe(900);
    expect(summary.totalEarnings).toBe(8300);
    expect(summary.confirmedWagePayments).toBe(4700);
    expect(summary.totalAdvancesTaken).toBe(1500);
    expect(summary.recoverableAdvanceDeductions).toBe(400);
    expect(summary.openAdvanceBalance).toBe(1100);
    expect(summary.applicableAdjustments).toBe(150);
    expect(summary.outstandingBalance).toBe(3350);
    expect(summary.netPayableAfterOpenAdvances).toBe(2250);
    expect(summary.byEmployer).toHaveLength(3);
  });
});

describe('advance tracking & recovery validation', () => {
  const baseTransactions: FinancialTransaction[] = [
    makeTransaction({ id: 'adv-1', type: 'advance', amount: 1000, description: 'Advance 1' }),
    makeTransaction({
      id: 'rec-1',
      type: 'advance_recovery',
      amount: 400,
      relatedAdvanceId: 'adv-1',
      description: 'Recovery 1',
    }),
    makeTransaction({ id: 'adv-2', type: 'advance', amount: 500, confirmed: false, description: 'Unconfirmed advance' }),
  ];

  it('tracks open advance balance accurately', () => {
    expect(calculateOpenAdvanceBalance(baseTransactions)).toBe(600);
  });

  it('allows valid partial or remaining recovery and blocks over-recovery', () => {
    const validPartial = validateAdvanceRecovery(baseTransactions, 600, 'adv-1');
    expect(validPartial.valid).toBe(true);
    expect(validPartial.maxRecoverableForTarget).toBe(600);

    const overRecovery = validateAdvanceRecovery(baseTransactions, 700, 'adv-1');
    expect(overRecovery.valid).toBe(false);
    expect(overRecovery.errors[0]).toContain('exceeds remaining balance');

    const unconfirmedTarget = validateAdvanceRecovery(baseTransactions, 100, 'adv-2');
    expect(unconfirmedTarget.valid).toBe(false);
    expect(unconfirmedTarget.errors[0]).toContain('unconfirmed advance');

    // Editing rec-1 from 400 to 900 should allow up to 1000 when excluding rec-1
    const editExisting = validateAdvanceRecovery(baseTransactions, 900, 'adv-1', 'rec-1');
    expect(editExisting.valid).toBe(true);
    expect(editExisting.maxRecoverableForTarget).toBe(1000);
  });
});

describe('period and employer summaries', () => {
  const workRecords: WorkRecord[] = [
    makeWorkRecord({ id: 'w1', date: '2026-11-26', employerId: 'e1', employerName: 'Site A', dailyWage: 600, overtimePay: 100, overtimeHours: 1 }),
    makeWorkRecord({ id: 'w2', date: '2026-11-28', employerId: 'e2', employerName: 'Site B', dailyWage: 650, overtimePay: 0 }),
    makeWorkRecord({ id: 'w3', date: '2026-11-28', employerId: 'e1', employerName: 'Site A', dailyWage: 600, overtimePay: 0, confirmed: false }),
  ];

  const transactions: FinancialTransaction[] = [
    makeTransaction({ id: 't1', date: '2026-11-26', employerId: 'e1', employerName: 'Site A', type: 'advance', amount: 500, description: 'Adv' }),
    makeTransaction({ id: 't2', date: '2026-11-28', employerId: 'e1', employerName: 'Site A', type: 'wage_payment', amount: 300, description: 'Pay' }),
    makeTransaction({ id: 't3', date: '2026-11-28', employerId: 'e1', employerName: 'Site A', type: 'advance_recovery', amount: 200, description: 'Rec' }),
  ];

  it('builds chronological daily summaries ending on referenceDate', () => {
    const daily = buildDailySummaries(workRecords, transactions, 3, '2026-11-28');
    expect(daily).toHaveLength(3);
    expect(daily.map((d) => d.key)).toEqual(['2026-11-26', '2026-11-27', '2026-11-28']);

    expect(daily[0]).toMatchObject({
      workDays: 1,
      workEarnings: 600,
      overtimeEarnings: 100,
      totalEarnings: 700,
      advances: 500,
      wagePayments: 0,
      netBalanceChange: 700, // advance does not reduce payable wages
    });

    expect(daily[1]).toMatchObject({
      workDays: 0,
      totalEarnings: 0,
      netBalanceChange: 0,
    });

    expect(daily[2]).toMatchObject({
      workDays: 1, // w3 is unconfirmed
      totalEarnings: 650,
      wagePayments: 300,
      advanceRecoveries: 200,
      netBalanceChange: 150, // 650 - 300 - 200
    });
  });

  it('builds weekly and monthly summaries across boundaries', () => {
    const crossMonthWork = [
      makeWorkRecord({ id: 'wm1', date: '2026-10-31', dailyWage: 600, overtimePay: 0 }),
      makeWorkRecord({ id: 'wm2', date: '2026-11-02', dailyWage: 700, overtimePay: 100, overtimeHours: 1 }),
    ];

    const weekly = buildWeeklySummaries(crossMonthWork, [], 2, '2026-11-05');
    expect(weekly).toHaveLength(2);
    // 2026-11-05 is Thursday -> week starts Mon 2026-11-02; prior week starts Mon 2026-10-26 (includes 2026-10-31)
    expect(weekly[0].periodStart).toBe('2026-10-26');
    expect(weekly[0].totalEarnings).toBe(600);
    expect(weekly[1].periodStart).toBe('2026-11-02');
    expect(weekly[1].totalEarnings).toBe(800);

    const monthly = buildMonthlySummaries(crossMonthWork, [], 3, '2026-11-05');
    expect(monthly.map((m) => m.key)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(monthly[0].totalEarnings).toBe(0);
    expect(monthly[1].totalEarnings).toBe(600);
    expect(monthly[2].totalEarnings).toBe(800);
  });

  it('builds employer breakdown accurately', () => {
    const breakdown = buildEmployerBreakdown(workRecords, transactions);
    expect(breakdown).toHaveLength(2);

    const siteB = breakdown.find((b) => b.employerId === 'e2')!;
    const siteA = breakdown.find((b) => b.employerId === 'e1')!;

    expect(siteB.outstandingBalance).toBe(650);
    expect(siteA.totalEarnings).toBe(700);
    expect(siteA.advancesTaken).toBe(500);
    expect(siteA.advanceRecoveries).toBe(200);
    expect(siteA.openAdvanceBalance).toBe(300);
    expect(siteA.outstandingBalance).toBe(200); // 700 - 300 - 200
  });
});

describe('validation helpers', () => {
  it('validates calendar ISO dates strictly', () => {
    expect(isValidIsoDate('2026-11-28')).toBe(true);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(isValidIsoDate('2025-02-29')).toBe(false);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('28-11-2026')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('rejects invalid work record inputs (negative hours, negative wages, invalid dates, >24h)', () => {
    const bad = validateWorkRecordInput({
      date: '2026-02-30',
      employerId: '',
      hoursWorked: -2,
      dailyWage: -500,
      overtimeHours: -1,
      overtimePay: -50,
    });

    expect(bad.valid).toBe(false);
    expect(bad.fieldErrors.date).toBeDefined();
    expect(bad.fieldErrors.employerId).toBeDefined();
    expect(bad.fieldErrors.hoursWorked).toBeDefined();
    expect(bad.fieldErrors.dailyWage).toBeDefined();
    expect(bad.fieldErrors.overtimeHours).toBeDefined();
    expect(bad.fieldErrors.overtimePay).toBeDefined();

    const zeroHours = validateWorkRecordInput({
      date: '2026-11-28',
      employerId: 'emp-1',
      hoursWorked: 0,
      dailyWage: 600,
      overtimeHours: 0,
      overtimePay: 0,
    });
    expect(zeroHours.valid).toBe(false);

    const over24 = validateWorkRecordInput({
      date: '2026-11-28',
      employerId: 'emp-1',
      hoursWorked: 20,
      dailyWage: 600,
      overtimeHours: 6,
      overtimePay: 600,
    });
    expect(over24.valid).toBe(false);

    const good = validateWorkRecordInput({
      date: '2026-11-28',
      employerId: 'emp-1',
      hoursWorked: 8,
      dailyWage: 600,
      overtimeHours: 2,
      overtimePay: 200,
    });
    expect(good.valid).toBe(true);
    expect(good.errors).toHaveLength(0);
  });

  it('validates transaction inputs and enforces advance recovery limits', () => {
    const existing = [
      makeTransaction({ id: 'adv-1', type: 'advance', amount: 500, description: 'Advance' }),
    ];

    const negativePay = validateTransactionInput({
      date: '2026-11-28',
      type: 'wage_payment',
      amount: -100,
      description: 'Cash',
    });
    expect(negativePay.valid).toBe(false);
    expect(negativePay.fieldErrors.amount).toBeDefined();

    const zeroAdjustment = validateTransactionInput({
      date: '2026-11-28',
      type: 'adjustment',
      amount: 0,
      description: 'None',
    });
    expect(zeroAdjustment.valid).toBe(false);

    const validNegAdjustment = validateTransactionInput({
      date: '2026-11-28',
      type: 'adjustment',
      amount: -100,
      description: 'Deduction',
    });
    expect(validNegAdjustment.valid).toBe(true);

    const overRecovery = validateTransactionInput(
      {
        date: '2026-11-28',
        type: 'advance_recovery',
        amount: 600,
        relatedAdvanceId: 'adv-1',
        description: 'Too much recovery',
      },
      existing,
    );
    expect(overRecovery.valid).toBe(false);
    expect(overRecovery.fieldErrors.amount).toBeDefined();

    const validRecovery = validateTransactionInput(
      {
        date: '2026-11-28',
        type: 'advance_recovery',
        amount: 300,
        relatedAdvanceId: 'adv-1',
        description: 'Partial recovery',
      },
      existing,
    );
    expect(validRecovery.valid).toBe(true);
  });
});

describe('audit edge cases: rounding, partial/zero-hour days, multiple advances & unassigned items', () => {
  it('rounds floating-point currency and hours accurately without -0 or drift', () => {
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3);
    expect(roundCurrency(1.005)).toBe(1.01);
    expect(roundCurrency(-1.005)).toBe(-1.01);
    expect(Object.is(roundCurrency(-0), 0)).toBe(true);
    expect(Object.is(roundCurrency(-0), -0)).toBe(false);
    expect(roundCurrency(Number.NaN)).toBe(0);
    expect(roundHours(4.5 + 1.25)).toBe(5.75);

    const decimalWork: WorkRecord[] = [
      makeWorkRecord({
        id: 'dw1',
        date: '2026-11-21',
        hoursWorked: 4.5,
        dailyWage: 333.33,
        overtimeHours: 1.25,
        overtimePay: 111.11,
      }),
      makeWorkRecord({
        id: 'dw2',
        date: '2026-11-22',
        hoursWorked: 0,
        dailyWage: 0,
        overtimeHours: 2.5,
        overtimePay: 187.56,
      }),
    ];
    const decimalTxs: FinancialTransaction[] = [
      makeTransaction({ id: 'dt1', type: 'wage_payment', amount: 200.15, description: 'Part pay' }),
      makeTransaction({ id: 'dt2', type: 'adjustment', amount: -31.85, description: 'Tool deduction' }),
    ];

    const summary = calculateBalanceSummary(decimalWork, decimalTxs);
    expect(summary.totalHoursWorked).toBe(4.5);
    expect(summary.totalOvertimeHours).toBe(3.75);
    expect(summary.confirmedWorkEarnings).toBe(333.33);
    expect(summary.confirmedOvertimeEarnings).toBe(298.67);
    expect(summary.totalEarnings).toBe(632);
    expect(summary.outstandingBalance).toBe(400); // 632 - 200.15 - 31.85
  });

  it('allows overtime-only (0 regular hours) and partial-hour work records in validation', () => {
    const overtimeOnly = validateWorkRecordInput({
      date: '2026-11-22',
      employerId: 'emp-1',
      hoursWorked: 0,
      dailyWage: 0,
      overtimeHours: 2,
      overtimePay: 200,
    });
    expect(overtimeOnly.valid).toBe(true);

    const partialDay = validateWorkRecordInput({
      date: '2026-11-22',
      employerId: 'emp-1',
      hoursWorked: 4.5,
      dailyWage: 350,
      overtimeHours: 1.5,
      overtimePay: 150,
    });
    expect(partialDay.valid).toBe(true);
  });

  it('prevents over-recovery across multiple advances and mixed linked/unlinked recoveries', () => {
    const txs: FinancialTransaction[] = [
      makeTransaction({ id: 'adv-a', employerId: 'emp-1', type: 'advance', amount: 1000, description: 'Adv A' }),
      makeTransaction({ id: 'adv-b', employerId: 'emp-2', employerName: 'Sahoo', type: 'advance', amount: 500, description: 'Adv B' }),
      makeTransaction({ id: 'rec-a1', employerId: 'emp-1', type: 'advance_recovery', amount: 400, relatedAdvanceId: 'adv-a', description: 'Rec A1' }),
      makeTransaction({ id: 'rec-unlinked', employerId: 'emp-2', employerName: 'Sahoo', type: 'advance_recovery', amount: 450, description: 'Unlinked rec' }),
    ];

    // Total open advances = (1000 + 500) - (400 + 450) = 650
    expect(calculateOpenAdvanceBalance(txs)).toBe(650);
    expect(calculateOpenAdvanceBalance(txs, 'emp-1')).toBe(600);
    expect(calculateOpenAdvanceBalance(txs, 'emp-2')).toBe(50);

    // Remaining on adv-a is 600, and global open balance is 650 -> 600 is valid, 601 fails
    expect(validateAdvanceRecovery(txs, 600, 'adv-a').valid).toBe(true);
    expect(validateAdvanceRecovery(txs, 601, 'adv-a').valid).toBe(false);

    // If unlinked recoveries exceed other advances, target check also respects global open balance
    const tightTxs: FinancialTransaction[] = [
      makeTransaction({ id: 'adv-1', type: 'advance', amount: 1000, description: 'Adv 1' }),
      makeTransaction({ id: 'rec-u', type: 'advance_recovery', amount: 700, description: 'Unlinked rec' }),
    ];
    const check = validateAdvanceRecovery(tightTxs, 400, 'adv-1');
    expect(check.valid).toBe(false);
    expect(check.maxRecoverableForTarget).toBe(300);
  });

  it('handles unassigned employer transactions and non-positive summary periods safely', () => {
    const work = [makeWorkRecord({ id: 'w1', employerId: 'e1', employerName: 'Site A', dailyWage: 600 })];
    const txs = [
      makeTransaction({ id: 't-unassigned', employerId: undefined, employerName: undefined, type: 'adjustment', amount: 100, description: 'Bonus' }),
    ];

    const summary = calculateBalanceSummary(work, txs);
    expect(summary.byEmployer).toHaveLength(2);
    expect(summary.byEmployer.find((e) => e.employerId === '__unassigned__')?.adjustments).toBe(100);

    expect(buildDailySummaries(work, txs, 0)).toEqual([]);
    expect(buildWeeklySummaries(work, txs, -2)).toEqual([]);
    expect(buildMonthlySummaries(work, txs, Number.NaN)).toEqual([]);
  });
});
