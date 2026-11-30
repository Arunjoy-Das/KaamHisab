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
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14452F]">
          {t.reports.title}
        </h1>
        <p className="text-sm text-[#5B6B61] mt-1">{t.reports.subtitle}</p>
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
                  className="h-5 w-5 text-[#14452F]"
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
                        stroke="#E6DDD0"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: '#5B6B61' }}
                        axisLine={{ stroke: '#E6DDD0' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#5B6B61' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => `₹${v}`}
                      />
                      <Tooltip
                        formatter={(value: number) => formatINR(value)}
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: '#E6DDD0',
                          backgroundColor: '#FFFFFF',
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="totalEarnings"
                        name={t.financial.totalEarnings}
                        fill="#14452F"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="wagePayments"
                        name={t.financial.paymentsReceived}
                        fill="#277952"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="advances"
                        name={t.financial.advances}
                        fill="#C26D1F"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Period Breakdown Table */}
          <Card>
            <CardHeader>
              <CardTitle>{t.reports.earningsVsPayments}</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6DDD0] text-xs uppercase text-[#5B6B61]">
                    <th className="py-2.5 pr-3 font-semibold">
                      {t.reports.period}
                    </th>
                    <th className="py-2.5 px-3 font-semibold">
                      {t.reports.days}
                    </th>
                    <th className="py-2.5 px-3 font-semibold">
                      {t.reports.hours}
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      {t.financial.totalEarnings}
                    </th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      {t.financial.paymentsReceived}
                    </th>
                    <th className="py-2.5 pl-3 font-semibold text-right">
                      {t.financial.advances}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DDD0]">
                  {activeData.map((row) => (
                    <tr key={row.key} className="hover:bg-[#FAF7F2]/70">
                      <td className="py-2.5 pr-3 font-semibold text-[#16221B]">
                        {row.label}
                      </td>
                      <td className="py-2.5 px-3 text-[#334239]">
                        {row.workDays}
                      </td>
                      <td className="py-2.5 px-3 text-[#334239]">
                        {row.hoursWorked + row.overtimeHours}
                      </td>
                      <td className="py-2.5 px-3 text-right font-money font-semibold text-[#14452F]">
                        {formatINR(row.totalEarnings)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-money text-[#065F46]">
                        {formatINR(row.wagePayments)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-money text-[#9A5416]">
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
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2
              className="h-5 w-5 text-[#14452F]"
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
                <tr className="border-b border-[#E6DDD0] text-xs uppercase text-[#5B6B61]">
                  <th className="py-2.5 pr-3 font-semibold">
                    {t.common.employer}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">{t.reports.days}</th>
                  <th className="py-2.5 px-3 font-semibold">
                    {t.reports.hours}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {t.financial.totalEarnings}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {t.financial.paymentsReceived}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {t.financial.openAdvances}
                  </th>
                  <th className="py-2.5 pl-3 font-semibold text-right">
                    {t.financial.outstandingBalance}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDD0]">
                {employerBreakdown.map((emp) => (
                  <tr key={emp.employerId} className="hover:bg-[#FAF7F2]/70">
                    <td className="py-3 pr-3 font-bold text-[#16221B]">
                      {emp.employerName}
                    </td>
                    <td className="py-3 px-3 text-[#334239]">{emp.workDays}</td>
                    <td className="py-3 px-3 text-[#334239]">
                      {emp.totalHoursWorked + emp.totalOvertimeHours}
                    </td>
                    <td className="py-3 px-3 text-right font-money text-[#14452F] font-semibold">
                      {formatINR(emp.totalEarnings)}
                    </td>
                    <td className="py-3 px-3 text-right font-money text-[#065F46]">
                      {formatINR(emp.wagePayments)}
                    </td>
                    <td className="py-3 px-3 text-right font-money text-[#9A5416]">
                      {formatINR(emp.openAdvanceBalance)}
                    </td>
                    <td className="py-3 pl-3 text-right font-money font-bold text-[#14452F]">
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
