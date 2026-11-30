import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import {
  validateTransactionInput,
  validateWorkRecordInput,
} from '@/lib/finance/calculations';
import { cn, formatDisplayDate, formatINR } from '@/lib/utils';
import type {
  FinancialTransaction,
  TransactionType,
  WorkRecord,
} from '@/types/kaamhisaab';

type TypeFilter = 'all' | 'work' | TransactionType;
type StatusFilter = 'all' | 'confirmed' | 'unconfirmed';

type HistoryEntry =
  | { kind: 'work'; record: WorkRecord }
  | { kind: 'transaction'; transaction: FinancialTransaction };

export function WorkHistoryPage() {
  const {
    employers,
    workRecords,
    transactions,
    language,
    t,
    updateWorkRecord,
    toggleConfirmWorkRecord,
    deleteWorkRecord,
    updateTransaction,
    toggleConfirmTransaction,
    deleteTransaction,
  } = useKaamHisaab();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [employerFilter, setEmployerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [editingWork, setEditingWork] = useState<WorkRecord | null>(null);
  const [editingTx, setEditingTx] = useState<FinancialTransaction | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const [deletingTarget, setDeletingTarget] = useState<HistoryEntry | null>(
    null,
  );

  const filteredEntries = useMemo<HistoryEntry[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    const list: HistoryEntry[] = [];

    for (const r of workRecords) {
      if (typeFilter !== 'all' && typeFilter !== 'work') continue;
      if (employerFilter !== 'all' && r.employerId !== employerFilter) continue;
      if (statusFilter === 'confirmed' && !r.confirmed) continue;
      if (statusFilter === 'unconfirmed' && r.confirmed) continue;
      if (query) {
        const hay = `${r.date} ${r.employerName} ${r.notes ?? ''} ${r.rawTranscript ?? ''}`.toLowerCase();
        if (!hay.includes(query)) continue;
      }
      list.push({ kind: 'work', record: r });
    }

    for (const tx of transactions) {
      if (typeFilter !== 'all' && typeFilter !== tx.type) continue;
      if (employerFilter !== 'all' && tx.employerId !== employerFilter) continue;
      if (statusFilter === 'confirmed' && !tx.confirmed) continue;
      if (statusFilter === 'unconfirmed' && tx.confirmed) continue;
      if (query) {
        const hay = `${tx.date} ${tx.employerName ?? ''} ${tx.description} ${tx.type} ${tx.rawTranscript ?? ''}`.toLowerCase();
        if (!hay.includes(query)) continue;
      }
      list.push({ kind: 'transaction', transaction: tx });
    }

    return list.sort((a, b) => {
      const dateA = a.kind === 'work' ? a.record.date : a.transaction.date;
      const dateB = b.kind === 'work' ? b.record.date : b.transaction.date;
      const dateDiff = dateB.localeCompare(dateA);
      if (dateDiff !== 0) return dateDiff;

      const tsA =
        a.kind === 'work' ? a.record.createdAt : a.transaction.createdAt;
      const tsB =
        b.kind === 'work' ? b.record.createdAt : b.transaction.createdAt;
      return tsB.localeCompare(tsA);
    });
  }, [
    employerFilter,
    searchQuery,
    statusFilter,
    transactions,
    typeFilter,
    workRecords,
  ]);

  const handleSaveEditWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWork) return;
    setEditError(null);

    const validation = validateWorkRecordInput(editingWork);
    if (!validation.valid) {
      setEditError(validation.errors[0] ?? t.work.invalidHoursOrWage);
      return;
    }

    try {
      await updateWorkRecord(editingWork);
      setEditingWork(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : t.work.invalidHoursOrWage,
      );
    }
  };

  const handleSaveEditTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTx) return;
    setEditError(null);

    const validation = validateTransactionInput(
      editingTx,
      transactions,
      editingTx.id,
    );
    if (!validation.valid) {
      setEditError(validation.errors[0] ?? t.ledger.invalidAmount);
      return;
    }

    try {
      await updateTransaction(editingTx);
      setEditingTx(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : t.ledger.invalidAmount,
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    if (deletingTarget.kind === 'work') {
      await deleteWorkRecord(deletingTarget.record.id);
    } else {
      await deleteTransaction(deletingTarget.transaction.id);
    }
    setDeletingTarget(null);
  };

  const getTxLabel = (type: TransactionType): string => {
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

  return (
    <div className="space-y-6">
      <div className="border-b border-[#3B1013]/16 pb-4">
        <p className="font-editorial-label text-[11px] text-[#E5240A] mb-1">
          {t.nav.history}
        </p>
        <h1 className="font-editorial-display text-2xl sm:text-3xl tracking-[0.04em] text-[#3B1013]">
          {t.history.title}
        </h1>
        <p className="font-editorial-body text-sm text-[#5C4A46] mt-1">
          {t.history.subtitle}
        </p>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <Label htmlFor="history-search">{t.common.search}</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C4A46]"
                aria-hidden="true"
              />
              <Input
                id="history-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.history.searchPlaceholder}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="history-type">{t.history.typeFilter}</Label>
            <Select
              id="history-type"
              value={typeFilter}
              onValueChange={(val) => setTypeFilter(val as TypeFilter)}
            >
              <option value="all">{t.common.all}</option>
              <option value="work">{t.history.workEntries}</option>
              <option value="wage_payment">{t.ledger.tabWagePayments}</option>
              <option value="advance">{t.ledger.tabAdvances}</option>
              <option value="advance_recovery">
                {t.ledger.tabAdvanceRecoveries}
              </option>
              <option value="adjustment">{t.ledger.tabAdjustments}</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="history-employer">{t.history.employerFilter}</Label>
            <Select
              id="history-employer"
              value={employerFilter}
              onValueChange={setEmployerFilter}
            >
              <option value="all">{t.common.all}</option>
              {employers.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="history-status">{t.history.statusFilter}</Label>
            <Select
              id="history-status"
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(val as StatusFilter)}
            >
              <option value="all">{t.common.all}</option>
              <option value="confirmed">{t.financial.confirmed}</option>
              <option value="unconfirmed">{t.financial.unconfirmed}</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Chronological Entries */}
      <Card>
        <CardHeader className="pb-3 border-b border-[#3B1013]/12 mb-4">
          <CardTitle>
            {filteredEntries.length} {t.history.workEntries} &amp;{' '}
            {t.history.financialEntries}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredEntries.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-6 w-6" />}
              title={t.common.noData}
            />
          ) : (
            <div className="divide-y divide-[#3B1013]/14">
              {filteredEntries.map((entry) => {
                if (entry.kind === 'work') {
                  const r = entry.record;
                  return (
                    <div
                      key={r.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="default">
                            {t.history.workEntries}
                          </Badge>
                          <Badge variant={r.confirmed ? 'success' : 'warning'}>
                            {r.confirmed
                              ? t.financial.confirmed
                              : t.financial.unconfirmed}
                          </Badge>
                          <span className="font-sans text-sm font-bold text-[#161110]">
                            {r.employerName}
                          </span>
                        </div>
                        <p className="font-editorial-body text-xs sm:text-sm text-[#5C4A46]">
                          {formatDisplayDate(r.date, language)} ·{' '}
                          {r.hoursWorked} {t.common.hoursShort}
                          {r.overtimeHours > 0
                            ? ` + ${r.overtimeHours} ${t.common.hoursShort} OT (${formatINR(r.overtimePay)})`
                            : ''}
                          {r.notes ? ` · ${r.notes}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                        <span className="font-money font-bold text-[#3B1013] text-base">
                          +{formatINR(r.dailyWage + r.overtimePay)}
                        </span>
                        <Button
                          type="button"
                          variant={r.confirmed ? 'secondary' : 'amber'}
                          size="sm"
                          onClick={() => {
                            void toggleConfirmWorkRecord(r.id);
                          }}
                        >
                          {r.confirmed ? t.common.unconfirm : t.common.confirm}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`${t.common.edit} ${r.employerName}`}
                          onClick={() => {
                            setEditError(null);
                            setEditingWork({ ...r });
                          }}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`${t.common.delete} ${r.employerName}`}
                          onClick={() => setDeletingTarget(entry)}
                          className="text-[#B91C1C] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  );
                }

                const tx = entry.transaction;
                return (
                  <div
                    key={tx.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            tx.type === 'wage_payment'
                              ? 'success'
                              : tx.type === 'advance'
                                ? 'warning'
                                : 'secondary'
                          }
                        >
                          {getTxLabel(tx.type)}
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
                      <p className="font-editorial-body text-sm text-[#161110]">
                        {tx.description}
                      </p>
                      <p className="font-editorial-body text-xs text-[#5C4A46]">
                        {formatDisplayDate(tx.date, language)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                      <span
                        className={cn(
                          'font-money font-bold text-base',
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
                        variant="outline"
                        size="sm"
                        aria-label={`${t.common.edit} ${tx.description}`}
                        onClick={() => {
                          setEditError(null);
                          setEditingTx({ ...tx });
                        }}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`${t.common.delete} ${tx.description}`}
                        onClick={() => setDeletingTarget(entry)}
                        className="text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Work Record Dialog */}
      <Dialog
        open={Boolean(editingWork)}
        onOpenChange={(open) => {
          if (!open) setEditingWork(null);
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.history.editEntryTitle}</DialogTitle>
            <DialogDescription>{t.work.subtitle}</DialogDescription>
          </DialogHeader>

          {editingWork && (
            <form
              onSubmit={(e) => {
                void handleSaveEditWork(e);
              }}
              className="space-y-4"
            >
              {editError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{editError}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <Label htmlFor="edit-work-date" required>
                    {t.common.date}
                  </Label>
                  <Input
                    id="edit-work-date"
                    type="date"
                    value={editingWork.date}
                    onChange={(e) =>
                      setEditingWork({ ...editingWork, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-work-employer" required>
                    {t.common.employer}
                  </Label>
                  <Select
                    id="edit-work-employer"
                    value={editingWork.employerId}
                    onValueChange={(val) => {
                      const matched = employers.find((emp) => emp.id === val);
                      setEditingWork({
                        ...editingWork,
                        employerId: val,
                        employerName: matched?.name ?? editingWork.employerName,
                      });
                    }}
                  >
                    {employers.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-work-hours" required>
                    {t.financial.hoursWorked}
                  </Label>
                  <Input
                    id="edit-work-hours"
                    type="number"
                    min={0}
                    max={24}
                    step="0.5"
                    value={editingWork.hoursWorked}
                    onChange={(e) =>
                      setEditingWork({
                        ...editingWork,
                        hoursWorked: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-work-wage" required>
                    {t.financial.dailyWage}
                  </Label>
                  <Input
                    id="edit-work-wage"
                    type="number"
                    min={0}
                    step="10"
                    value={editingWork.dailyWage}
                    onChange={(e) =>
                      setEditingWork({
                        ...editingWork,
                        dailyWage: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-work-ot-hours">
                    {t.financial.overtimeHours}
                  </Label>
                  <Input
                    id="edit-work-ot-hours"
                    type="number"
                    min={0}
                    max={24}
                    step="0.5"
                    value={editingWork.overtimeHours}
                    onChange={(e) =>
                      setEditingWork({
                        ...editingWork,
                        overtimeHours: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-work-ot-pay">
                    {t.financial.overtimePay}
                  </Label>
                  <Input
                    id="edit-work-ot-pay"
                    type="number"
                    min={0}
                    step="10"
                    value={editingWork.overtimePay}
                    onChange={(e) =>
                      setEditingWork({
                        ...editingWork,
                        overtimePay: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="edit-work-notes">{t.common.notes}</Label>
                  <Input
                    id="edit-work-notes"
                    value={editingWork.notes ?? ''}
                    onChange={(e) =>
                      setEditingWork({ ...editingWork, notes: e.target.value })
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingWork(null)}
                >
                  {t.common.cancel}
                </Button>
                <Button type="submit" variant="primary">
                  {t.common.save}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Transaction Dialog */}
      <Dialog
        open={Boolean(editingTx)}
        onOpenChange={(open) => {
          if (!open) setEditingTx(null);
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.history.editEntryTitle}</DialogTitle>
            <DialogDescription>{t.ledger.subtitle}</DialogDescription>
          </DialogHeader>

          {editingTx && (
            <form
              onSubmit={(e) => {
                void handleSaveEditTx(e);
              }}
              className="space-y-4"
            >
              {editError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{editError}</AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <Label htmlFor="edit-tx-date" required>
                    {t.common.date}
                  </Label>
                  <Input
                    id="edit-tx-date"
                    type="date"
                    value={editingTx.date}
                    onChange={(e) =>
                      setEditingTx({ ...editingTx, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-tx-type" required>
                    {t.history.typeFilter}
                  </Label>
                  <Select
                    id="edit-tx-type"
                    value={editingTx.type}
                    onValueChange={(val) =>
                      setEditingTx({
                        ...editingTx,
                        type: val as TransactionType,
                      })
                    }
                  >
                    <option value="wage_payment">
                      {t.ledger.tabWagePayments}
                    </option>
                    <option value="advance">{t.ledger.tabAdvances}</option>
                    <option value="advance_recovery">
                      {t.ledger.tabAdvanceRecoveries}
                    </option>
                    <option value="adjustment">
                      {t.ledger.tabAdjustments}
                    </option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-tx-amount" required>
                    {t.common.amount}
                  </Label>
                  <Input
                    id="edit-tx-amount"
                    type="number"
                    step="10"
                    value={editingTx.amount}
                    onChange={(e) =>
                      setEditingTx({
                        ...editingTx,
                        amount: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-tx-employer">{t.common.employer}</Label>
                  <Select
                    id="edit-tx-employer"
                    value={editingTx.employerId ?? ''}
                    onValueChange={(val) => {
                      const matched = employers.find((emp) => emp.id === val);
                      setEditingTx({
                        ...editingTx,
                        employerId: val || undefined,
                        employerName: matched?.name,
                      });
                    }}
                  >
                    <option value="">{t.common.selectEmployer}</option>
                    {employers.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="edit-tx-desc" required>
                    {t.common.description}
                  </Label>
                  <Input
                    id="edit-tx-desc"
                    value={editingTx.description}
                    onChange={(e) =>
                      setEditingTx({
                        ...editingTx,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTx(null)}
                >
                  {t.common.cancel}
                </Button>
                <Button type="submit" variant="primary">
                  {t.common.save}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingTarget)}
        onOpenChange={(open) => {
          if (!open) setDeletingTarget(null);
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.history.confirmDeleteTitle}</DialogTitle>
            <DialogDescription>
              {t.history.confirmDeleteMessage}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingTarget(null)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                void handleConfirmDelete();
              }}
            >
              {t.common.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
