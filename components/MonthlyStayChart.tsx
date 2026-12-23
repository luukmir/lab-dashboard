// components/MonthlyStayChart.tsx
'use client';

import { useMemo, useState } from 'react';

interface MonthlyRecord {
  date: Date;
  stayMinutes: number;
}

interface MonthDatum {
  key: string; // 'YYYY-MM'
  year: number;
  month: number;
  totalMinutes: number;
  days: number;
}

interface Props {
  records: MonthlyRecord[];
  currentMonthKey: string;
  liveTodayMinutes?: number;
}

function getHourTicks(maxHours: number): { yMax: number; ticks: number[] } {
  const candidates = [5, 10, 20, 25, 50, 100, 200, 500];
  let step = candidates[candidates.length - 1];
  for (const candidate of candidates) {
    if (Math.ceil(maxHours / candidate) <= 5) {
      step = candidate;
      break;
    }
  }
  const steps = Math.max(2, Math.ceil(maxHours / step));
  const yMax = steps * step;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => i * step);
  return { yMax, ticks };
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function parseMonthKey(key: string): { year: number; month: number } {
  const [y, m] = key.split('-').map(Number);
  return { year: y, month: m };
}

function formatMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function MonthlyStayChart({ records, currentMonthKey, liveTodayMinutes = 0 }: Props) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const { months, averageMinutes, maxMinutes, spansMultipleYears } = useMemo(() => {
    const map = new Map<string, { totalMinutes: number; days: number }>();

    for (const record of records) {
      const key = new Date(record.date).toISOString().slice(0, 7);
      const existing = map.get(key) ?? { totalMinutes: 0, days: 0 };
      existing.totalMinutes += record.stayMinutes;
      existing.days += 1;
      map.set(key, existing);
    }

    if (liveTodayMinutes > 0) {
      const existing = map.get(currentMonthKey) ?? { totalMinutes: 0, days: 0 };
      existing.totalMinutes += liveTodayMinutes;
      map.set(currentMonthKey, existing);
    }

    if (map.size === 0) {
      return {
        months: [] as MonthDatum[],
        averageMinutes: 0,
        maxMinutes: 0,
        spansMultipleYears: false,
      };
    }

    const keys = [...map.keys()].sort();
    const start = parseMonthKey(keys[0]);
    const end = parseMonthKey(keys[keys.length - 1]);

    const filled: MonthDatum[] = [];
    let year = start.year;
    let month = start.month;
    while (year < end.year || (year === end.year && month <= end.month)) {
      const key = formatMonthKey(year, month);
      const entry = map.get(key);
      filled.push({
        key,
        year,
        month,
        totalMinutes: entry?.totalMinutes ?? 0,
        days: entry?.days ?? 0,
      });
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }

    const activeMonths = filled.filter((m) => m.totalMinutes > 0);
    const totalSum = activeMonths.reduce((sum, m) => sum + m.totalMinutes, 0);
    const avg = activeMonths.length > 0 ? totalSum / activeMonths.length : 0;
    const maxMin = Math.max(0, ...filled.map((m) => m.totalMinutes));

    return {
      months: filled,
      averageMinutes: avg,
      maxMinutes: maxMin,
      spansMultipleYears: start.year !== end.year,
    };
  }, [records, currentMonthKey, liveTodayMinutes]);

  const { yMax, ticks } = useMemo(() => getHourTicks(maxMinutes / 60), [maxMinutes]);

  const latestMonth = months.length > 0 ? months[months.length - 1] : null;
  const activeKey = hoveredKey ?? selectedKey ?? latestMonth?.key ?? null;

  return (
    <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">月別滞在時間</h2>
        <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
          月平均 {averageMinutes > 0 ? `${(averageMinutes / 60).toFixed(1)}h` : '--'}
        </span>
      </div>

      {months.length === 0 ? (
        <div className="flex h-[200px] sm:h-[220px] items-center justify-center text-sm text-zinc-400 dark:text-zinc-500">
          まだデータがありません。
        </div>
      ) : (
        <div className="flex h-[200px] sm:h-[220px] gap-1">
          {/* Y軸ラベル */}
          <div className="flex flex-col w-10 shrink-0 pt-5 pb-6">
            <div className="relative flex-1">
              {ticks.map((tick) => {
                const bottomPct = (tick / yMax) * 100;
                return (
                  <span
                    key={tick}
                    style={{ bottom: `${bottomPct}%` }}
                    className="absolute right-0 pr-2 translate-y-1/2 text-[10px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500 leading-none"
                  >
                    {tick}h
                  </span>
                );
              })}
            </div>
          </div>

          {/* グラフ領域 */}
          <div className="flex-1 min-w-0 overflow-x-auto">
            <div className="flex flex-col h-full min-w-full">
              <div className="relative flex-1 mt-5 mb-6 flex items-end gap-2 sm:gap-3 px-1">
                {/* 水平グリッド線 */}
                {ticks.map((tick) => {
                  const bottomPct = (tick / yMax) * 100;
                  return (
                    <div
                      key={tick}
                      style={{ bottom: `${bottomPct}%` }}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 border-t ${tick === 0 ? 'border-zinc-300 dark:border-zinc-700' : 'border-dashed border-zinc-200/90 dark:border-zinc-800'}`}
                    />
                  );
                })}

                {/* 月別バー */}
                {months.map((datum, index) => {
                  const hours = datum.totalMinutes / 60;
                  const heightPct = Math.min(100, (hours / yMax) * 100);
                  const roundedHours = Math.round(hours);
                  const isActive = datum.key === activeKey;
                  const showYear = spansMultipleYears && (index === 0 || datum.month === 1);
                  const xLabel = showYear ? `${String(datum.year).slice(2)}/${datum.month}` : `${datum.month}月`;
                  const ariaLabel = `${datum.year}年${datum.month}月: ${formatDuration(datum.totalMinutes)}（${datum.days}日）`;

                  return (
                    <button
                      key={datum.key}
                      type="button"
                      onMouseEnter={() => setHoveredKey(datum.key)}
                      onMouseLeave={() => setHoveredKey((cur) => (cur === datum.key ? null : cur))}
                      onFocus={() => setHoveredKey(datum.key)}
                      onBlur={() => setHoveredKey((cur) => (cur === datum.key ? null : cur))}
                      onClick={() => setSelectedKey((cur) => (cur === datum.key ? null : datum.key))}
                      title={ariaLabel}
                      aria-label={ariaLabel}
                      aria-pressed={selectedKey === datum.key}
                      className="group relative flex-1 min-w-[48px] h-full cursor-pointer appearance-none border-0 bg-transparent p-0 focus:outline-none touch-manipulation"
                    >
                      {/* 棒の直上の値ラベル */}
                      <span
                        style={{ bottom: `calc(${heightPct}% + 4px)` }}
                        className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-mono tabular-nums leading-none transition-colors ${datum.totalMinutes === 0
                          ? 'text-zinc-400 dark:text-zinc-600'
                          : isActive
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-zinc-600 dark:text-zinc-400'
                          }`}
                      >
                        {roundedHours}h
                      </span>

                      {/* 縦棒 */}
                      <div className="absolute inset-x-0 bottom-0 h-full flex items-end justify-center">
                        {datum.totalMinutes > 0 && (
                          <span
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[48px] min-h-[2px] rounded-t-md transition-colors ${isActive
                              ? 'bg-emerald-600 dark:bg-emerald-400'
                              : 'bg-emerald-500/85 dark:bg-emerald-500/80'
                              }`}
                          />
                        )}
                      </div>

                      {/* X軸ラベル */}
                      <span
                        className={`absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-mono tabular-nums leading-none ${isActive
                          ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                          : 'text-zinc-500 dark:text-zinc-400'
                          }`}
                      >
                        {xLabel}
                      </span>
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
