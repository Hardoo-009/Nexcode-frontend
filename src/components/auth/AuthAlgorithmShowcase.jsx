import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const MODES = [
  { id: 'bfs', label: 'Graph BFS', complexity: 'Time O(V + E)' },
  { id: 'dp', label: 'DP Grid', complexity: 'Time O(m·n)' },
  { id: 'flip', label: 'Pointer Flip', complexity: 'Time O(n) · Space O(1)' },
];

const BFS_NODES = [
  { id: 0, x: 190, y: 36, dist: 0, step: 0, dx: 0, dy: -24, anchor: 'middle' },
  { id: 1, x: 105, y: 88, dist: 1, step: 1, dx: -25, dy: 4, anchor: 'end' },
  { id: 2, x: 275, y: 88, dist: 1, step: 1, dx: 25, dy: 4, anchor: 'start' },
  { id: 3, x: 52, y: 140, dist: 2, step: 2, dx: 0, dy: 30, anchor: 'middle' },
  { id: 4, x: 146, y: 140, dist: 2, step: 2, dx: 0, dy: 30, anchor: 'middle' },
  { id: 5, x: 234, y: 140, dist: 2, step: 3, dx: 0, dy: 30, anchor: 'middle' },
  { id: 6, x: 328, y: 140, dist: 2, step: 3, dx: 0, dy: 30, anchor: 'middle' },
];

const BFS_EDGES = [
  { from: 0, to: 1, step: 1 },
  { from: 0, to: 2, step: 1 },
  { from: 1, to: 3, step: 2 },
  { from: 1, to: 4, step: 2 },
  { from: 2, to: 5, step: 3 },
  { from: 2, to: 6, step: 3 },
];

const BFS_CAPTIONS = [
  'queue: [0] → visiting source node 0',
  'queue: [1, 2] → expanding wave d=1',
  'queue: [2, 3, 4] → visiting node 4',
  'queue: [] → shortest paths computed',
];

const DP_CELLS = [
  [1, 4, 5, 7],
  [3, 6, 9, 11],
  [6, 9, 12, 14],
  [10, 12, 15, 19],
];

const DP_PATH = ['0-0', '0-1', '1-1', '2-1', '2-2', '3-2', '3-3'];

const DP_CAPTIONS = [
  'dp[0][0] = 1 (base cell)',
  'dp[0][1] = 1 + 3 = 4',
  'dp[1][1] = max(4, 3) + 2 = 6',
  'dp[2][1] = max(6, 6) + 3 = 9',
  'dp[2][2] = max(9, 9) + 3 = 12',
  'dp[3][2] = max(12, 12) + 3 = 15',
  'dp[3][3] = max(top, left) + val = 19',
];

const FLIP_STEPS = [
  { prev: -1, curr: 0, reversedCount: 0, caption: 'init: prev = null, curr = 1' },
  { prev: 0, curr: 1, reversedCount: 1, caption: 'curr.next = prev (1 → null)' },
  { prev: 1, curr: 2, reversedCount: 2, caption: 'curr.next = prev (2 → 1)' },
  { prev: 2, curr: 3, reversedCount: 3, caption: 'curr.next = prev (3 → 2 → 1)' },
];

