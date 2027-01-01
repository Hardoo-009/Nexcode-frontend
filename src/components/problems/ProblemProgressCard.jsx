import { useId, useMemo } from 'react';
import { motion } from 'motion/react';

const DIFFICULTY_META = [
  { key: 'easy', label: 'Easy', color: 'var(--lp-success)' },
  { key: 'medium', label: 'Medium', color: 'var(--lp-warning)' },
  { key: 'hard', label: 'Hard', color: 'var(--lp-danger)' },
];

export default function ProblemProgressCard({
  problems = [],
  solvedIdSet,
  platformStats = null,
}) {
  const ringGradId = useId().replace(/:/g, '');

  const stats = useMemo(() => {
    if (platformStats?.byDifficulty) {
      const counts = {
        easy: {
          solved: Number(platformStats.byDifficulty.easy?.solved) || 0,
          total: Number(platformStats.byDifficulty.easy?.total) || 0,
        },
        medium: {
          solved: Number(platformStats.byDifficulty.medium?.solved) || 0,
          total: Number(platformStats.byDifficulty.medium?.total) || 0,
        },
        hard: {
          solved: Number(platformStats.byDifficulty.hard?.solved) || 0,
          total: Number(platformStats.byDifficulty.hard?.total) || 0,
        },
      };
      const total = Number(platformStats.totalProblems) || 0;
      const totalSolved = Number(platformStats.totalSolved) || 0;
      const ratio = total > 0 ? totalSolved / total : 0;
      return { counts, totalSolved, total, ratio };
    }

    const counts = {
      easy: { solved: 0, total: 0 },
      medium: { solved: 0, total: 0 },
      hard: { solved: 0, total: 0 },
    };
    let totalSolved = 0;

    for (const p of problems) {
      if (!p || typeof p !== 'object') continue;
      const diff = String(p.difficulty ?? '')
        .trim()
        .toLowerCase();
      const isSolved =
        p._id !== undefined && solvedIdSet?.has(String(p._id));

      if (isSolved) totalSolved += 1;
      if (counts[diff]) {
        counts[diff].total += 1;
        if (isSolved) counts[diff].solved += 1;
      }
    }

    const total = problems.length;
    const ratio = total > 0 ? totalSolved / total : 0;

    return { counts, totalSolved, total, ratio };
  }, [problems, solvedIdSet, platformStats]);

  return (
    <div className="lp-card relative w-full overflow-hidden rounded-[12px] p-4 sm:w-[344px] sm:p-5">
      {/* Subtle clipped top-right corner sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background:
            'radial-gradient(220px circle at 92% 6%, var(--lp-progress-sheen), transparent 70%)',
        }}
      />
      <div className="relative z-10 flex items-center gap-4 sm:gap-5">
        {/* Matte Circular Progress Ring (Warm Sand/Charcoal to Sage) */}
        <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 80 80"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`${stats.totalSolved} of ${stats.total} problems solved`}
          >
            <defs>
              <linearGradient
                id={ringGradId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="var(--lp-accent)" />
                <stop offset="100%" stopColor="var(--lp-success)" />
              </linearGradient>
            </defs>
            <circle
              cx="40"
              cy="40"
              r="32"
              fill="none"
              stroke="var(--lp-surface-elevated)"
              strokeWidth="5.5"
            />
            <motion.circle
              cx="40"
              cy="40"
              r="32"
              fill="none"
              stroke={`url(#${ringGradId})`}
              strokeWidth="5.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: stats.ratio }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--lp-text)]">
              {stats.totalSolved}
              <span className="text-[11px] font-normal text-[var(--lp-text-muted)]">
                /{stats.total}
              </span>
            </span>
            <span className="font-sans text-[10px] font-medium text-[var(--lp-text-muted)]">
              Solved
            </span>
          </div>
        </div>

        {/* Difficulty Breakdown Rows */}
        <div className="min-w-0 flex-1 space-y-2.5">
          {DIFFICULTY_META.map((item) => {
            const bucket = stats.counts[item.key];
            const pct =
              bucket.total > 0
                ? Math.round((bucket.solved / bucket.total) * 100)
                : 0;

            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className="font-sans font-medium"
                    style={{ color: item.color }}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono text-[11.5px] tabular-nums text-[var(--lp-text-secondary)]">
                    {bucket.solved}
                    <span className="text-[var(--lp-text-muted)]">
                      /{bucket.total}
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
