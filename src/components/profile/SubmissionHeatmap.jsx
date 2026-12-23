import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import useTheme from '../../hooks/useTheme';

const DARK_COLORS = ['#1c1a18', '#2f3b33', '#3d5c49', '#588c6c', '#7bc89c'];
const LIGHT_COLORS = ['#e2e8f0', '#bbf7d0', '#86efac', '#22c55e', '#15803d'];

function getLevel(count) {
  if (!count || count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

function toUtcIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function formatReadableUtcDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function SubmissionHeatmap({
  heatmap,
  selectedDate,
  onSelectDate,
}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const palette = isLight ? LIGHT_COLORS : DARK_COLORS;
  const [hoveredCell, setHoveredCell] = useState(null);

  const totalYearSubmissions = Number(heatmap?.totalLastYear) || 0;
  const activeDays = Number(heatmap?.activeDays) || 0;

  const { weeks, monthLabels } = useMemo(() => {
    const dailyCounts = Array.isArray(heatmap?.dailyCounts)
      ? heatmap.dailyCounts
      : Array.isArray(heatmap)
        ? heatmap
        : [];

    const countMap = new Map();
    for (const item of dailyCounts) {
      const key = String(item?.date || '').slice(0, 10);
      const count = Number(item?.count) || 0;
      if (key) {
        countMap.set(key, count);
      }
    }

    const now = new Date();
    const todayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    const endSundayOffset = todayUtc.getUTCDay();
    const startUtc = new Date(todayUtc);
    startUtc.setUTCDate(todayUtc.getUTCDate() - (52 * 7 + endSundayOffset));

    const builtWeeks = [];
    const rawLabels = [];
    let lastMonth = -1;

    for (let w = 0; w < 53; w += 1) {
      const weekCells = [];
      for (let d = 0; d < 7; d += 1) {
        const cellDate = new Date(startUtc);
        cellDate.setUTCDate(startUtc.getUTCDate() + w * 7 + d);
        const iso = toUtcIsoDate(cellDate);
        const isFuture = cellDate > todayUtc;
        const count = isFuture ? 0 : countMap.get(iso) || 0;

        if (d === 0 && cellDate.getUTCMonth() !== lastMonth && !isFuture) {
          lastMonth = cellDate.getUTCMonth();
          rawLabels.push({
            weekIndex: w,
            label: cellDate.toLocaleDateString('en-US', {
              month: 'short',
              timeZone: 'UTC',
            }),
          });
        }

        weekCells.push({
          iso,
          count,
          level: getLevel(count),
          isFuture,
        });
      }
      builtWeeks.push(weekCells);
    }

    // Prevent month label overlap (e.g. Dec & Jan colliding at column 0..2)
    const spacedLabels = [];
    for (let i = 0; i < rawLabels.length; i += 1) {
      const curr = rawLabels[i];
      const next = rawLabels[i + 1];
      if (i === 0 && next && next.weekIndex - curr.weekIndex < 3) {
        continue;
      }
      if (
        spacedLabels.length > 0 &&
        curr.weekIndex - spacedLabels[spacedLabels.length - 1].weekIndex < 3
      ) {
        continue;
      }
      spacedLabels.push(curr);
    }

    return {
      weeks: builtWeeks,
      monthLabels: spacedLabels,
    };
  }, [heatmap]);

  return (
    <section className="profile-card rounded-[14px] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
            Submission Activity
          </h2>
          <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
            <span className="font-mono font-medium tabular-nums text-[var(--lp-text)]">
              {totalYearSubmissions}
            </span>{' '}
            {totalYearSubmissions === 1 ? 'submission' : 'submissions'} across{' '}
            <span className="font-mono font-medium tabular-nums text-[var(--lp-text)]">
              {activeDays}
            </span>{' '}
            active {activeDays === 1 ? 'day' : 'days'} in the past year
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 font-sans text-[11px] text-[var(--lp-text-muted)]">
          <span>Less</span>
          {palette.map((color, idx) => (
            <span
              key={idx}
              className="h-3 w-3 rounded-[3px] border border-black/5 [[data-nexcode-theme='dark']_&]:border-white/5"
              style={{ backgroundColor: color }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      {/* Scrollable 53x7 Heatmap (fills card width on desktop, scrolls cleanly on mobile) */}
      <div className="ws-scroll overflow-x-auto pb-2">
        <div className="w-full min-w-[720px]">
          {/* Month Labels Row */}
          <div className="mb-1.5 grid grid-cols-[28px_1fr] items-center gap-2">
            <div />
            <div
              className="grid gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(10px, 1fr))`,
              }}
            >
              {monthLabels.map((m) => (
                <span
                  key={`${m.weekIndex}-${m.label}`}
                  style={{ gridColumnStart: m.weekIndex + 1 }}
                  className="overflow-visible whitespace-nowrap font-sans text-[10.5px] text-[var(--lp-text-muted)]"
                >
                  {m.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[28px_1fr] items-stretch gap-2">
            {/* Weekday Labels */}
            <div className="grid grid-rows-7 gap-[3px] font-sans text-[10px] text-[var(--lp-text-muted)]">
              <span className="flex items-center" />
              <span className="flex items-center">Mon</span>
              <span className="flex items-center" />
              <span className="flex items-center">Wed</span>
              <span className="flex items-center" />
              <span className="flex items-center">Fri</span>
              <span className="flex items-center" />
            </div>

            {/* 53-week Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="grid grid-flow-col grid-rows-7 gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(10px, 1fr))`,
              }}
            >
              {weeks.map((week, wIdx) =>
                week.map((cell, dIdx) => {
                  const isSelected = selectedDate === cell.iso;
                  const bg = cell.isFuture
                    ? 'transparent'
                    : palette[cell.level];

                  return (
                    <button
                      key={`${wIdx}-${dIdx}`}
                      type="button"
                      disabled={cell.isFuture}
                      onMouseEnter={() =>
                        !cell.isFuture && setHoveredCell(cell)
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      onFocus={() => !cell.isFuture && setHoveredCell(cell)}
                      onBlur={() => setHoveredCell(null)}
                      onClick={() => {
                        if (cell.isFuture || cell.count === 0) return;
                        onSelectDate?.(isSelected ? null : cell.iso);
                      }}
                      aria-label={
                        cell.isFuture
                          ? undefined
                          : `${cell.count} submissions on ${formatReadableUtcDate(cell.iso)}`
                      }
                      style={{ backgroundColor: bg }}
                      className={`aspect-square w-full rounded-[2.5px] transition-transform duration-100 ${
                        cell.isFuture
                          ? 'pointer-events-none'
                          : cell.count > 0
                            ? 'cursor-pointer hover:scale-125'
                            : 'cursor-default'
                      } ${
                        isSelected
                          ? 'ring-2 ring-[var(--lp-accent)] ring-offset-1 ring-offset-[var(--lp-surface)]'
                          : ''
                      }`}
                    />
                  );
                }),
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Live Hover / Filter Caption */}
      <div className="mt-2 flex min-h-[20px] flex-wrap items-center justify-between gap-2 font-sans text-xs text-[var(--lp-text-secondary)]">
        <span>
          {hoveredCell ? (
            <>
              <strong className="font-medium text-[var(--lp-text)]">
                {hoveredCell.count === 0
                  ? 'No submissions'
                  : `${hoveredCell.count} ${hoveredCell.count === 1 ? 'submission' : 'submissions'}`}
              </strong>{' '}
              on {formatReadableUtcDate(hoveredCell.iso)}
            </>
          ) : (
            <span className="text-[var(--lp-text-muted)]">
              Hover a square to inspect daily runs, or click an active day to
              filter submissions.
            </span>
          )}
        </span>

        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectDate?.(null)}
            className="cursor-pointer font-medium text-[var(--lp-accent)] underline underline-offset-4 hover:opacity-85"
          >
            Clear filter ({formatReadableUtcDate(selectedDate)})
          </button>
        )}
      </div>
    </section>
  );
}
