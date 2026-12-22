import { useMemo } from 'react';
import { motion } from 'motion/react';
import { normalizeTags } from '../../utils/problemFilters';

const MASTERY_TOPICS = [
  { id: 'array', label: 'Array' },
  { id: 'linkedlist', label: 'Linked List' },
  { id: 'graph', label: 'Graph' },
  { id: 'dp', label: 'DP' },
];

export default function TopicMasteryStrip({
  problems = [],
  solvedIdSet,
  activeTag = 'all',
  onTagSelect,
}) {
  const topicStats = useMemo(() => {
    const map = {
      array: { solved: 0, total: 0 },
      linkedlist: { solved: 0, total: 0 },
      graph: { solved: 0, total: 0 },
      dp: { solved: 0, total: 0 },
    };

    for (const p of problems) {
      if (!p || typeof p !== 'object') continue;
      const tags = normalizeTags(p.tags);
      const isSolved =
        p._id !== undefined && solvedIdSet?.has(String(p._id));

      for (const topic of MASTERY_TOPICS) {
        if (tags.includes(topic.id)) {
          map[topic.id].total += 1;
          if (isSolved) map[topic.id].solved += 1;
        }
      }
    }

    return map;
  }, [problems, solvedIdSet]);

  return (
    <div
      role="group"
      aria-label="Topic mastery breakdown"
      className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {MASTERY_TOPICS.map((topic) => {
        const bucket = topicStats[topic.id];
        const isActive = activeTag === topic.id;
        const pct =
          bucket.total > 0
            ? Math.round((bucket.solved / bucket.total) * 100)
            : 0;

        return (
          <button
            key={topic.id}
            type="button"
            onClick={() => onTagSelect?.(isActive ? 'all' : topic.id)}
            aria-pressed={isActive}
            className={`cursor-pointer rounded-[10px] border px-3 py-2 text-left transition-colors duration-150 ${
              isActive
                ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)]'
                : 'border-[var(--lp-border)] bg-[var(--lp-surface)] hover:border-[var(--lp-border-hover)] hover:bg-[var(--lp-surface-elevated)]/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-xs font-medium text-[var(--lp-text)]">
                {topic.label}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
                {bucket.solved}/{bucket.total}
              </span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--lp-surface-input)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[var(--lp-accent)]"
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
