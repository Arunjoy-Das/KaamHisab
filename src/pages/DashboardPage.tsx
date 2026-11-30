import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Hammer,
  HelpCircle,
  IndianRupee,
  Mic,
  Wallet,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/common/StatCard';
import type { AppTab } from '@/components/layout/AppShell';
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
import { VoiceAssistantPanel } from '@/components/voice/VoiceAssistantPanel';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { cn, formatDisplayDate, formatINR } from '@/lib/utils';

export interface DashboardPageProps {
  onNavigate: (tab: AppTab) => void;
}

interface RecentActivityItem {
  id: string;
  kind: 'work' | 'transaction';
  date: string;
  createdAt: string;
  title: string;
  subtitle: string;
  amount: number;
  sign: '+' | '-' | '=';
  confirmed: boolean;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const {
    profile,
    workRecords,
    transactions,
    balanceSummary,
    language,
    t,
  } = useKaamHisaab();

  const [showExplanation, setShowExplanation] = useState(false);

  const recentActivity = useMemo<RecentActivityItem[]>(() => {
    const workItems: RecentActivityItem[] = workRecords.map((r) => ({
      id: r.id,
      kind: 'work',
      date: r.date,
      createdAt: r.createdAt,
      title: r.employerName,
      subtitle: `${r.hoursWorked}${t.common.hoursShort}${
        r.overtimeHours > 0 ? ` + ${r.overtimeHours}${t.common.hoursShort} OT` : ''
      }${r.notes ? ` · ${r.notes}` : ''}`,
      amount: r.dailyWage + r.overtimePay,
      sign: '+',
      confirmed: r.confirmed,
    }));

    const txItems: RecentActivityItem[] = transactions.map((tx) => {
      const typeLabel =
        tx.type === 'wage_payment'
          ? t.financial.wagePayment
          : tx.type === 'advance'
            ? t.financial.advances
            : tx.type === 'advance_recovery'
              ? t.financial.advanceRecovery
              : t.financial.adjustments;
      const sign: '+' | '-' | '=' =
        tx.type === 'advance'
          ? '='
          : tx.type === 'adjustment'
            ? tx.amount >= 0
              ? '+'
              : '-'
            : '-';

      return {
        id: tx.id,
        kind: 'transaction',
        date: tx.date,
        createdAt: tx.createdAt,
        title: tx.employerName ? `${typeLabel} · ${tx.employerName}` : typeLabel,
        subtitle: tx.description,
        amount: Math.abs(tx.amount),
        sign,
        confirmed: tx.confirmed,
      };
    });

    return [...workItems, ...txItems]
      .sort((a, b) => {
        const d = b.date.localeCompare(a.date);
        if (d !== 0) return d;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 6);
  }, [t, transactions, workRecords]);

  const unconfirmedCount =
    balanceSummary.unconfirmedWorkCount + balanceSummary.unconfirmedTransactionCount;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#3B1013]/16 pb-5">
        <div>
          <p className="font-editorial-label text-[11px] text-[#E5240A] mb-1">
            {t.nav.dashboard}
          </p>
          <h1 className="font-editorial-display text-2xl sm:text-3xl tracking-[0.04em] text-[#3B1013]">
            {t.dashboard.welcomePrefix}, {profile?.name ?? t.app.name}
          </h1>
          {profile && (
            <p className="font-editorial-body text-sm text-[#5C4A46] mt-1">
              {profile.trade} · {profile.location}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            onClick={() => onNavigate('voice')}
          >
            <Mic className="h-4 w-4 text-[#E5240A]" aria-hidden="true" />
            <span>{t.voice.tapToSpeak}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate('work')}
          >
            <Hammer className="h-4 w-4" aria-hidden="true" />
            <span>{t.work.addWorkTitle}</span>
          </Button>
        </div>
      </div>

      {/* Unconfirmed Entries Alert */}
      {unconfirmedCount > 0 && (
        <Alert variant="warning">
          <AlertCircle className="h-5 w-5 text-[#E5240A]" aria-hidden="true" />
          <AlertTitle>
            {unconfirmedCount} {t.financial.unconfirmed}
          </AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {t.dashboard.unconfirmedBanner} (
              {formatINR(balanceSummary.unconfirmedEarnings)})
            </span>
            <Button
              type="button"
              variant="amber"
              size="sm"
              onClick={() => onNavigate('history')}
            >
              {t.dashboard.viewAll}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* 4 Primary Financial Stat Cards */}
      <section
        aria-label="Key financial summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <StatCard
          label={t.financial.totalEarnings}
          value={balanceSummary.totalEarnings}
          tone="forest"
          icon={<Wallet className="h-5 w-5" />}
          sublabel={`${formatINR(balanceSummary.confirmedWorkEarnings)} + ${formatINR(balanceSummary.confirmedOvertimeEarnings)} ${t.financial.overtime}`}
        />
        <StatCard
          label={t.financial.paymentsReceived}
          value={balanceSummary.confirmedWagePayments}
          tone="emerald"
          icon={<IndianRupee className="h-5 w-5" />}
          sublabel={
            balanceSummary.recoverableAdvanceDeductions > 0
              ? `${t.financial.advanceRecovery}: ${formatINR(balanceSummary.recoverableAdvanceDeductions)}`
              : undefined
          }
        />
        <StatCard
          label={t.financial.outstandingBalance}
          value={balanceSummary.outstandingBalance}
          tone={balanceSummary.outstandingBalance > 0 ? 'amber' : 'emerald'}
          icon={<IndianRupee className="h-5 w-5" />}
          badgeText={
            balanceSummary.openAdvanceBalance > 0
              ? `${t.financial.openAdvances}: ${formatINR(balanceSummary.openAdvanceBalance)}`
              : undefined
          }
          badgeVariant={
            balanceSummary.openAdvanceBalance > 0 ? 'warning' : 'secondary'
          }
          sublabel={
            balanceSummary.openAdvanceBalance > 0
              ? `${t.financial.netPayableAfterAdvances}: ${formatINR(balanceSummary.netPayableAfterOpenAdvances)}`
              : undefined
          }
        />
        <StatCard
          label={t.financial.workingDays}
          value={`${balanceSummary.recordedWorkingDays} ${t.common.daysUnit}`}
          tone="default"
          icon={<CalendarDays className="h-5 w-5" />}
          sublabel={`${balanceSummary.totalHoursWorked} ${t.common.hoursShort} · ${balanceSummary.totalOvertimeHours} ${t.common.hoursShort} OT`}
        />
      </section>

      {/* Open Advances Badge Strip + Expandable "How is this calculated?" */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <HelpCircle
                className="h-5 w-5 text-[#E5240A]"
                aria-hidden="true"
              />
              <CardTitle className="text-base sm:text-lg">
                {t.dashboard.howCalculatedTitle}
              </CardTitle>
              {balanceSummary.openAdvanceBalance > 0 && (
                <Badge variant="warning">
                  {t.financial.openAdvances}:{' '}
                  {formatINR(balanceSummary.openAdvanceBalance)}
                </Badge>
              )}
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-expanded={showExplanation}
              onClick={() => setShowExplanation((prev) => !prev)}
            >
              <span>{t.dashboard.howCalculatedToggle}</span>
              {showExplanation ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>

          {/* Transparent Formula Summary Bar */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#161110] rounded-none bg-[#F2E5DE] border border-[#3B1013]/16 px-4 py-3 font-editorial-body">
            <span className="font-semibold">
              {t.financial.totalEarnings} (
              <span className="font-money">
                {formatINR(balanceSummary.totalEarnings)}
              </span>
              )
            </span>
            <span className="text-[#5C4A46]">−</span>
            <span className="font-semibold">
              {t.financial.paymentsReceived} (
              <span className="font-money">
                {formatINR(balanceSummary.confirmedWagePayments)}
              </span>
              )
            </span>
            <span className="text-[#5C4A46]">−</span>
            <span className="font-semibold">
              {t.financial.advanceRecovery} (
              <span className="font-money">
                {formatINR(balanceSummary.recoverableAdvanceDeductions)}
              </span>
              )
            </span>
            <span className="text-[#5C4A46]">+</span>
            <span className="font-semibold">
              {t.financial.adjustments} (
              <span className="font-money">
                {formatINR(balanceSummary.applicableAdjustments, {
                  showSign: true,
                })}
              </span>
              )
            </span>
            <span className="text-[#5C4A46]">=</span>
            <span className="font-bold text-[#3B1013] font-money">
              {formatINR(balanceSummary.outstandingBalance)}
            </span>
          </div>
        </CardHeader>

        {showExplanation && (
          <CardContent className="pt-0 space-y-2">
            <div className="max-h-72 overflow-y-auto divide-y divide-[#3B1013]/15 border border-[#3B1013]/16">
              {balanceSummary.explanation.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-center justify-between gap-3 px-4 py-2.5 text-sm',
                    item.category === 'net'
                      ? 'bg-[#3B1013] font-bold text-[#F6EDE8]'
                      : 'bg-[#FFFCFA]',
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'font-sans text-xs font-bold uppercase tracking-[0.04em] truncate',
                        item.category === 'net'
                          ? 'text-[#F6EDE8]'
                          : 'text-[#161110]',
                      )}
                    >
                      {item.label}
                      {item.employerName ? ` · ${item.employerName}` : ''}
                    </p>
                    <p
                      className={cn(
                        'font-editorial-body text-xs truncate mt-0.5',
                        item.category === 'net'
                          ? 'text-[#EBD1BA]'
                          : 'text-[#5C4A46]',
                      )}
                    >
                      {item.date ? `${formatDisplayDate(item.date, language)} · ` : ''}
                      {item.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'font-money font-bold shrink-0',
                      item.category === 'net'
                        ? 'text-[#F6EDE8]'
                        : item.sign === '+'
                          ? 'text-[#14532D]'
                          : item.sign === '-'
                            ? 'text-[#A31705]'
                            : 'text-[#3B1013]',
                    )}
                  >
                    {item.sign === '='
                      ? formatINR(item.amount)
                      : `${item.sign}${formatINR(item.amount)}`}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Embedded Central Voice Quick Assistant */}
      <VoiceAssistantPanel
        compact
        onExpandWorkspace={() => onNavigate('voice')}
        onNavigateToManual={(target) => onNavigate(target)}
      />

      {/* Recent Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3 border-b border-[#3B1013]/12 mb-4">
          <div>
            <CardTitle>{t.dashboard.recentActivity}</CardTitle>
            <CardDescription>{t.history.subtitle}</CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('history')}
          >
            <span>{t.dashboard.viewAll}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-6 w-6" />}
              title={t.dashboard.noRecentActivity}
              actionLabel={t.work.addWorkTitle}
              onAction={() => onNavigate('work')}
            />
          ) : (
            <div className="divide-y divide-[#3B1013]/14">
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-sans font-bold text-sm text-[#161110] truncate">
                        {item.title}
                      </p>
                      <Badge
                        variant={item.confirmed ? 'success' : 'warning'}
                        className="text-[10px]"
                      >
                        {item.confirmed
                          ? t.financial.confirmed
                          : t.financial.unconfirmed}
                      </Badge>
                    </div>
                    <p className="font-editorial-body text-xs sm:text-sm text-[#5C4A46] truncate mt-0.5">
                      {formatDisplayDate(item.date, language)} · {item.subtitle}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'font-money text-sm sm:text-base font-bold shrink-0',
                      item.kind === 'work'
                        ? 'text-[#3B1013]'
                        : item.sign === '-'
                          ? 'text-[#A31705]'
                          : 'text-[#14532D]',
                    )}
                  >
                    {item.sign === '='
                      ? formatINR(item.amount)
                      : `${item.sign}${formatINR(item.amount)}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
