import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowCounterClockwise,
  CheckCircle,
  CircleNotch,
  Pause,
  Play,
  Sparkle,
} from '@phosphor-icons/react';
import Badge from './Badge';
import Section from './Section';
import SpotlightCard from './SpotlightCard';

const SANDBOX_CASES = [
  {
    id: 'c1',
    name: 'Sample 1',
    detail: 'nums = [2,7,11,15], target = 9',
    expected: '[0, 1]',
    stdout: '[0, 1]',
    ms: '1 ms',
    mem: '13.2 MB',
  },
  {
    id: 'c2',
    name: 'Sample 2',
    detail: 'nums = [3,2,4], target = 6',
    expected: '[1, 2]',
    stdout: '[1, 2]',
    ms: '2 ms',
    mem: '13.3 MB',
  },
  {
    id: 'c3',
    name: 'Hidden #3',
    detail: 'nums = [3,3], target = 6',
    expected: '[0, 1]',
    stdout: '[0, 1]',
    ms: '3 ms',
    mem: '13.4 MB',
  },
  {
    id: 'c4',
    name: 'Hidden #8',
    detail: 'n = 10⁴ stress input',
    expected: '[4812, 9914]',
    stdout: '[4812, 9914]',
    ms: '4 ms',
    mem: '13.4 MB',
  },
];

const HINT_STEPS = [
  {
    id: 'nudge',
    label: 'Nudge',
    line: 4,
    text: 'Before returning indices, verify that the complement is not using the current element twice.',
  },
  {
    id: 'edge',
    label: 'Edge Case',
    line: 5,
    text: 'What happens on nums = [3, 3] if you insert nums[0] = 3 into seen before checking seen.count(need)?',
  },
  {
    id: 'fix',
    label: 'Logic Fix',
    line: 6,
    text: 'Check seen.count(need) first, then insert seen[nums[i]] = i on the next line so pairs stay distinct.',
  },
];

const WALKTHROUGH_FRAMES = [
  {
    chapterId: 'brute',
    time: '00:42',
    progress: 18,
    nums: [2, 7, 11, 15],
    pointerIdx: 0,
    seenText: '{ }',
    note: 'Brute force checks every pair O(n²)',
  },
  {
    chapterId: 'hash',
    time: '02:14',
    progress: 45,
    nums: [2, 7, 11, 15],
    pointerIdx: 0,
    seenText: '{ 2: 0 }',
    note: 'i = 0: store 2 → 0 after lookup miss',
  },
  {
    chapterId: 'hash',
    time: '03:50',
    progress: 68,
    nums: [2, 7, 11, 15],
    pointerIdx: 1,
    seenText: '{ 2: 0 } → match [0, 1]',
    note: 'i = 1: need = 9 - 7 = 2 found in seen!',
  },
  {
    chapterId: 'edge',
    time: '05:40',
    progress: 90,
    nums: [3, 3, 6, 1],
    pointerIdx: 1,
    seenText: '{ 3: 0 } → match [0, 1]',
    note: 'Lookup before insert protects [3, 3]',
  },
];

const EDITORIAL_CHAPTERS = [
  { id: 'brute', label: 'Brute Force', time: '00:00', frameIndex: 0 },
  { id: 'hash', label: 'Hash Map', time: '02:14', frameIndex: 1 },
  { id: 'edge', label: 'Edge Cases', time: '05:40', frameIndex: 3 },
];

const SUBMISSION_ROWS = [
  {
    lang: 'C++',
    file: 'twoSum.cpp',
    verdict: 'Accepted',
    runtimeMs: 4,
    barPct: 34,
    memory: '13.4 MB',
    ago: 'Just now',
    recentOrder: 0,
  },
  {
    lang: 'Java',
    file: 'TwoSum.java',
    verdict: 'Accepted',
    runtimeMs: 2,
    barPct: 18,
    memory: '44.1 MB',
    ago: '4m ago',
    recentOrder: 1,
  },
  {
    lang: 'JavaScript',
    file: 'twoSum.js',
    verdict: 'Accepted',
    runtimeMs: 12,
    barPct: 86,
    memory: '41.8 MB',
    ago: '11m ago',
    recentOrder: 2,
  },
];

