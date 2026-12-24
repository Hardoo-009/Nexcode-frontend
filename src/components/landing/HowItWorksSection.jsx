import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import {
  CheckCircle,
  CircleNotch,
  Code,
  Funnel,
  Pause,
  Play,
  Sparkle,
  TerminalWindow,
  WarningCircle,
} from '@phosphor-icons/react';
import Badge from './Badge';
import Section from './Section';

const CYCLE_MS = 5500;

const PHASES = [
  {
    id: 'step-1',
    num: '01',
    icon: Funnel,
    title: 'Filter by pattern and difficulty',
    summary:
      'Narrow the problem bank by topic tag, difficulty level, or solved status so every session targets a concrete weak spot.',
    previewType: 'filter',
  },
  {
    id: 'step-2',
    num: '02',
    icon: Code,
    title: 'Write and execute in Judge0 CE',
    summary:
      'Code in the Monaco editor using C++17, Java, or JavaScript. Run sample cases locally, then submit against hidden test suites.',
    previewType: 'execute',
  },
  {
    id: 'step-3',
    num: '03',
    icon: Sparkle,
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

const EXEC_CASES = [
  { name: 'Sample 1', detail: '[2,7,11,15], 9 → [0,1]', ms: '1 ms' },
  { name: 'Sample 2', detail: '[3,2,4], 6 → [1,2]', ms: '2 ms' },
  { name: 'Hidden #3', detail: '[3,3], 6 → [0,1]', ms: '3 ms' },
  { name: 'Hidden #8', detail: 'n = 10⁴ · 13.4 MB', ms: '4 ms' },
];

function FilterPreview({ onFilterInteract, prefersReduced }) {
  const [activeFilter, setActiveFilter] = useState('All');

  const visibleProblems = NEXCODE_PROBLEMS.filter((problem) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Medium') {
      return problem.difficulty.toLowerCase() === 'medium';
    }
    return problem.tags.includes(activeFilter.toLowerCase());
  });

  const solvedCount = NEXCODE_PROBLEMS.filter((p) => p.solved).length;
  const solvedPct = Math.round((solvedCount / NEXCODE_PROBLEMS.length) * 100);

  return (
    <div className="flex h-full flex-col justify-between gap-3.5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_PILLS.map((pill) => {
              const active = pill === activeFilter;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => {
                    setActiveFilter(pill);
                    onFilterInteract?.();
                  }}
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

        <div className="mt-3 space-y-1.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleProblems.map((prob, idx) => (
              <motion.div
                key={prob.title}
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{
                  duration: 0.18,
                  delay: prefersReduced ? 0 : idx * 0.04,
                }}
                className="flex items-center justify-between gap-3 rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircle
                    size={15}
                    weight="duotone"
                    className={`shrink-0 ${
                      prob.solved
                        ? 'text-[var(--lp-success)]'
                        : 'text-[var(--lp-text-muted)] opacity-35'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-[13px] font-semibold text-[var(--lp-text)]">
                      {prob.title}
                    </div>
                    <div className="font-mono text-[10.5px] text-[var(--lp-text-muted)]">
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

      {/* Animated Solved Progress Bar */}
      <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="text-[var(--lp-text-muted)]">Practice progress</span>
          <span className="font-semibold tabular-nums text-[var(--lp-text)]">
            {solvedCount} / {NEXCODE_PROBLEMS.length} solved
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
          <motion.div
            initial={prefersReduced ? { width: `${solvedPct}%` } : { width: 0 }}
            animate={{ width: `${solvedPct}%` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-[var(--lp-success)]"
          />
        </div>
      </div>
    </div>
  );
}

function ExecutePreview({ prefersReduced }) {
  const [tickedCount, setTickedCount] = useState(
    prefersReduced ? EXEC_CASES.length : 0,
  );

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timers = EXEC_CASES.map((_, idx) =>
      setTimeout(() => {
        setTickedCount(idx + 1);
      }, (idx + 1) * 350),
    );
    return () => timers.forEach(clearTimeout);
  }, [prefersReduced]);

  const isComplete = tickedCount >= EXEC_CASES.length;

  return (
    <div className="flex h-full flex-col justify-between gap-3.5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3">
          <div className="flex items-center gap-2">
            <TerminalWindow
              size={16}
              weight="duotone"
              className="text-[var(--lp-accent)]"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-medium text-[var(--lp-text)]">
              twoSum.cpp
            </span>
            <span className="rounded-[5px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--lp-text-muted)]">
              C++17
            </span>
          </div>
          {isComplete ? (
            <Badge variant="success">Accepted</Badge>
          ) : (
            <Badge variant="neutral">
              <CircleNotch size={12} weight="bold" className="animate-spin" aria-hidden="true" />
              <span>Running in Judge0 CE...</span>
            </Badge>
          )}
        </div>

        {/* Tight 4-line Syntax Snippet */}
        <div className="mt-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-code)] px-3.5 py-2.5">
          <pre className="lp-code-block m-0 overflow-x-auto font-mono text-[11.5px] leading-[1.6]">
            <code>
              <div>
                <span className="text-[var(--lp-text-muted)]">04 </span>
                <span className="text-[var(--lp-accent)]">int </span>
                <span className="text-[var(--lp-text)]">
                  need = target - nums[i];
                </span>
              </div>
              <div>
                <span className="text-[var(--lp-text-muted)]">05 </span>
                <span className="text-[var(--lp-accent)]">if </span>
                <span className="text-[var(--lp-text)]">
                  (seen.count(need)){' '}
                </span>
                <span className="text-[var(--lp-accent)]">return </span>
                <span className="text-[var(--lp-text)]">
                  {'{seen[need], i};'}
                </span>
              </div>
              <div>
                <span className="text-[var(--lp-text-muted)]">06 </span>
                <span className="text-[var(--lp-text)]">
                  seen[nums[i]] = i;
                </span>
              </div>
              <div>
                <span className="text-[var(--lp-text-muted)]">07 </span>
                <span className="text-[var(--lp-text-muted)]">{'}'}</span>
              </div>
            </code>
          </pre>
        </div>

        {/* Sequential Test Case Rows */}
        <div className="mt-3 space-y-1.5">
          {EXEC_CASES.map((row, idx) => {
            const passed = idx < tickedCount;
            const running = !passed && idx === tickedCount;
            return (
              <div
                key={row.name}
                className="flex items-center justify-between gap-3 rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3 py-2 transition-colors duration-200"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {passed ? (
                    <CheckCircle
                      size={15}
                      weight="duotone"
                      className="shrink-0 text-[var(--lp-success)]"
                      aria-hidden="true"
                    />
                  ) : running ? (
                    <CircleNotch
                      size={15}
                      weight="bold"
                      className="shrink-0 animate-spin text-[var(--lp-accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[var(--lp-text-muted)] opacity-45"
                    />
                  )}
                  <span className="font-mono text-xs font-semibold text-[var(--lp-text)]">
                    {row.name}
                  </span>
                  <span className="truncate font-mono text-[11px] text-[var(--lp-text-muted)]">
                    {row.detail}
                  </span>
                </div>
                <span
                  className={`font-mono text-xs font-medium tabular-nums ${
                    passed
                      ? 'text-[var(--lp-success)]'
                      : 'text-[var(--lp-text-muted)]'
                  }`}
                >
                  {passed ? row.ms : 'queued'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5 font-mono text-[11px]">
        <span className="font-medium tabular-nums text-[var(--lp-text)]">
          {isComplete ? '8/8 passed' : `${tickedCount * 2}/8 running`}
        </span>
        <span className="text-[var(--lp-text-muted)]">Isolated container</span>
      </div>
    </div>
  );
}

function DebugPreview({ prefersReduced }) {
  return (
    <div className="flex h-full flex-col justify-between gap-3.5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] pb-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--lp-text)]">
            <Sparkle
              size={15}
              weight="duotone"
              className="text-[var(--lp-warning)]"
              aria-hidden="true"
            />
            <span>Groq AI Tutor + History</span>
          </span>
          <Badge variant="warning">Socratic Hint</Badge>
        </div>

        {/* Recessed Code Strip with Coral Highlight Pulse */}
        <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-code)] p-2.5 font-mono text-[11.5px] leading-[1.6]">
          <div className="flex items-center gap-3 px-2 py-0.5 text-[var(--lp-text-muted)]">
            <span className="w-4 text-right tabular-nums opacity-60">04</span>
            <span>int need = target - nums[i];</span>
          </div>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0.65 }}
            animate={
              prefersReduced
                ? undefined
                : { opacity: [0.75, 1, 0.88, 1] }
            }
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="flex items-center justify-between gap-2 rounded-[6px] px-2 py-1"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-danger) 14%, transparent)',
              color: 'var(--lp-danger)',
            }}
          >
            <div className="flex items-center gap-3">
              <span className="w-4 text-right font-semibold tabular-nums">
                05
              </span>
              <span className="font-medium">seen[nums[i]] = i;</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.04em]">
              Bug line
            </span>
          </motion.div>
        </div>

        {/* Groq AI Tutor Socratic Nudge Card */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.28,
            delay: prefersReduced ? 0 : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-[10px] border p-3.5"
          style={{
            backgroundColor:
              'color-mix(in srgb, var(--lp-warning) 9%, var(--lp-bg))',
            borderColor:
              'color-mix(in srgb, var(--lp-warning) 30%, transparent)',
          }}
        >
          <div className="font-mono text-[11px] font-semibold text-[var(--lp-warning)]">
            Groq AI Tutor · Duplicate edge case
          </div>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--lp-text-secondary)]">
            What happens on{' '}
            <code className="font-mono text-[var(--lp-text)]">[3, 3]</code> if
            you insert <code className="font-mono text-[var(--lp-text)]">nums[0]</code>{' '}
            before checking{' '}
            <code className="font-mono text-[var(--lp-text)]">seen.count(need)</code>?
          </p>
        </motion.div>
      </div>

      {/* Recent Submissions Delta Strip */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.28,
          delay: prefersReduced ? 0 : 0.85,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-3.5 py-2.5"
      >
        <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.05em] text-[var(--lp-text-muted)]">
          Recent submissions
        </div>
        <div className="space-y-1.5 font-mono text-xs">
          <div className="flex items-center justify-between gap-2 text-[var(--lp-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <WarningCircle
                size={15}
                weight="duotone"
                className="text-[var(--lp-danger)]"
                aria-hidden="true"
              />
              <span>Attempt #1</span>
            </span>
            <span className="text-[var(--lp-danger)]">Wrong Answer</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[var(--lp-text)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle
                size={15}
                weight="duotone"
                className="text-[var(--lp-success)]"
                aria-hidden="true"
              />
              <span>Attempt #2</span>
            </span>
            <span className="tabular-nums text-[var(--lp-success)]">
              Accepted · 4 ms
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function HowItWorksSection() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { amount: 0.25 });

  const [activeId, setActiveId] = useState(PHASES[0].id);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [userLockedPause, setUserLockedPause] = useState(false);

  const isAutoPlaying =
    !prefersReduced &&
    isInView &&
    !isHovered &&
    !hasFocusWithin &&
    !userLockedPause;

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = setTimeout(() => {
      setActiveId((prev) => {
        const idx = PHASES.findIndex((p) => p.id === prev);
        return PHASES[(idx + 1) % PHASES.length].id;
      });
    }, CYCLE_MS);
    return () => clearTimeout(timer);
  }, [activeId, isAutoPlaying]);

  const activePhase = PHASES.find((p) => p.id === activeId) || PHASES[0];

  const handleManualStepClick = (phaseId) => {
    setActiveId(phaseId);
    setUserLockedPause(true);
  };

  const handleFilterInteract = () => {
    setUserLockedPause(true);
  };

  const handleTogglePlay = () => {
    if (userLockedPause) {
      setUserLockedPause(false);
    } else {
      setUserLockedPause(true);
    }
  };

  return (
    <Section
      id="how-it-works"
      className="lp-dot-band"
      title="Three steps from blank editor to verified solution."
      subtitle="Select a phase to inspect how Nexcode connects filtering, isolated execution, and Socratic debugging."
    >
      <div
        ref={sectionRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setHasFocusWithin(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setHasFocusWithin(false);
          }
        }}
        className="grid grid-cols-1 gap-8 lg:grid-cols-[46fr_54fr] lg:items-stretch"
      >
        {/* Vertical Rail Timeline + Status Chip */}
        <div className="flex flex-col">
          {!prefersReduced && (
            <div className="mb-3 flex items-center justify-end">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--lp-text-secondary)] transition-colors duration-150 hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
              >
                {userLockedPause ? (
                  <>
                    <Play size={12} weight="duotone" aria-hidden="true" />
                    <span>Paused · Resume</span>
                  </>
                ) : isHovered || hasFocusWithin ? (
                  <>
                    <Pause size={12} weight="duotone" aria-hidden="true" />
                    <span>Paused</span>
                  </>
                ) : (
                  <>
                    <Pause size={12} weight="duotone" aria-hidden="true" />
                    <span>Auto-playing</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="relative flex-1 pl-6">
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
                    onClick={() => handleManualStepClick(phase.id)}
                    className={`relative flex w-full cursor-pointer items-start gap-4 rounded-[14px] border p-5 text-left transition-colors duration-150 ${
                      isActive
                        ? 'border-[var(--lp-border-hover)] bg-[var(--lp-surface)] shadow-[var(--lp-card-shadow)]'
                        : 'border-transparent bg-transparent hover:border-[var(--lp-border)] hover:bg-[var(--lp-surface)]/70'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-3 bottom-3 -left-[25px] w-[2px] overflow-hidden rounded-full bg-[var(--lp-border)]"
                      >
                        {isAutoPlaying ? (
                          <motion.span
                            key={`rail-${phase.id}`}
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{
                              duration: CYCLE_MS / 1000,
                              ease: 'linear',
                            }}
                            style={{ transformOrigin: 'top' }}
                            className="block h-full w-full rounded-full bg-[var(--lp-accent)]"
                          />
                        ) : (
                          <span className="block h-full w-full rounded-full bg-[var(--lp-accent)]" />
                        )}
                      </span>
                    )}

                    <span
                      className={`mt-1 font-mono text-xs font-semibold tabular-nums transition-colors duration-150 ${
                        isActive
                          ? 'text-[var(--lp-accent)]'
                          : 'text-[var(--lp-text-muted)]'
                      }`}
                    >
                      {phase.num}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <Icon
                          className={`mt-1 h-4 w-4 shrink-0 ${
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
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--lp-text-secondary)]">
                        {phase.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Locked-Height Preview Panel */}
        <div className="lp-card flex flex-col justify-between rounded-[14px] p-5 sm:p-6 lg:min-h-[470px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePhase.id}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-1 flex-col"
            >
              {activePhase.previewType === 'filter' && (
                <FilterPreview
                  onFilterInteract={handleFilterInteract}
                  prefersReduced={prefersReduced}
                />
              )}
              {activePhase.previewType === 'execute' && (
                <ExecutePreview prefersReduced={prefersReduced} />
              )}
              {activePhase.previewType === 'debug' && (
                <DebugPreview prefersReduced={prefersReduced} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
