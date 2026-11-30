import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Building2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useKaamHisaab } from '@/context/KaamHisaabContext';
import { formatINR } from '@/lib/utils';
import type { EarningsPeriodSummary } from '@/types/kaamhisaab';

type ReportPeriodTab = 'daily' | 'weekly' | 'monthly';

export function ReportsPage() {
  const {
    dailySummaries,
    weeklySummaries,
    monthlySummaries,
    employerBreakdown,
    t,
  } = useKaamHisaab();

  const [periodTab, setPeriodTab] = useState<ReportPeriodTab>('daily');

  const activeData: EarningsPeriodSummary[] =
    periodTab === 'daily'
      ? dailySummaries
      : periodTab === 'weekly'
        ? weeklySummaries
        : monthlySummaries;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#3B1013]/16 pb-4">
        <p className="font-editorial-label text-[11px] text-[#E5240A] mb-1">
          {t.nav.reports}
        </p>
        <h1 className="font-editorial-display text-2xl sm:text-3xl tracking-[0.04em] text-[#3B1013]">
          {t.reports.title}
        </h1>
        <p className="font-editorial-body text-sm text-[#5C4A46] mt-1">
          {t.reports.subtitle}
        </p>
      </div>

      <Tabs
        value={periodTab}
        onValueChange={(val) => setPeriodTab(val as ReportPeriodTab)}
      >
        <TabsList>
          <TabsTrigger value="daily">{t.reports.dailyTab}</TabsTrigger>
          <TabsTrigger value="weekly">{t.reports.weeklyTab}</TabsTrigger>
          <TabsTrigger value="monthly">{t.reports.monthlyTab}</TabsTrigger>
        </TabsList>

        <TabsContent value={periodTab} className="space-y-6">
          {/* Recharts BarChart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3
                  className="h-5 w-5 text-[#E5240A]"
                  aria-hidden="true"
                />
                <span>{t.reports.earningsVsPayments}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeData.length === 0 ? (
                <EmptyState
                  icon={<BarChart3 className="h-6 w-6" />}
                  title={t.common.noData}
                />
              ) : (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height={300} minWidth={240}>
                    <BarChart
                      data={activeData}
                      margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(59, 16, 19, 0.16)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: '#5C4A46' }}
                        axisLine={{ stroke: 'rgba(59, 16, 19, 0.25)' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#5C4A46' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => `₹${v}`}
                      />
                      <Tooltip
                        formatter={(value: number) => formatINR(value)}
                        contentStyle={{
                          borderRadius: '0px',
                          borderColor: '#3B1013',
                          backgroundColor: '#FFFCFA',
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="totalEarnings"
                        name={t.financial.totalEarnings}
                        fill="#3B1013"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="wagePayments"
                        name={t.financial.paymentsReceived}
                        fill="#E5240A"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="advances"
                        name={t.financial.advances}
                        fill="#EBD1BA"
                        stroke="#3B1013"
                        strokeWidth={1}
                        radius={[0, 0, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Period Breakdown Table */}
          <Card>
            <CardHeader className="border-b border-[#3B1013]/12 mb-2">
              <CardTitle>{t.reports.earningsVsPayments}</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#3B1013]/20 font-editorial-label text-[11px] text-[#5C4A46]">
                    <th className="py-3 pr-3">{t.reports.period}</th>
                    <th className="py-3 px-3">{t.reports.days}</th>
                    <th className="py-3 px-3">{t.reports.hours}</th>
                    <th className="py-3 px-3 text-right">
                      {t.financial.totalEarnings}
                    </th>
                    <th className="py-3 px-3 text-right">
                      {t.financial.paymentsReceived}
                    </th>
                    <th className="py-3 pl-3 text-right">
                      {t.financial.advances}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3B1013]/12 font-editorial-body">
                  {activeData.map((row) => (
                    <tr key={row.key} className="hover:bg-[#F2E5DE]/50">
                      <td className="py-3 pr-3 font-sans font-bold text-xs uppercase tracking-[0.04em] text-[#161110]">
                        {row.label}
                      </td>
                      <td className="py-3 px-3 text-[#5C4A46]">
                        {row.workDays}
                      </td>
                      <td className="py-3 px-3 text-[#5C4A46]">
                        {row.hoursWorked + row.overtimeHours}
                      </td>
                      <td className="py-3 px-3 text-right font-money font-semibold text-[#3B1013]">
                        {formatINR(row.totalEarnings)}
                      </td>
                      <td className="py-3 px-3 text-right font-money text-[#14532D]">
                        {formatINR(row.wagePayments)}
                      </td>
                      <td className="py-3 pl-3 text-right font-money text-[#A31705]">
                        {formatINR(row.advances)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Employer Summary Table */}
      <Card>
        <CardHeader className="border-b border-[#3B1013]/12 mb-2">
          <CardTitle className="flex items-center gap-2">
            <Building2
              className="h-5 w-5 text-[#E5240A]"
              aria-hidden="true"
            />
            <span>{t.reports.employerSummary}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {employerBreakdown.length === 0 ? (
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title={t.common.noData}
            />
          ) : (
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#3B1013]/20 font-editorial-label text-[11px] text-[#5C4A46]">
                  <th className="py-3 pr-3">{t.common.employer}</th>
                  <th className="py-3 px-3">{t.reports.days}</th>
                  <th className="py-3 px-3">{t.reports.hours}</th>
                  <th className="py-3 px-3 text-right">
                    {t.financial.totalEarnings}
                  </th>
                  <th className="py-3 px-3 text-right">
                    {t.financial.paymentsReceived}
                  </th>
                  <th className="py-3 px-3 text-right">
                    {t.financial.openAdvances}
                  </th>
                  <th className="py-3 pl-3 text-right">
                    {t.financial.outstandingBalance}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3B1013]/12 font-editorial-body">
                {employerBreakdown.map((emp) => (
                  <tr key={emp.employerId} className="hover:bg-[#F2E5DE]/50">
                    <td className="py-3.5 pr-3 font-sans font-bold text-xs uppercase tracking-[0.04em] text-[#161110]">
                      {emp.employerName}
                    </td>
                    <td className="py-3.5 px-3 text-[#5C4A46]">{emp.workDays}</td>
                    <td className="py-3.5 px-3 text-[#5C4A46]">
                      {emp.totalHoursWorked + emp.totalOvertimeHours}
                    </td>
                    <td className="py-3.5 px-3 text-right font-money text-[#3B1013] font-semibold">
                      {formatINR(emp.totalEarnings)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-money text-[#14532D]">
                      {formatINR(emp.wagePayments)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-money text-[#A31705]">
                      {formatINR(emp.openAdvanceBalance)}
                    </td>
                    <td className="py-3.5 pl-3 text-right font-money font-bold text-[#3B1013]">
                      {formatINR(emp.outstandingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
