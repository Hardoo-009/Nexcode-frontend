import { motion } from 'motion/react';
import TopicIcon from '../../utils/topicIcons';

const TOPIC_LABELS = {
  array: 'Array',
  linkedlist: 'Linked List',
  graph: 'Graph',
  dp: 'DP',
};

function formatTopicName(key) {
  const normalized = String(key || '').trim().toLowerCase();
  return TOPIC_LABELS[normalized] || key || 'Topic';
}

const LANG_CONFIG = [
  { id: 'cpp', label: 'C++', colorVar: 'var(--lp-accent)' },
  { id: 'java', label: 'Java', colorVar: 'var(--lp-warning)' },
  { id: 'javascript', label: 'JavaScript', colorVar: 'var(--lp-success)' },
];

function normalizeLang(lang) {
  const s = String(lang || '').trim().toLowerCase();
  if (s === 'c++' || s === 'cpp') return 'cpp';
  if (s === 'java') return 'java';
  if (s === 'javascript' || s === 'js') return 'javascript';
  return s;
}

export default function ProfileMasteryRow({
  topicStats = [],
  languageStats = [],
}) {
  const topics = Array.isArray(topicStats) ? topicStats : [];
  const rawLangs = Array.isArray(languageStats) ? languageStats : [];

  const languages = LANG_CONFIG.map((cfg) => {
    const match = rawLangs.find((item) => normalizeLang(item.language) === cfg.id);
    const total = Number(match?.count ?? match?.total ?? match?.submissions ?? 0);
    const accepted = Number(match?.accepted ?? 0);
    const rate = total > 0 ? Math.round((accepted / total) * 100) : 0;

    return {
      ...cfg,
      total,
      accepted,
      rate,
    };
  });

  const totalLangRuns = languages.reduce((sum, l) => sum + l.total, 0);

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Topic Mastery */}
      <div className="profile-card rounded-[14px] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
            Topic Mastery
          </h2>
          <span className="font-sans text-xs text-[var(--lp-text-muted)]">
            By problem pattern
          </span>
        </div>

        {topics.length === 0 ? (
          <p className="py-6 text-center font-sans text-sm text-[var(--lp-text-muted)]">
            No topic data available yet.
          </p>
        ) : (
          <div className="space-y-3.5">
            {topics.map((item, idx) => {
              const solved = Number(item.solved) || 0;
              const total = Number(item.total) || 0;
              const pct = total > 0 ? Math.min(100, (solved / total) * 100) : 0;

              return (
                <div key={item.topic || item.tag || idx}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-sans font-medium text-[var(--lp-text)]">
                      <TopicIcon
                        tag={item.topic || item.tag}
                        size={14}
                        className="text-[var(--lp-accent)]"
                      />
                      <span>{formatTopicName(item.topic || item.tag)}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--lp-text-secondary)]">
                      {solved}
                      <span className="text-[var(--lp-text-muted)]">
                        /{total}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.04,
                        ease: 'easeOut',
                      }}
                      className="h-full rounded-full bg-[var(--lp-accent)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Languages Used */}
      <div className="profile-card rounded-[14px] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
            Languages Used
          </h2>
          <span className="font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
            {totalLangRuns} {totalLangRuns === 1 ? 'run' : 'runs'}
          </span>
        </div>

        {/* Segmented Proportion Bar */}
        <div className="mb-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
          {totalLangRuns > 0 &&
            languages.map((lang) => {
              if (lang.total === 0) return null;
              const widthPct = (lang.total / totalLangRuns) * 100;
              return (
                <div
                  key={lang.id}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: lang.colorVar,
                  }}
                  title={`${lang.label}: ${lang.total} runs`}
                  className="h-full transition-[width] duration-300"
                />
              );
            })}
        </div>

        <div className="space-y-3">
          {languages.map((lang) => (
            <div
              key={lang.id}
              className="flex items-center justify-between gap-3 rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: lang.colorVar }}
                />
                <span className="font-sans text-sm font-medium text-[var(--lp-text)]">
                  {lang.label}
                </span>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <span className="text-[var(--lp-text-secondary)]">
                  {lang.total}{' '}
                  <span className="font-sans text-[var(--lp-text-muted)]">
                    {lang.total === 1 ? 'sub' : 'subs'}
                  </span>
                </span>
                <span className="w-16 text-right font-medium text-[var(--lp-text)]">
                  {lang.total > 0 ? `${lang.rate}% acc` : '—'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
