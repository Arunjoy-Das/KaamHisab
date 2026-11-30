import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  Info,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/common/StatCard';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import {
  calculateOpenAdvanceBalance,
  validateTransactionInput,
} from '@/lib/finance/calculations';
import { cn, formatDisplayDate, formatINR } from '@/lib/utils';
import type { FinancialTransaction, TransactionType } from '@/types/kaamhisaab';

type LedgerFilter = 'all' | TransactionType;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function PaymentLedgerPage() {
  const {
    employers,
    transactions,
    balanceSummary,
    language,
    t,
    addTransaction,
    toggleConfirmTransaction,
    deleteTransaction,
  } = useKaamHisaab();

  const [activeFilter, setActiveFilter] = useState<LedgerFilter>('all');
  const [txType, setTxType] = useState<TransactionType>('wage_payment');
  const [date, setDate] = useState(getTodayIso);
  const [employerId, setEmployerId] = useState('');
  const [relatedAdvanceId, setRelatedAdvanceId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [confirmed, setConfirmed] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openAdvanceBalance = useMemo(
    () => calculateOpenAdvanceBalance(transactions),
    [transactions],
  );

  const confirmedAdvances = useMemo(
    () =>
      transactions.filter((tx) => tx.confirmed && tx.type === 'advance'),
    [transactions],
  );

  const filteredTransactions = useMemo(() => {
    const base =
      activeFilter === 'all'
        ? transactions
        : transactions.filter((tx) => tx.type === activeFilter);
    return [...base].sort((a, b) => {
      const d = b.date.localeCompare(a.date);
      if (d !== 0) return d;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [activeFilter, transactions]);

  const handleFilterChange = (next: string) => {
    const filter = next as LedgerFilter;
    setActiveFilter(filter);
    if (filter !== 'all') {
      setTxType(filter);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedAmount = amount === '' ? Number.NaN : Number(amount);
    const matchedEmployer = employers.find((emp) => emp.id === employerId);

    const validation = validateTransactionInput(
      {
        date,
        type: txType,
        amount: parsedAmount,
        relatedAdvanceId:
          txType === 'advance_recovery' && relatedAdvanceId
            ? relatedAdvanceId
            : undefined,
        description,
      },
      transactions,
    );

    if (!validation.valid) {
      setFormError(validation.errors[0] ?? t.ledger.invalidAmount);
      return;
    }

    setIsSubmitting(true);
    try {
      await addTransaction({
        date,
        type: txType,
        amount: parsedAmount,
        employerId: matchedEmployer?.id || undefined,
        employerName: matchedEmployer?.name || undefined,
        relatedAdvanceId:
          txType === 'advance_recovery' && relatedAdvanceId
            ? relatedAdvanceId
            : undefined,
        description: description.trim(),
        confirmed,
        source: 'manual',
      });
      setAmount('');
      setDescription('');
      setRelatedAdvanceId('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : t.ledger.invalidAmount,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = (type: TransactionType): string => {
    switch (type) {
      case 'wage_payment':
        return t.ledger.tabWagePayments;
      case 'advance':
        return t.ledger.tabAdvances;
      case 'advance_recovery':
        return t.ledger.tabAdvanceRecoveries;
      case 'adjustment':
        return t.ledger.tabAdjustments;
    }
  };

  const getAuditExplanation = (tx: FinancialTransaction): string => {
    if (!tx.confirmed) {
      return `${t.financial.unconfirmed} — excluded from balance until confirmed.`;
    }
    switch (tx.type) {
      case 'wage_payment':
        return `Wage Payment: reduces Outstanding Balance by ${formatINR(tx.amount)}.`;
      case 'advance':
        return `Recoverable Advance: adds ${formatINR(tx.amount)} to Open Advances (NOT deducted from wages until an Advance Deduction is recorded).`;
      case 'advance_recovery':
        return `Advance Deduction: settles ${formatINR(tx.amount)} of Open Advances and deducts ${formatINR(tx.amount)} from Outstanding Balance (no double deduction).`;
      case 'adjustment':
        return tx.amount >= 0
          ? `Positive Adjustment: increases Outstanding Balance by ${formatINR(tx.amount)}.`
          : `Deduction Adjustment: decreases Outstanding Balance by ${formatINR(Math.abs(tx.amount))}.`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#3B1013]/16 pb-4">
        <p className="font-editorial-label text-[11px] text-[#E5240A] mb-1">
          {t.nav.ledger}
        </p>
        <h1 className="font-editorial-display text-2xl sm:text-3xl tracking-[0.04em] text-[#3B1013]">
          {t.ledger.title}
        </h1>
        <p className="font-editorial-body text-sm text-[#5C4A46] mt-1">
          {t.ledger.subtitle}
        </p>
      </div>

      {/* Ledger Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={t.financial.paymentsReceived}
          value={balanceSummary.confirmedWagePayments}
          tone="emerald"
        />
        <StatCard
          label={t.financial.openAdvances}
          value={balanceSummary.openAdvanceBalance}
          tone={balanceSummary.openAdvanceBalance > 0 ? 'amber' : 'default'}
          sublabel={`${t.financial.advances}: ${formatINR(balanceSummary.totalAdvancesTaken)} · ${t.financial.advanceRecovery}: ${formatINR(balanceSummary.recoverableAdvanceDeductions)}`}
        />
        <StatCard
          label={t.financial.outstandingBalance}
          value={balanceSummary.outstandingBalance}
          tone={balanceSummary.outstandingBalance > 0 ? 'forest' : 'emerald'}
        />
      </div>

      {/* Double Deduction Prevention Notice */}
      <Alert variant="warning">
        <AlertTriangle className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
        <AlertTitle>{t.ledger.auditExplanationTitle}</AlertTitle>
        <AlertDescription>{t.ledger.doubleDeductionWarning}</AlertDescription>
      </Alert>

      {/* Record Transaction Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee
              className="h-5 w-5 text-[#E5240A]"
              aria-hidden="true"
            />
            <span>{t.ledger.addTransactionTitle}</span>
          </CardTitle>
          <CardDescription>{t.ledger.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={(e) => {
              void handleSubmit(e);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="ledger-type" required>
                  {t.history.typeFilter}
                </Label>
                <Select
                  id="ledger-type"
                  value={txType}
                  onValueChange={(val) => setTxType(val as TransactionType)}
                >
                  <option value="wage_payment">
                    {t.ledger.tabWagePayments}
                  </option>
                  <option value="advance">{t.ledger.tabAdvances}</option>
                  <option value="advance_recovery">
                    {t.ledger.tabAdvanceRecoveries}
                  </option>
                  <option value="adjustment">{t.ledger.tabAdjustments}</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="ledger-date" required>
                  {t.common.date}
                </Label>
                <Input
                  id="ledger-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="ledger-amount" required>
                  {t.common.amount}
                </Label>
                <Input
                  id="ledger-amount"
                  type="number"
                  step="10"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="500"
                />
              </div>

              <div>
                <Label htmlFor="ledger-employer">{t.common.employer}</Label>
                <Select
                  id="ledger-employer"
                  value={employerId}
                  onValueChange={setEmployerId}
                >
                  <option value="">{t.common.selectEmployer}</option>
                  {employers.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </Select>
              </div>

              {txType === 'advance_recovery' && (
                <div className="sm:col-span-2 lg:col-span-4">
                  <Label htmlFor="ledger-related-advance">
                    {t.financial.openAdvances} ({formatINR(openAdvanceBalance)})
                  </Label>
                  <Select
                    id="ledger-related-advance"
                    value={relatedAdvanceId}
                    onValueChange={setRelatedAdvanceId}
                  >
                    <option value="">
                      {t.common.all} ({t.financial.openAdvances}:{' '}
                      {formatINR(openAdvanceBalance)})
                    </option>
                    {confirmedAdvances.map((adv) => (
                      <option key={adv.id} value={adv.id}>
                        {adv.date} · {formatINR(adv.amount)} ·{' '}
                        {adv.employerName ?? adv.description}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="sm:col-span-2 lg:col-span-4">
                <Label htmlFor="ledger-description" required>
                  {t.common.description}
                </Label>
                <Input
                  id="ledger-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.common.description}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2.5 font-editorial-body text-sm font-medium text-[#161110] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="h-5 w-5 rounded-none border-[#3B1013]/30 accent-[#3B1013] cursor-pointer"
                />
                <span>{t.financial.confirmed}</span>
              </label>

              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.common.save}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Filter Tabs + Audit Ledger List */}
      <Tabs value={activeFilter} onValueChange={handleFilterChange}>
        <TabsList>
          <TabsTrigger value="all">{t.ledger.tabAll}</TabsTrigger>
          <TabsTrigger value="wage_payment">
            {t.ledger.tabWagePayments}
          </TabsTrigger>
          <TabsTrigger value="advance">{t.ledger.tabAdvances}</TabsTrigger>
          <TabsTrigger value="advance_recovery">
            {t.ledger.tabAdvanceRecoveries}
          </TabsTrigger>
          <TabsTrigger value="adjustment">{t.ledger.tabAdjustments}</TabsTrigger>
        </TabsList>

        <Card className="mt-4">
          <CardContent className="pt-5">
            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<IndianRupee className="h-6 w-6" />}
                title={t.common.noData}
              />
            ) : (
              <div className="divide-y divide-[#3B1013]/14">
                {filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-4 first:pt-0 last:pb-0 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              tx.type === 'wage_payment'
                                ? 'success'
                                : tx.type === 'advance'
                                  ? 'warning'
                                  : tx.type === 'advance_recovery'
                                    ? 'default'
                                    : 'secondary'
                            }
                          >
                            {getTypeLabel(tx.type)}
                          </Badge>
                          <Badge variant={tx.confirmed ? 'outline' : 'warning'}>
                            {tx.confirmed
                              ? t.financial.confirmed
                              : t.financial.unconfirmed}
                          </Badge>
                          {tx.employerName && (
                            <span className="font-sans text-xs font-bold uppercase tracking-[0.04em] text-[#3B1013]">
                              {tx.employerName}
                            </span>
                          )}
                        </div>
                        <p className="font-editorial-body text-sm text-[#161110] font-medium">
                          {tx.description}
                        </p>
                        <p className="font-editorial-body text-xs text-[#5C4A46]">
                          {formatDisplayDate(tx.date, language)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        <span
                          className={cn(
                            'font-money text-base sm:text-lg font-bold',
                            tx.type === 'wage_payment'
                              ? 'text-[#14532D]'
                              : tx.type === 'advance'
                                ? 'text-[#A31705]'
                                : 'text-[#3B1013]',
                          )}
                        >
                          {formatINR(tx.amount)}
                        </span>
                        <Button
                          type="button"
                          variant={tx.confirmed ? 'secondary' : 'amber'}
                          size="sm"
                          onClick={() => {
                            void toggleConfirmTransaction(tx.id);
                          }}
                        >
                          {tx.confirmed ? t.common.unconfirm : t.common.confirm}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`${t.common.delete} ${tx.description}`}
                          onClick={() => {
                            void deleteTransaction(tx.id);
                          }}
                          className="text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-none bg-[#F6EDE8] border border-[#3B1013]/14 px-3.5 py-2.5 font-editorial-body text-xs text-[#3B1013]">
                      <Info
                        className="h-4 w-4 shrink-0 text-[#E5240A] mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{getAuditExplanation(tx)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