function GraphBfsCanvas({ step, prefersReduced }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="relative flex flex-1 items-center justify-center">
        <svg
          viewBox="0 0 380 184"
          className="h-full max-h-[186px] w-full overflow-visible"
          role="img"
          aria-label="Breadth-first search wave traversal across 7 graph nodes"
        >
          {BFS_EDGES.map((edge) => {
            const fromNode = BFS_NODES[edge.from];
            const toNode = BFS_NODES[edge.to];
            const active = step >= edge.step;
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke="var(--lp-border)"
                  strokeWidth="1.75"
                />
                {active && (
                  <motion.line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke="var(--lp-accent)"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    initial={prefersReduced ? false : { pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
              </g>
            );
          })}

          {BFS_NODES.map((node) => {
            const visited = step >= node.step;
            const isFrontier = step === node.step;
            return (
              <g key={node.id}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="17"
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: isFrontier ? [1, 1.08, 1] : 1 }
                  }
                  transition={{ duration: 0.35 }}
                  fill={
                    visited
                      ? 'color-mix(in srgb, var(--lp-success) 14%, var(--lp-surface-elevated))'
                      : 'var(--lp-surface-input)'
                  }
                  stroke={
                    isFrontier
                      ? 'var(--lp-accent)'
                      : visited
                        ? 'var(--lp-success)'
                        : 'var(--lp-border)'
                  }
                  strokeWidth={visited ? '2' : '1.5'}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  className="font-mono text-[12px] font-semibold"
                  fill="var(--lp-text)"
                >
                  {node.id}
                </text>
                {visited && (
                  <text
                    x={node.x + node.dx}
                    y={node.y + node.dy}
                    textAnchor={node.anchor}
                    className="font-mono text-[10px] font-medium tabular-nums"
                    fill={
                      isFrontier ? 'var(--lp-accent)' : 'var(--lp-success)'
                    }
                  >
                    d={node.dist}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 py-1.5 font-mono text-[11px] text-[var(--lp-text-secondary)]">
        {BFS_CAPTIONS[step] || BFS_CAPTIONS[0]}
      </div>
    </div>
  );
}

function DpGridCanvas({ step, prefersReduced }) {
  const activeSlice = DP_PATH.slice(0, step + 1);
  const currentKey = DP_PATH[step];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-1 items-center justify-center">
        <div className="grid grid-cols-4 gap-2">
          {DP_CELLS.map((row, rIdx) =>
            row.map((val, cIdx) => {
              const key = `${rIdx}-${cIdx}`;
              const isVisited = activeSlice.includes(key);
              const isCurrent = key === currentKey;

              return (
                <motion.div
                  key={key}
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: isCurrent ? [1, 1.07, 1] : 1 }
                  }
                  transition={{ duration: 0.28 }}
                  className="flex h-10 w-13 items-center justify-center rounded-[8px] border font-mono text-xs font-semibold tabular-nums transition-colors duration-200 sm:w-14"
                  style={
                    isCurrent
                      ? {
                          backgroundColor:
                            'color-mix(in srgb, var(--lp-warning) 16%, var(--lp-surface-elevated))',
                          borderColor: 'var(--lp-warning)',
                          color: 'var(--lp-warning)',
                        }
                      : isVisited
                        ? {
                            backgroundColor:
                              'color-mix(in srgb, var(--lp-accent) 14%, var(--lp-surface-elevated))',
                            borderColor: 'var(--lp-accent)',
                            color: 'var(--lp-text)',
                          }
                        : {
                            backgroundColor: 'var(--lp-surface-input)',
                            borderColor: 'var(--lp-border)',
                            color: 'var(--lp-text-muted)',
                          }
                  }
                >
                  {val}
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <div className="rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 py-1.5 font-mono text-[11px] tabular-nums text-[var(--lp-text-secondary)]">
        {DP_CAPTIONS[step] || DP_CAPTIONS[0]}
      </div>
    </div>
  );
}

function PointerFlipCanvas({ step, prefersReduced }) {
  const nodes = [1, 2, 3, 4];
  const state = FLIP_STEPS[step] || FLIP_STEPS[0];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {nodes.map((val, idx) => {
            const isPrev = state.prev === idx;
            const isCurr = state.curr === idx;
            const edgeReversed = idx < state.reversedCount;

            return (
              <div key={val} className="flex items-center gap-2 sm:gap-3">
                <div className="relative flex flex-col items-center">
                  {/* Pointer Badges */}
                  <div className="mb-1.5 flex h-5 items-center justify-center gap-1">
                    {isPrev && (
                      <motion.span
                        layoutId="flip-prev-badge"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--lp-warning) 18%, transparent)',
                          color: 'var(--lp-warning)',
                        }}
                      >
                        prev
                      </motion.span>
                    )}
                    {isCurr && (
                      <motion.span
                        layoutId="flip-curr-badge"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-semibold"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--lp-accent) 18%, transparent)',
                          color: 'var(--lp-accent)',
                        }}
                      >
                        curr
                      </motion.span>
                    )}
                  </div>

                  {/* List Node */}
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-[10px] border font-mono text-sm font-semibold tabular-nums transition-colors duration-200 ${
                      isCurr
                        ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                        : isPrev
                          ? 'border-[var(--lp-warning)] bg-[var(--lp-surface-elevated)] text-[var(--lp-text)]'
                          : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-secondary)]'
                    }`}
                  >
                    {val}
                  </div>
                </div>

                {/* Directional Arrow */}
                {idx < nodes.length - 1 && (
                  <motion.div
                    animate={
                      prefersReduced
                        ? undefined
                        : { rotate: edgeReversed ? 180 : 0 }
                    }
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="mt-6 flex items-center justify-center"
                  >
                    <svg
                      width="20"
                      height="12"
                      viewBox="0 0 20 12"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 6H18M18 6L13.5 1.5M18 6L13.5 10.5"
                        stroke={
                          edgeReversed
                            ? 'var(--lp-success)'
                            : 'var(--lp-text-muted)'
                        }
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 py-1.5 font-mono text-[11px] text-[var(--lp-text-secondary)]">
        {state.caption}
      </div>
    </div>
  );
}

const resolveMode = (candidate) =>
  MODES.some((m) => m.id === candidate) ? candidate : MODES[0].id;

export default function AuthAlgorithmShowcase({
  defaultMode = 'bfs',
  eyebrow,
  headline,
  subtitle,
}) {
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState(() => resolveMode(defaultMode));
  const [step, setStep] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const stepCount = mode === 'dp' ? DP_PATH.length : 4;

  useEffect(() => {
    if (isHovered || prefersReduced) return undefined;
    const intervalMs = mode === 'dp' ? 950 : 1200;
    const id = setInterval(() => {
      setStep((prev) => (prev + 1) % stepCount);
    }, intervalMs);
    return () => clearInterval(id);
  }, [mode, stepCount, isHovered, prefersReduced]);

  const activeModeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setStep(0);
  };

  return (
    <div className="mx-auto max-w-[500px]">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.16] tracking-[-0.025em] text-[var(--lp-text)]">
        {headline}
      </h2>
      <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--lp-text-secondary)]">
        {subtitle}
      </p>

      {/* Elevated Live DSA Visualizer Card */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="auth-card relative mt-6 overflow-hidden rounded-[16px]"
      >
        {/* Static soft radial glow strictly behind SVG/nodes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(280px circle at 50% 52%, var(--lp-glow-sand), transparent 72%)',
          }}
        />

        {/* Top Header Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)] motion-safe:animate-pulse"
            />
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.07em] text-[var(--lp-text-muted)]">
              Core DSA Patterns
            </span>
          </div>

          {/* 3-Mode Segmented Switcher */}
          <div
            role="group"
            aria-label="Algorithm visualizer mode"
            className="inline-flex items-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-0.5 font-mono text-[10.5px]"
          >
            {MODES.map((m) => {
              const active = m.id === mode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  aria-pressed={active}
                  className={`relative shrink-0 cursor-pointer rounded-[6px] px-2 py-1 font-medium whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'text-[var(--lp-accent-fg)]'
                      : 'text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-viz-mode"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[6px] bg-[var(--lp-accent)]"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Visual Canvas */}
        <div className="relative z-10 h-[250px] p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="h-full"
            >
              {mode === 'bfs' && (
                <GraphBfsCanvas step={step} prefersReduced={prefersReduced} />
              )}
              {mode === 'dp' && (
                <DpGridCanvas step={step} prefersReduced={prefersReduced} />
              )}
              {mode === 'flip' && (
                <PointerFlipCanvas
                  step={step}
                  prefersReduced={prefersReduced}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Telemetry Footer (Zero Wrapping) */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[var(--lp-border)] bg-[var(--lp-surface)] px-4 py-2.5">
          <span
            className="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-accent) 14%, transparent)',
              color: 'var(--lp-accent)',
            }}
          >
            {activeModeMeta.complexity}
          </span>
          <span className="shrink-0 font-mono text-[10.5px] whitespace-nowrap text-[var(--lp-text-muted)]">
            {isHovered ? 'Paused' : 'Interactive · Hover to pause'}
          </span>
        </div>
      </div>

      <p className="mt-3 font-mono text-[11px] text-[var(--lp-text-muted)]">
        Arrays &middot; DP &middot; Graphs &middot; Linked Lists
        &nbsp;&middot;&nbsp; OAuth &amp; JWT
      </p>
    </div>
  );
}
