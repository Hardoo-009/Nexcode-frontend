import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Code2,
  Filter,
  Sparkles,
  Terminal,
} from 'lucide-react';
import Badge from './Badge';
import Section from './Section';

const PHASES = [
  {
    id: 'step-1',
    num: '01',
    icon: Filter,
    title: 'Filter by pattern and difficulty',
    summary:
      'Narrow the problem bank by topic tag, difficulty level, or solved status so every session targets a concrete weak spot.',
    previewType: 'filter',
  },
  {
    id: 'step-2',
    num: '02',
    icon: Code2,
    title: 'Write and execute in Judge0 CE',
    summary:
      'Code in the Monaco editor using C++17, Java, or JavaScript. Run sample cases locally, then submit against hidden test suites.',
    previewType: 'execute',
  },
  {
    id: 'step-3',
    num: '03',
    icon: Sparkles,
    title: 'Debug with AI and review history',
    summary:
      'Ask the Groq AI Tutor for a Socratic nudge on your exact code, watch chaptered video editorials, and compare past submissions.',
    previewType: 'debug',
  },
];

const NEXCODE_PROBLEMS = [
  {
    title: 'Two Sum',
    difficulty: 'easy',
    variant: 'success',
    tags: ['array'],
    solved: true,
  },
  {
    title: 'House Robber',
    difficulty: 'medium',
    variant: 'warning',
    tags: ['dp', 'array'],
    solved: true,
  },
  {
    title: 'Coin Change',
    difficulty: 'medium',
    variant: 'warning',
    tags: ['dp', 'array'],
    solved: false,
  },
  {
    title: 'Reverse Nodes in k-Group',
    difficulty: 'hard',
    variant: 'danger',
    tags: ['linkedlist'],
    solved: false,
  },
  {
    title: 'Number of Connected Components',
    difficulty: 'medium',
    variant: 'warning',
    tags: ['graph'],
    solved: false,
  },
  {
    title: 'Longest Increasing Path in a Matrix',
    difficulty: 'hard',
    variant: 'danger',
    tags: ['graph', 'dp'],
    solved: false,
  },
];

const FILTER_PILLS = ['All', 'Medium', 'DP', 'Graph'];

