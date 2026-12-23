// components/HourlyDistributionChart.tsx
'use client';

import { useMemo, useState } from 'react';
import { format, subMonths } from 'date-fns';

type Period = 'all' | '3m' | '1m';

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: 'all', label: '全期間' },
  { value: '3m', label: '直近3ヶ月' },
  { value: '1m', label: '直近1ヶ月' },
];

interface HourlyRecord {
  date: Date;
  checkInAt: Date | null;
  checkOutAt: Date | null;
}

interface Props {
  records: HourlyRecord[];
  referenceDateStr: string;
}

const jstTimeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
  timeZone: 'Asia/Tokyo',
});

function extractJstHourMinute(value: Date | string): { hour: number; minute: number } | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = jstTimeFormatter.formatToParts(date);
  const hourPart = parts.find((p) => p.type === 'hour')?.value;
  const minutePart = parts.find((p) => p.type === 'minute')?.value;
  if (hourPart === undefined || minutePart === undefined) return null;
  return { hour: Number(hourPart) % 24, minute: Number(minutePart) };
}

function formatClockMinutes(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(normalized / 60)).padStart(2, '0');
  const mm = String(normalized % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getCountTicks(maxCount: number): { yMax: number; ticks: number[] } {
  const candidates = [1, 2, 5, 10, 20, 50, 100];
  let step = candidates[candidates.length - 1];
  for (const candidate of candidates) {
    if (Math.ceil(maxCount / candidate) <= 5) {
      step = candidate;
      break;
    }
  }
  const steps = Math.max(2, Math.ceil(maxCount / step));
  const yMax = steps * step;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => i * step);
  return { yMax, ticks };
}