function SandboxTile() {
  const [passedCount, setPassedCount] = useState(SANDBOX_CASES.length);
  const [isRunning, setIsRunning] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const replaySuite = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPassedCount(0);
    setIsRunning(true);
    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      setPassedCount(step);
      if (step >= SANDBOX_CASES.length) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setIsRunning(false);
      }
    }, 240);
  };

  const progressPct = Math.round((passedCount / SANDBOX_CASES.length) * 100);

  return (
    <SpotlightCard cornerGlow="sand" className="p-6 sm:p-7 lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            01 · Execution
          </p>
          <h3 className="mt-1.5 font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]">
            Judge0 CE Sandbox
          </h3>
          <p className="mt-1 text-[13.5px] text-[var(--lp-text-secondary)]">
            Click any case to inspect I/O or re-run the isolated suite
          </p>
        </div>

        <button
          type="button"
          onClick={replaySuite}
          disabled={isRunning}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-bg)] px-2.5 font-mono text-[11px] font-medium text-[var(--lp-text-secondary)] transition-colors duration-150 hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:opacity-60"
        >
          {isRunning ? (
            <CircleNotch size={13} weight="bold" className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowCounterClockwise size={13} weight="duotone" aria-hidden="true" />
          )}
          <span>{isRunning ? 'Running…' : 'Re-run suite'}</span>
        </button>
      </div>

      {/* Thin live progress fill */}
      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-[var(--lp-accent)]"
        />
      </div>

      {/* Interactive Test Case List */}
      <div className="mt-3.5 space-y-2">
        {SANDBOX_CASES.map((tc, index) => {
          const passed = index < passedCount;
          const activeRunning = isRunning && index === passedCount;
          const expanded = expandedId === tc.id;

          return (
            <div
              key={tc.id}
              className="overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-bg)] transition-colors duration-150 hover:border-[var(--lp-border-hover)]"
            >
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : tc.id)}
                aria-expanded={expanded}
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {activeRunning ? (
                    <CircleNotch
                      size={16}
                      weight="bold"
                      className="shrink-0 animate-spin text-[var(--lp-accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle
                      size={16}
                      weight="duotone"
                      className={`shrink-0 transition-colors duration-200 ${
                        passed
                          ? 'text-[var(--lp-success)]'
                          : 'text-[var(--lp-text-muted)] opacity-45'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-mono text-xs font-medium text-[var(--lp-text)]">
                    {tc.name}
                  </span>
                  <span className="truncate font-mono text-xs text-[var(--lp-text-muted)]">
                    {tc.detail}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                  <span className="text-[var(--lp-text-muted)]">{tc.ms}</span>
                  <span className="hidden text-[var(--lp-text-muted)] sm:inline">
                    {tc.mem}
                  </span>
                  <Badge
                    variant={
                      passed ? 'success' : activeRunning ? 'accent' : 'neutral'
                    }
                  >
                    {passed
                      ? 'Accepted'
                      : activeRunning
                        ? 'Running'
                        : 'Queued'}
                  </Badge>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="overflow-hidden border-t border-[var(--lp-border)] bg-[var(--lp-surface)] px-3.5 py-2 font-mono text-[11px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--lp-text-muted)]">
                      <span>
                        Expected:{' '}
                        <span className="text-[var(--lp-text)]">
                          {tc.expected}
                        </span>
                      </span>
                      <span>
                        Stdout:{' '}
                        <span className="text-[var(--lp-success)]">
                          {tc.stdout}
                        </span>
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}

function AiTutorTile() {
  const [stepId, setStepId] = useState('edge');
  const activeStep =
    HINT_STEPS.find((s) => s.id === stepId) || HINT_STEPS[1];

  const codeRows = [
    { num: 4, text: 'int need = target - nums[i];' },
    { num: 5, text: 'seen[nums[i]] = i;' },
    { num: 6, text: 'if (seen.count(need)) return ...' },
  ];

  return (
    <SpotlightCard cornerGlow="amber" className="p-6 sm:p-7 lg:col-span-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-warning)]">
            02 · AI Tutor
          </p>
          <h3 className="mt-1.5 font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]">
            Context-Aware Socratic Hints
          </h3>
          <p className="mt-1 text-[13.5px] text-[var(--lp-text-secondary)]">
            Step through progressive hints without spoilers
          </p>
        </div>
      </div>

      {/* 3-Step Segmented Switcher */}
      <div
        role="group"
        aria-label="Hint progression"
        className="mt-4 inline-flex w-fit items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-bg)] p-0.5 font-mono text-[11px]"
      >
        {HINT_STEPS.map((step) => {
          const active = step.id === stepId;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setStepId(step.id)}
              className={`relative cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors duration-150 ${
                active
                  ? 'text-[var(--lp-text)]'
                  : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="bento-hint-step"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)]"
                />
              )}
              <span className="relative z-10">{step.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mini IDE Bug Line + Progressive Hint */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3 rounded-[11px] border border-[var(--lp-border)] bg-[var(--lp-bg)] p-3.5">
        <div className="lp-code-block space-y-1 font-mono text-[11.5px] leading-[1.6]">
          {codeRows.map((row) => {
            const highlighted = row.num === activeStep.line;
            return (
              <div
                key={row.num}
                className="flex items-center justify-between gap-2 rounded-[6px] px-2.5 py-1 transition-colors duration-150"
                style={
                  highlighted
                    ? {
                        backgroundColor:
                          row.num === 5
                            ? 'color-mix(in srgb, var(--lp-danger) 13%, transparent)'
                            : 'color-mix(in srgb, var(--lp-warning) 13%, transparent)',
                        color:
                          row.num === 5
                            ? 'var(--lp-danger)'
                            : 'var(--lp-warning)',
                      }
                    : { color: 'var(--lp-text-muted)' }
                }
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 text-right font-semibold tabular-nums opacity-75">
                    0{row.num}
                  </span>
                  <span className={highlighted ? 'font-medium' : ''}>
                    {row.text}
                  </span>
                </div>
                {highlighted && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.04em]">
                    Focus
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="rounded-[9px] border p-3"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-warning) 9%, var(--lp-surface))',
              borderColor:
                'color-mix(in srgb, var(--lp-warning) 28%, transparent)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--lp-warning)]">
                <Sparkle size={13} weight="duotone" aria-hidden="true" />
                <span>Groq AI Tutor · {activeStep.label}</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--lp-text-muted)]">
                Line {activeStep.line}
              </span>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[var(--lp-text-secondary)]">
              {activeStep.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </SpotlightCard>
  );
}

function VideoEditorialsTile() {
  const prefersReduced = useReducedMotion();
  const [frameIdx, setFrameIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying || prefersReduced) return undefined;
    const id = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % WALKTHROUGH_FRAMES.length);
    }, 2400);
    return () => clearInterval(id);
  }, [isPlaying, prefersReduced]);

  const frame = WALKTHROUGH_FRAMES[frameIdx] || WALKTHROUGH_FRAMES[0];
  const nums = frame.nums;

  return (
    <SpotlightCard cornerGlow="sage" className="p-6 sm:p-7 lg:col-span-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            03 · Video Editorials
          </p>
          <h3 className="mt-1.5 font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]">
            Cloudinary Video Walkthroughs
          </h3>
          <p className="mt-1 text-[13.5px] text-[var(--lp-text-secondary)]">
            Chaptered HD explanations right inside the workspace
          </p>
        </div>
        <Badge variant="success">Live in workspace</Badge>
      </div>

      {/* 16:9 Live Animated Walkthrough Frame */}
      <div className="mt-5 overflow-hidden rounded-[11px] border border-[var(--lp-border)] bg-[var(--lp-bg)]">
        <div className="flex aspect-video flex-col justify-between bg-[var(--lp-surface-code)] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium text-[var(--lp-text)]">
              Two Sum · Visual Trace
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[var(--lp-accent)]">
              {frame.time} / 07:25
            </span>
          </div>

          <div className="my-auto flex flex-col items-center gap-2.5 py-2">
            <div className="flex items-center gap-2">
              {nums.map((val, idx) => {
                const isPointer = idx === frame.pointerIdx;
                return (
                  <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-[7px] border font-mono text-xs font-semibold tabular-nums transition-colors duration-200 ${
                        isPointer
                          ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-accent)]'
                          : 'border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)]'
                      }`}
                    >
                      {val}
                    </div>
                    <span className="font-mono text-[10px] tabular-nums text-[var(--lp-text-muted)]">
                      {isPointer ? `i=${idx}` : idx}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1.5 font-mono text-[11px]">
              <span className="text-[var(--lp-text-muted)]">seen:</span>
              <span className="font-medium text-[var(--lp-success)]">
                {frame.seenText}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={
                  isPlaying ? 'Pause walkthrough' : 'Play walkthrough'
                }
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--lp-border-hover)] bg-[var(--lp-surface)] text-[var(--lp-text)] transition-colors duration-150 hover:border-[var(--lp-accent)]"
              >
                {isPlaying ? (
                  <Pause size={13} weight="duotone" aria-hidden="true" />
                ) : (
                  <Play size={13} weight="duotone" className="ml-0.5" aria-hidden="true" />
                )}
              </button>

              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--lp-surface-elevated)]">
                <motion.div
                  animate={{ width: `${frame.progress}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[var(--lp-accent)]"
                />
              </div>
            </div>

            <p className="truncate font-mono text-[10.5px] text-[var(--lp-text-muted)]">
              {frame.note}
            </p>
          </div>
        </div>

        {/* Clean Non-Truncated Chapter Buttons */}
        <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--lp-border)] bg-[var(--lp-surface)] p-2">
          {EDITORIAL_CHAPTERS.map((chap) => {
            const active = chap.id === frame.chapterId;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => setFrameIdx(chap.frameIndex)}
                className={`cursor-pointer rounded-[7px] border px-2 py-1.5 text-left font-mono text-[10.5px] transition-colors duration-150 ${
                  active
                    ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                    : 'border-[var(--lp-border)] bg-[var(--lp-bg)] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                <div className="font-medium whitespace-nowrap">
                  {chap.label}
                </div>
                <div className="tabular-nums opacity-75">{chap.time}</div>
              </button>
            );
          })}
        </div>
      </div>
    </SpotlightCard>
  );
}

function SubmissionsTile() {
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'fastest'

  const sortedRows = [...SUBMISSION_ROWS].sort((a, b) =>
    sortBy === 'fastest'
      ? a.runtimeMs - b.runtimeMs
      : a.recentOrder - b.recentOrder
  );

  return (
    <SpotlightCard cornerGlow="emerald" className="p-6 sm:p-7 lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-success)]">
            04 · Telemetry
          </p>
          <h3 className="mt-1.5 font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--lp-text)]">
            Submission History &amp; Multi-Language Runs
          </h3>
          <p className="mt-1 text-[13.5px] text-[var(--lp-text-secondary)]">
            Every attempt saved with verdict, runtime bars, memory, and code snapshot
          </p>
        </div>

        <div
          role="group"
          aria-label="Sort submissions"
          className="inline-flex items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-bg)] p-0.5 font-mono text-[11px]"
        >
          {[
            { id: 'recent', label: 'Recent' },
            { id: 'fastest', label: 'Fastest' },
          ].map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`relative cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors duration-150 ${
                  active
                    ? 'text-[var(--lp-text)]'
                    : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bento-sub-sort"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)]"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mini Submission Table with Animated Proportional Runtime Bars */}
      <div className="mt-5 overflow-x-auto rounded-[11px] border border-[var(--lp-border)] bg-[var(--lp-bg)]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--lp-text-muted)]">
              <th scope="col" className="px-4 py-2.5 font-medium">
                Language
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Verdict
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Runtime
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Memory
              </th>
              <th
                scope="col"
                className="hidden px-4 py-2.5 text-right font-medium sm:table-cell"
              >
                Submitted
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--lp-border)] font-mono text-xs">
            {sortedRows.map((row) => (
              <motion.tr
                key={row.lang}
                layout
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                className="transition-colors duration-150 hover:bg-[var(--lp-surface)]"
              >
                <td className="px-4 py-3 font-medium text-[var(--lp-text)]">
                  <div>{row.lang}</div>
                  <div className="text-[11px] font-normal text-[var(--lp-text-muted)]">
                    {row.file}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="success">{row.verdict}</Badge>
                </td>
                <td className="px-4 py-3 tabular-nums text-[var(--lp-text-secondary)]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-11 shrink-0">{row.runtimeMs} ms</span>
                    <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[var(--lp-surface-elevated)] sm:block">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.barPct}%` }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-[var(--lp-accent)]"
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 tabular-nums text-[var(--lp-text-secondary)]">
                  {row.memory}
                </td>
                <td className="hidden px-4 py-3 text-right text-[var(--lp-text-muted)] sm:table-cell">
                  {row.ago}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </SpotlightCard>
  );
}

export default function FeaturesSection() {
  return (
    <Section
      id="features"
      title="Built for focused practice, not feed scrolling."
      subtitle="Every part of Nexcode is engineered to take you from problem statement to clean, verified solution."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SandboxTile />
        <AiTutorTile />
        <VideoEditorialsTile />
        <SubmissionsTile />
      </div>
    </Section>
  );
}
