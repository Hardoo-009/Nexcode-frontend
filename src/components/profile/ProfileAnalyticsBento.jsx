import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import useTheme from '../../hooks/useTheme';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function ActivityTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const totalEntry = payload.find((p) => p.dataKey === 'total');
  const acceptedEntry = payload.find((p) => p.dataKey === 'accepted');

  return (
    <div className="rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-menu)] px-3 py-2 shadow-lg">
      <p className="font-sans text-[11.5px] font-medium text-[var(--lp-text)]">
        {formatShortDate(label)}
      </p>
      <div className="mt-1.5 space-y-1 font-mono text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 font-sans text-[11px] text-[var(--lp-text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--lp-accent)]" />
            Total runs
          </span>
          <span className="font-medium text-[var(--lp-text)]">
            {totalEntry?.value ?? 0}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 font-sans text-[11px] text-[var(--lp-text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--lp-success)]" />
            Accepted
          </span>
          <span className="font-medium text-[var(--lp-success)]">
            {acceptedEntry?.value ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ProfileAnalyticsBento({
  difficultyStats,
  overview,
  activity30Days = [],
}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const easySolved = Number(difficultyStats?.easy?.solved) || 0;
  const easyTotal = Number(difficultyStats?.easy?.total) || 0;
  const mediumSolved = Number(difficultyStats?.medium?.solved) || 0;
  const mediumTotal = Number(difficultyStats?.medium?.total) || 0;
  const hardSolved = Number(difficultyStats?.hard?.solved) || 0;
  const hardTotal = Number(difficultyStats?.hard?.total) || 0;

  const totalSolved =
    overview?.totalSolved !== undefined
      ? Number(overview.totalSolved) || 0
      : easySolved + mediumSolved + hardSolved;

  const totalProblems =
    overview?.totalProblems !== undefined
      ? Number(overview.totalProblems) || 0
      : easyTotal + mediumTotal + hardTotal;

  const size = 132;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio =
    totalProblems > 0 ? Math.min(1, totalSolved / totalProblems) : 0;

  const difficultyRows = [
    {
      key: 'easy',
      label: 'Easy',
      solved: easySolved,
      total: easyTotal,
      colorVar: 'var(--lp-success)',
    },
    {
      key: 'medium',
      label: 'Medium',
      solved: mediumSolved,
      total: mediumTotal,
      colorVar: 'var(--lp-warning)',
    },
    {
      key: 'hard',
      label: 'Hard',
      solved: hardSolved,
      total: hardTotal,
      colorVar: 'var(--lp-danger)',
    },
  ];

  const totalStroke = isLight ? '#334155' : '#d4c5a3';
  const acceptedStroke = isLight ? '#15803d' : '#7bc89c';
  const gridStroke = isLight ? '#e2e8f0' : '#3c3833';
  const tickFill = isLight ? '#64748b' : '#7c756c';

  const chartData = Array.isArray(activity30Days)
    ? activity30Days.map((item) => ({
        date: item.date,
        total: Number(item.total ?? item.count ?? 0),
        accepted: Number(item.accepted ?? 0),
      }))
    : [];

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Card: Difficulty Mastery Ring */}
      <div className="profile-card rounded-[14px] p-5 sm:p-6 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
            Difficulty Mastery
          </h2>
          <span className="font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
            {totalProblems > 0 ? Math.round(ratio * 100) : 0}%
          </span>
        </div>

        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          {/* Animated Radial Ring */}
          <div className="relative flex shrink-0 items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--lp-surface-elevated)"
                strokeWidth={strokeWidth}
              />
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--lp-success)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{
                  strokeDashoffset: circumference * (1 - ratio),
                }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[20px] font-semibold tabular-nums text-[var(--lp-text)]">
                {totalSolved}
                <span className="text-sm font-normal text-[var(--lp-text-muted)]">
                  /{totalProblems}
                </span>
              </span>
              <span className="font-sans text-[11px] text-[var(--lp-text-muted)]">
                Solved
              </span>
            </div>
          </div>

          {/* Easy / Medium / Hard Rows */}
          <div className="w-full flex-1 space-y-3.5">
            {difficultyRows.map((row) => {
              const pct =
                row.total > 0 ? Math.min(100, (row.solved / row.total) * 100) : 0;
              return (
                <div key={row.key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span
                      className="font-sans font-medium"
                      style={{ color: row.colorVar }}
                    >
                      {row.label}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--lp-text)]">
                      {row.solved}
                      <span className="text-[var(--lp-text-muted)]">
                        /{row.total}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: row.colorVar }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Card: 30-Day Activity Chart */}
      <div className="profile-card rounded-[14px] p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
              30-Day Activity
            </h2>
            <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
              Daily total vs. accepted submissions
            </p>
          </div>

          <div className="flex items-center gap-4 font-sans text-xs text-[var(--lp-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: totalStroke }}
              />
              Total
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: acceptedStroke }}
              />
              Accepted
            </span>
          </div>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="profileTotalFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={totalStroke} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={totalStroke} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profileAcceptedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={acceptedStroke}
                    stopOpacity={0.26}
                  />
                  <stop offset="95%" stopColor={acceptedStroke} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridStroke}
                strokeOpacity={0.55}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                tick={{ fill: tickFill, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={28}
              />

              <YAxis
                allowDecimals={false}
                domain={[0, 'auto']}
                tick={{ fill: tickFill, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip content={<ActivityTooltip />} />

              <Area
                type="monotone"
                dataKey="total"
                stroke={totalStroke}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#profileTotalFill)"
              />

              <Area
                type="monotone"
                dataKey="accepted"
                stroke={acceptedStroke}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#profileAcceptedFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