export function HourlyDistributionChart({ records, referenceDateStr }: Props) {
  const [period, setPeriod] = useState<Period>('all');
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const stats = useMemo(() => {
    const refDate = new Date(`${referenceDateStr}T00:00:00Z`);
    const cutoffStr = period === 'all'
      ? null
      : format(subMonths(refDate, period === '3m' ? 3 : 1), 'yyyy-MM-dd');

    const inCounts = Array.from({ length: 24 }, () => 0);
    const outCounts = Array.from({ length: 24 }, () => 0);

    let inSumMinutes = 0;
    let inTotal = 0;
    let outSumMinutes = 0;
    let outTotal = 0;

    for (const record of records) {
      if (cutoffStr) {
        const recordDateStr = new Date(record.date).toISOString().slice(0, 10);
        if (recordDateStr < cutoffStr) continue;
      }

      if (record.checkInAt) {
        const hm = extractJstHourMinute(record.checkInAt);
        if (hm) {
          inCounts[hm.hour] += 1;
          inSumMinutes += hm.hour * 60 + hm.minute;
          inTotal += 1;
        }
      }

      if (record.checkOutAt) {
        const hm = extractJstHourMinute(record.checkOutAt);
        if (hm) {
          outCounts[hm.hour] += 1;
          const adjustedHour = hm.hour < 5 ? hm.hour + 24 : hm.hour;
          outSumMinutes += adjustedHour * 60 + hm.minute;
          outTotal += 1;
        }
      }
    }

    const totalEvents = inTotal + outTotal;
    if (totalEvents === 0) {
      return {
        hasData: false,
        inCounts,
        outCounts,
        inTotal,
        outTotal,
        avgIn: null as string | null,
        avgOut: null as string | null,
        hours: [] as number[],
        maxCount: 0,
        peakInHour: null as number | null,
        peakInCount: 0,
        peakOutHour: null as number | null,
        peakOutCount: 0,
      };
    }

    let minHour = 23;
    let maxHour = 0;
    let peakInHour: number | null = null;
    let peakInCount = 0;
    let peakOutHour: number | null = null;
    let peakOutCount = 0;
    let maxCount = 0;

    for (let h = 0; h < 24; h += 1) {
      if (inCounts[h] > 0 || outCounts[h] > 0) {
        if (h < minHour) minHour = h;
        if (h > maxHour) maxHour = h;
      }
      if (inCounts[h] > peakInCount) {
        peakInCount = inCounts[h];
        peakInHour = h;
      }
      if (outCounts[h] > peakOutCount) {
        peakOutCount = outCounts[h];
        peakOutHour = h;
      }
      if (inCounts[h] > maxCount) maxCount = inCounts[h];
      if (outCounts[h] > maxCount) maxCount = outCounts[h];
    }

    const startHour = Math.min(8, minHour);
    const endHour = Math.max(21, maxHour);
    const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

    return {
      hasData: true,
      inCounts,
      outCounts,
      inTotal,
      outTotal,
      avgIn: inTotal > 0 ? formatClockMinutes(inSumMinutes / inTotal) : null,
      avgOut: outTotal > 0 ? formatClockMinutes(outSumMinutes / outTotal) : null,
      hours,
      maxCount,
      peakInHour,
      peakInCount,
      peakOutHour,
      peakOutCount,
    };
  }, [records, referenceDateStr, period]);

  const { yMax, ticks } = useMemo(() => getCountTicks(stats.maxCount), [stats.maxCount]);
  const activeHour = hoveredHour ?? selectedHour;

  const handlePeriodChange = (nextPeriod: Period) => {
    setPeriod(nextPeriod);
    setSelectedHour(null);
    setHoveredHour(null);
  };

  return (
    <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">入退室時間分布</h2>
          <div
            role="group"
            aria-label="集計期間"
            className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80"
          >
            {PERIOD_OPTIONS.map((option) => {
              const isSelected = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handlePeriodChange(option.value)}
                  aria-pressed={isSelected}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors touch-manipulation ${isSelected
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
          <div className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
              入室
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
              退出
            </span>
          </div>
          {stats.hasData && (
            <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              平均 {stats.avgIn ?? '--:--'} 〜 {stats.avgOut ?? '--:--'}（{Math.max(stats.inTotal, stats.outTotal)}件）
            </span>
          )}
        </div>
      </div>

      {!stats.hasData ? (
        <div className="flex h-[200px] sm:h-[220px] items-center justify-center text-sm text-zinc-400 dark:text-zinc-500">
          この期間の記録がありません。
        </div>
      ) : (
        <div className="flex h-[200px] sm:h-[220px] gap-1">
          {/* Y軸ラベル（上下ミラー） */}
          <div className="flex flex-col w-7 shrink-0">
            <div className="relative flex-1 min-h-0 mt-2">
              {ticks.filter((t) => t > 0).map((tick) => {
                const bottomPct = (tick / yMax) * 100;
                return (
                  <span
                    key={`in-${tick}`}
                    style={{ bottom: `${bottomPct}%` }}
                    className="absolute right-0 pr-1.5 translate-y-1/2 text-[10px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500 leading-none"
                  >
                    {tick}
                  </span>
                );
              })}
            </div>
            <div className="h-6 shrink-0" />
            <div className="relative flex-1 min-h-0 mb-2">
              {ticks.filter((t) => t > 0).map((tick) => {
                const topPct = (tick / yMax) * 100;
                return (
                  <span
                    key={`out-${tick}`}
                    style={{ top: `${topPct}%` }}
                    className="absolute right-0 pr-1.5 -translate-y-1/2 text-[10px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500 leading-none"
                  >
                    {tick}
                  </span>
                );
              })}
            </div>
          </div>

          {/* グラフ領域（上下ミラー棒グラフ） */}
          <div className="flex-1 min-w-0 overflow-x-auto">
            <div className="flex flex-col h-full min-w-full">
              {/* 上側: 入室 */}
              <div className="relative flex-1 min-h-0 mt-2 flex items-end px-0.5 border-b border-zinc-300 dark:border-zinc-700">
                {ticks.filter((t) => t > 0).map((tick) => {
                  const bottomPct = (tick / yMax) * 100;
                  return (
                    <div
                      key={`in-grid-${tick}`}
                      style={{ bottom: `${bottomPct}%` }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 border-t border-dashed border-zinc-200/90 dark:border-zinc-800"
                    />
                  );
                })}
                {stats.hours.map((hour) => {
                  const inCount = stats.inCounts[hour];
                  const outCount = stats.outCounts[hour];
                  const inPct = Math.min(100, (inCount / yMax) * 100);
                  const isActive = activeHour === hour;
                  const ariaLabel = `${hour}時台: 入室 ${inCount}回 / 退出 ${outCount}回`;

                  return (
                    <button
                      key={`in-${hour}`}
                      type="button"
                      onMouseEnter={() => setHoveredHour(hour)}
                      onMouseLeave={() => setHoveredHour((cur) => (cur === hour ? null : cur))}
                      onFocus={() => setHoveredHour(hour)}
                      onBlur={() => setHoveredHour((cur) => (cur === hour ? null : cur))}
                      onClick={() => setSelectedHour((cur) => (cur === hour ? null : hour))}
                      title={ariaLabel}
                      aria-label={ariaLabel}
                      aria-pressed={selectedHour === hour}
                      className={`relative flex-1 min-w-[20px] h-full flex items-end justify-center px-[2px] cursor-pointer appearance-none border-0 focus:outline-none touch-manipulation transition-colors ${isActive ? 'bg-zinc-100/80 dark:bg-zinc-800/60 rounded-t' : 'bg-transparent'}`}
                    >
                      {inCount > 0 && (
                        <span
                          style={{ height: `${inPct}%` }}
                          className={`w-full max-w-[16px] min-h-[2px] rounded-t-sm transition-colors ${isActive ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-emerald-500'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 中央: 時間軸 */}
              <div className="h-6 shrink-0 flex items-center px-0.5">
                {stats.hours.map((hour) => {
                  const isActive = activeHour === hour;
                  return (
                    <span
                      key={`axis-${hour}`}
                      className={`flex-1 min-w-[20px] text-center whitespace-nowrap text-[10px] sm:text-[11px] font-mono tabular-nums leading-none ${isActive
                        ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                    >
                      {hour}
                    </span>
                  );
                })}
              </div>

              {/* 下側: 退出 */}
              <div className="relative flex-1 min-h-0 mb-2 flex items-start px-0.5 border-t border-zinc-300 dark:border-zinc-700">
                {ticks.filter((t) => t > 0).map((tick) => {
                  const topPct = (tick / yMax) * 100;
                  return (
                    <div
                      key={`out-grid-${tick}`}
                      style={{ top: `${topPct}%` }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 border-t border-dashed border-zinc-200/90 dark:border-zinc-800"
                    />
                  );
                })}
                {stats.hours.map((hour) => {
                  const inCount = stats.inCounts[hour];
                  const outCount = stats.outCounts[hour];
                  const outPct = Math.min(100, (outCount / yMax) * 100);
                  const isActive = activeHour === hour;
                  const ariaLabel = `${hour}時台: 入室 ${inCount}回 / 退出 ${outCount}回`;

                  return (
                    <button
                      key={`out-${hour}`}
                      type="button"
                      onMouseEnter={() => setHoveredHour(hour)}
                      onMouseLeave={() => setHoveredHour((cur) => (cur === hour ? null : cur))}
                      onFocus={() => setHoveredHour(hour)}
                      onBlur={() => setHoveredHour((cur) => (cur === hour ? null : cur))}
                      onClick={() => setSelectedHour((cur) => (cur === hour ? null : hour))}
                      title={ariaLabel}
                      aria-label={ariaLabel}
                      aria-pressed={selectedHour === hour}
                      className={`relative flex-1 min-w-[20px] h-full flex items-start justify-center px-[2px] cursor-pointer appearance-none border-0 focus:outline-none touch-manipulation transition-colors ${isActive ? 'bg-zinc-100/80 dark:bg-zinc-800/60 rounded-b' : 'bg-transparent'}`}
                    >
                      {outCount > 0 && (
                        <span
                          style={{ height: `${outPct}%` }}
                          className={`w-full max-w-[16px] min-h-[2px] rounded-b-sm transition-colors ${isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-blue-500'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