function FilterPreview() {
  const [activeFilter, setActiveFilter] = useState('All');

  const visibleProblems = NEXCODE_PROBLEMS.filter((problem) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Medium') {
      return problem.difficulty.toLowerCase() === 'medium';
    }
    return problem.tags.includes(activeFilter.toLowerCase());
  });

  const solvedCount = NEXCODE_PROBLEMS.filter((p) => p.solved).length;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_PILLS.map((pill) => {
              const active = pill === activeFilter;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setActiveFilter(pill)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                      : 'border-[var(--lp-border)] bg-[var(--lp-bg)] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
            {visibleProblems.length} matching
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleProblems.map((prob) => (
              <motion.div
                key={prob.title}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      prob.solved
                        ? 'text-[var(--lp-success)]'
                        : 'text-[var(--lp-text-muted)] opacity-35'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-[13.5px] font-semibold text-[var(--lp-text)]">
                      {prob.title}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--lp-text-muted)]">
                      {prob.tags.join(' · ')}
                    </div>
                  </div>
                </div>
                <Badge variant={prob.variant}>{prob.difficulty}</Badge>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Solved Progress Bar */}
      <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-3">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="text-[var(--lp-text-muted)]">Practice progress</span>
          <span className="font-semibold tabular-nums text-[var(--lp-text)]">
            {solvedCount} / {NEXCODE_PROBLEMS.length} solved
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
          <div
            className="h-full rounded-full bg-[var(--lp-success)]"
            style={{
              width: `${Math.round((solvedCount / NEXCODE_PROBLEMS.length) * 100)}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function ExecutePreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[var(--lp-accent)]" aria-hidden="true" />
            <span className="font-mono text-xs font-medium text-[var(--lp-text)]">
              C++17 · Judge0 CE
            </span>
          </div>
          <Badge variant="success">8/8 Accepted</Badge>
        </div>

        <div className="mt-4 space-y-2">
          {[
            { name: 'Visible Case 1', detail: '[2,7,11,15], 9 → [0,1]', ms: '1 ms' },
            { name: 'Visible Case 2', detail: '[3,2,4], 6 → [1,2]', ms: '2 ms' },
            { name: 'Hidden Case #3', detail: '[3,3], 6 → [0,1]', ms: '3 ms' },
            { name: 'Hidden Stress #8', detail: 'n = 10⁴ elements', ms: '4 ms' },
          ].map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--lp-success)]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-[var(--lp-text)]">
                    {row.name}
                  </div>
                  <div className="truncate font-mono text-[11px] text-[var(--lp-text-muted)]">
                    {row.detail}
                  </div>
                </div>
              </div>
              <span className="font-mono text-xs font-medium tabular-nums text-[var(--lp-success)]">
                {row.ms}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5 font-mono">
          <div className="text-[10px] uppercase tracking-[0.05em] text-[var(--lp-text-muted)]">
            Runtime
          </div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--lp-text)]">
            4 ms
          </div>
        </div>
        <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5 font-mono">
          <div className="text-[10px] uppercase tracking-[0.05em] text-[var(--lp-text-muted)]">
            Memory
          </div>
          <div className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--lp-text)]">
            13.4 MB
          </div>
        </div>
      </div>
    </div>
  );
}

function DebugPreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--lp-text)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--lp-warning)]" aria-hidden="true" />
            <span>Groq AI Tutor + History</span>
          </span>
          <Badge variant="warning">Socratic Hint</Badge>
        </div>

        <div
          className="rounded-[10px] border p-3.5"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--lp-warning) 9%, var(--lp-bg))',
            borderColor:
              'color-mix(in srgb, var(--lp-warning) 30%, transparent)',
          }}
        >
          <div className="font-mono text-[11px] font-semibold text-[var(--lp-warning)]">
            Line 5 · Duplicate index check
          </div>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--lp-text-secondary)]">
            Checking <code className="font-mono text-[var(--lp-text)]">seen.count(need)</code> before
            inserting ensures <code className="font-mono text-[var(--lp-text)]">nums = [3, 3]</code> pairs
            index 0 and 1 instead of [0, 0].
          </p>
        </div>

        <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-3">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[var(--lp-text-muted)]">Submission delta</span>
            <span className="font-semibold text-[var(--lp-success)]">
              Wrong Answer → Accepted
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-xs text-[var(--lp-text-secondary)]">
            <span>C++17 · twoSum.cpp</span>
            <span className="tabular-nums text-[var(--lp-text)]">4 ms · 13.4 MB</span>
          </div>
        </div>
      </div>

      <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5 font-mono text-[11px] text-[var(--lp-text-muted)]">
        Every code snapshot is preserved for side-by-side review
      </div>
    </div>
  );
}

export default function HowItWorksSection() {
  const [activeId, setActiveId] = useState(PHASES[0].id);
  const activePhase = PHASES.find((p) => p.id === activeId) || PHASES[0];

  return (
    <Section
      id="how-it-works"
      className="lp-dot-band"
      title="Three steps from blank editor to verified solution."
      subtitle="Select a phase to inspect how Nexcode connects filtering, isolated execution, and Socratic debugging."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[46fr_54fr] lg:items-stretch">
        {/* Vertical Rail Timeline */}
        <div className="relative pl-6">
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-[2px] rounded-full bg-[var(--lp-border)]"
          />

          <div className="flex h-full flex-col justify-between gap-3">
            {PHASES.map((phase) => {
              const Icon = phase.icon;
              const isActive = phase.id === activeId;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setActiveId(phase.id)}
                  className={`relative flex w-full cursor-pointer items-start gap-4 rounded-[14px] border p-5 text-left transition-colors duration-150 ${
                    isActive
                      ? 'border-[var(--lp-border-hover)] bg-[var(--lp-surface)] shadow-[var(--lp-card-shadow)]'
                      : 'border-transparent bg-transparent hover:border-[var(--lp-border)] hover:bg-[var(--lp-surface)]/70'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="how-rail-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute top-3 bottom-3 -left-[25px] w-[2px] rounded-full bg-[var(--lp-accent)]"
                    />
                  )}

                  <span
                    className={`mt-0.5 font-mono text-xs font-semibold tabular-nums transition-colors duration-150 ${
                      isActive
                        ? 'text-[var(--lp-accent)]'
                        : 'text-[var(--lp-text-muted)]'
                    }`}
                  >
                    {phase.num}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-[var(--lp-accent)]'
                            : 'text-[var(--lp-text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]">
                        {phase.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--lp-text-muted)]">
                      {phase.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filled Preview Panel */}
        <div className="lp-card rounded-[14px] p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePhase.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              {activePhase.previewType === 'filter' && <FilterPreview />}
              {activePhase.previewType === 'execute' && <ExecutePreview />}
              {activePhase.previewType === 'debug' && <DebugPreview />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
