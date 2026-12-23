// app/page.tsx
import prisma from '@/lib/prisma';
import { calculateWeekdayStreak } from '@/lib/streak';
import { CheckInCard } from '@/components/CheckInCard';
import { AttendanceHeatmap } from '@/components/AttendanceHeatmap';
import { MonthlyStayChart } from '@/components/MonthlyStayChart';
import { HourlyDistributionChart } from '@/components/HourlyDistributionChart';
import { AttendanceLogTable } from '@/components/AttendanceLogTable';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Activity, Flame, Clock, CalendarDays, Timer } from 'lucide-react';
import type { Attendance } from '@prisma/client';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const records: Attendance[] = await prisma.attendance.findMany({
    orderBy: { date: 'desc' },
  });

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const todayRecord = records.find((r: Attendance) => {
    return new Date(r.date).toISOString().slice(0, 10) === todayStr;
  });

  const streak = await calculateWeekdayStreak(records);
  const currentStayMinutes = todayRecord?.checkInAt
    ? todayRecord.checkOutAt
      ? todayRecord.stayMinutes
      : Math.max(0, Math.floor((now.getTime() - new Date(todayRecord.checkInAt).getTime()) / (1000 * 60)))
    : 0;
  const totalStayMinutes = records.reduce((total, record) => total + record.stayMinutes, 0)
    + (todayRecord?.checkOutAt ? 0 : currentStayMinutes);

  return (
    <main className="min-h-screen w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 px-4 py-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6">
      {/* トップヘッダー */}
      <header className="flex flex-col gap-3.5 sm:gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4 sm:pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 dark:bg-emerald-500 dark:text-zinc-950">
              <Activity className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 truncate">Lab Dashboard</h1>
              <p className="mt-0.5 text-xs font-medium tracking-wide text-zinc-500 dark:text-zinc-400">研究室ログ</p>
            </div>
          </div>

          {/* モバイル向けテーマ切り替えボタン */}
          <div className="xl:hidden shrink-0">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* メトリクス */}
          <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 xl:w-auto xl:flex xl:items-center">
            <div className="flex items-center gap-2.5 sm:gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-sm min-w-0">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-orange-500 animate-pulse" />
              <div className="min-w-0">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">連続ストリーク</div>
                <div className="text-base sm:text-lg font-bold tabular-nums whitespace-nowrap text-orange-600 dark:text-orange-400">{streak} <span className="text-xs font-normal">日</span></div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-sm min-w-0">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-emerald-600 dark:text-emerald-500" />
              <div className="min-w-0">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">本日の滞在時間</div>
                <div className="text-base sm:text-lg font-bold tabular-nums whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                  {currentStayMinutes ? `${Math.floor(currentStayMinutes / 60)}h ${currentStayMinutes % 60}m` : '--'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-sm min-w-0">
              <CalendarDays className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-blue-600 dark:text-blue-500" />
              <div className="min-w-0">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">累計登校</div>
                <div className="text-base sm:text-lg font-bold tabular-nums whitespace-nowrap text-blue-600 dark:text-blue-400">{records.length} <span className="text-xs font-normal">日</span></div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl shadow-sm min-w-0">
              <Timer className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-violet-600 dark:text-violet-400" />
              <div className="min-w-0">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">総滞在時間</div>
                <div className="text-base sm:text-lg font-bold tabular-nums whitespace-nowrap text-violet-600 dark:text-violet-400">
                  {Math.floor(totalStayMinutes / 60)}h {totalStayMinutes % 60}m
                </div>
              </div>
            </div>
          </div>

          {/* デスクトップ向けテーマ切り替えボタン */}
          <div className="hidden xl:block shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* メインエリア */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <div className="xl:col-span-7">
          <CheckInCard todayRecord={todayRecord} />
        </div>

        <div className="xl:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
            <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">登校ヒートマップ</span>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
              <span>0時間</span>
              <span className="w-3 h-3 rounded bg-zinc-200 dark:bg-zinc-800" />
              <span className="w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-900" />
              <span className="w-3 h-3 rounded bg-emerald-400 dark:bg-emerald-700" />
              <span className="w-3 h-3 rounded bg-emerald-500 dark:bg-emerald-500" />
              <span className="w-3 h-3 rounded bg-emerald-700 dark:bg-emerald-400" />
              <span>9時間以上</span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-[160px]">
            <AttendanceHeatmap records={records} />
          </div>
        </div>
      </div>

      {/* 月別滞在時間 ＆ 入退室時間分布 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch">
        <MonthlyStayChart
          records={records}
          currentMonthKey={todayStr.slice(0, 7)}
          liveTodayMinutes={todayRecord?.checkOutAt ? 0 : currentStayMinutes}
        />
        <HourlyDistributionChart
          records={records}
          referenceDateStr={todayStr}
        />
      </div>

      {/* 直近の打刻ログ */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm flex-1">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-3 sm:mb-4">直近の打刻ログ</h2>
        <AttendanceLogTable records={records} />
      </div>
    </main>
  );
}
