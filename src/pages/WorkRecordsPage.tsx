import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Hammer,
  Plus,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { validateWorkRecordInput } from '@/lib/finance/calculations';
import { formatDisplayDate, formatINR } from '@/lib/utils';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function WorkRecordsPage() {
  const {
    profile,
    employers,
    workRecords,
    language,
    t,
    addWorkRecord,
    toggleConfirmWorkRecord,
    deleteWorkRecord,
    addEmployer,
  } = useKaamHisaab();

  const defaultWage = profile?.defaultDailyWage ?? 600;
  const defaultOtRate = profile?.defaultOvertimeRatePerHour ?? 100;

  const [date, setDate] = useState(getTodayIso);
  const [employerId, setEmployerId] = useState('');
  const [hoursWorked, setHoursWorked] = useState('8');
  const [dailyWage, setDailyWage] = useState(String(defaultWage));
  const [overtimeHours, setOvertimeHours] = useState('0');
  const [overtimePay, setOvertimePay] = useState('0');
  const [otPayTouched, setOtPayTouched] = useState(false);
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick add employer inline state
  const [showQuickEmployer, setShowQuickEmployer] = useState(false);
  const [newEmployerName, setNewEmployerName] = useState('');
  const [newEmployerLocation, setNewEmployerLocation] = useState('');

  useEffect(() => {
    if (!employerId && employers.length > 0) {
      setEmployerId(employers[0].id);
      if (employers[0].defaultDailyWage) {
        setDailyWage(String(employers[0].defaultDailyWage));
      }
    }
  }, [employerId, employers]);

  const handleEmployerChange = (nextId: string) => {
    setEmployerId(nextId);
    const matched = employers.find((e) => e.id === nextId);
    if (matched?.defaultDailyWage) {
      setDailyWage(String(matched.defaultDailyWage));
    }
  };

  const handleOvertimeHoursChange = (val: string) => {
    setOvertimeHours(val);
    if (!otPayTouched) {
      const parsedHours = Number(val);
      if (Number.isFinite(parsedHours) && parsedHours >= 0) {
        setOvertimePay(String(Math.round(parsedHours * defaultOtRate)));
      }
    }
  };

  const handleQuickAddEmployer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployerName.trim()) return;
    try {
      const created = await addEmployer({
        name: newEmployerName.trim(),
        siteLocation: newEmployerLocation.trim() || undefined,
        defaultDailyWage: Number(dailyWage) || defaultWage,
      });
      setEmployerId(created.id);
      setNewEmployerName('');
      setNewEmployerLocation('');
      setShowQuickEmployer(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to add employer.',
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const selectedEmployer = employers.find((emp) => emp.id === employerId);
    const resolvedEmployerId = selectedEmployer?.id ?? '';
    const resolvedEmployerName =
      selectedEmployer?.name ?? (employers.length === 0 ? 'General Site' : '');
    const parsedHours = hoursWorked === '' ? Number.NaN : Number(hoursWorked);
    const parsedWage = dailyWage === '' ? Number.NaN : Number(dailyWage);
    const parsedOtHours =
      overtimeHours === '' ? 0 : Number(overtimeHours);
    const parsedOtPay = overtimePay === '' ? 0 : Number(overtimePay);

    const validation = validateWorkRecordInput({
      date,
      employerId: resolvedEmployerId,
      employerName: resolvedEmployerName,
      hoursWorked: parsedHours,
      dailyWage: parsedWage,
      overtimeHours: parsedOtHours,
      overtimePay: parsedOtPay,
    });

    if (!validation.valid) {
      setFormError(validation.errors[0] ?? t.work.invalidHoursOrWage);
      return;
    }

    setIsSubmitting(true);
    try {
      await addWorkRecord({
        date,
        employerId: resolvedEmployerId,
        employerName: resolvedEmployerName,
        hoursWorked: parsedHours,
        dailyWage: parsedWage,
        overtimeHours: parsedOtHours,
        overtimePay: parsedOtPay,
        notes: notes.trim() || undefined,
        confirmed,
        source: 'manual',
      });
      setOvertimeHours('0');
      setOvertimePay('0');
      setOtPayTouched(false);
      setNotes('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : t.work.invalidHoursOrWage,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedRecords = useMemo(
    () =>
      [...workRecords].sort((a, b) => {
        const d = b.date.localeCompare(a.date);
        if (d !== 0) return d;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [workRecords],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14452F]">
          {t.work.title}
        </h1>
        <p className="text-sm text-[#5B6B61] mt-1">{t.work.subtitle}</p>
      </div>

      {/* Add Work Shift Form */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Hammer className="h-5 w-5 text-[#14452F]" aria-hidden="true" />
                <span>{t.work.addWorkTitle}</span>
              </CardTitle>
              <CardDescription>{t.work.subtitle}</CardDescription>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowQuickEmployer((prev) => !prev)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.work.quickAddEmployer}</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Quick-Add Employer Inline Box */}
          {showQuickEmployer && (
            <form
              onSubmit={(e) => {
                void handleQuickAddEmployer(e);
              }}
              className="rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] p-4 space-y-3"
            >
              <p className="text-sm font-bold text-[#14452F] flex items-center gap-2">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.work.quickAddEmployer}</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={newEmployerName}
                  onChange={(e) => setNewEmployerName(e.target.value)}
                  placeholder={t.work.employerNamePlaceholder}
                  aria-label={t.work.employerNamePlaceholder}
                />
                <Input
                  value={newEmployerLocation}
                  onChange={(e) => setNewEmployerLocation(e.target.value)}
                  placeholder={t.work.siteLocationPlaceholder}
                  aria-label={t.work.siteLocationPlaceholder}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!newEmployerName.trim()}
                >
                  {t.common.add}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowQuickEmployer(false)}
                >
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          )}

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="work-date" required>
                  {t.common.date}
                </Label>
                <Input
                  id="work-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="work-employer" required>
                  {t.common.employer}
                </Label>
                <Select
                  id="work-employer"
                  value={employerId}
                  onValueChange={handleEmployerChange}
                >
                  <option value="">{t.common.selectEmployer}</option>
                  {employers.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label htmlFor="work-hours" required>
                  {t.financial.hoursWorked}
                </Label>
                <Input
                  id="work-hours"
                  type="number"
                  min={0}
                  max={24}
                  step="0.5"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="work-wage" required>
                  {t.financial.dailyWage}
                </Label>
                <Input
                  id="work-wage"
                  type="number"
                  min={0}
                  step="10"
                  value={dailyWage}
                  onChange={(e) => setDailyWage(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="work-ot-hours">
                  {t.financial.overtimeHours}
                </Label>
                <Input
                  id="work-ot-hours"
                  type="number"
                  min={0}
                  max={24}
                  step="0.5"
                  value={overtimeHours}
                  onChange={(e) => handleOvertimeHoursChange(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="work-ot-pay">{t.financial.overtimePay}</Label>
                <Input
                  id="work-ot-pay"
                  type="number"
                  min={0}
                  step="10"
                  value={overtimePay}
                  onChange={(e) => {
                    setOtPayTouched(true);
                    setOvertimePay(e.target.value);
                  }}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <Label htmlFor="work-notes">{t.common.notes}</Label>
                <Input
                  id="work-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.common.notes}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#16221B] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="h-5 w-5 rounded border-[#D5C8B6] accent-[#14452F] cursor-pointer"
                />
                <span>{t.work.confirmedToggleLabel}</span>
              </label>

              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.common.save}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Recent Work Records List */}
      <Card>
        <CardHeader>
          <CardTitle>{t.work.recentRecords}</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedRecords.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-6 w-6" />}
              title={t.common.noData}
            />
          ) : (
            <div className="divide-y divide-[#E6DDD0]">
              {sortedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#16221B]">
                        {rec.employerName}
                      </span>
                      <Badge variant={rec.confirmed ? 'success' : 'warning'}>
                        {rec.confirmed
                          ? t.financial.confirmed
                          : t.financial.unconfirmed}
                      </Badge>
                      {rec.source === 'voice' && (
                        <Badge variant="outline">Voice</Badge>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#5B6B61]">
                      {formatDisplayDate(rec.date, language)} ·{' '}
                      {rec.hoursWorked} {t.common.hoursShort}
                      {rec.overtimeHours > 0
                        ? ` + ${rec.overtimeHours} ${t.common.hoursShort} OT (${formatINR(rec.overtimePay)})`
                        : ''}
                      {rec.notes ? ` · ${rec.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <span className="font-money text-base font-bold text-[#14452F]">
                      {formatINR(rec.dailyWage + rec.overtimePay)}
                    </span>
                    <Button
                      type="button"
                      variant={rec.confirmed ? 'secondary' : 'amber'}
                      size="sm"
                      onClick={() => {
                        void toggleConfirmWorkRecord(rec.id);
                      }}
                    >
                      {rec.confirmed ? t.common.unconfirm : t.common.confirm}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`${t.common.delete} ${rec.employerName}`}
                      onClick={() => {
                        void deleteWorkRecord(rec.id);
                      }}
                      className="text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
