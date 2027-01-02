import { CheckCircle, Clock, Cpu, Lightning } from '@phosphor-icons/react';

const STEPS = [
  { id: 'queued', label: 'Queued', icon: Clock },
  { id: 'judging', label: 'Judging', icon: Cpu },
  { id: 'verdict', label: 'Verdict', icon: CheckCircle },
];

export default function LiveJudgingStepper({
  stage = 'queued',
  message = 'Queued for execution...',
  isConnected = true,
  isPriority = false,
}) {
  const isJudging = stage === 'judging';

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-5 md:p-6">
      <div className="w-full max-w-[440px] rounded-[12px] border border-[var(--lp-border)] bg-[var(--lp-surface-well)] p-5">
        {/* Header + Live Socket Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-text-muted)]">
              Execution Pipeline
            </span>
            {isPriority && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--lp-accent)]/35 bg-[var(--lp-accent)]/12 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--lp-accent)]">
                <Lightning size={11} weight="duotone" aria-hidden="true" />
                <span>Lightning Judge · Priority Lane</span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[var(--lp-text-secondary)]">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isConnected
                  ? 'bg-[var(--lp-success)]'
                  : 'bg-[var(--lp-warning)] animate-pulse'
              }`}
            />
            <span>{isConnected ? 'Live' : 'Reconnecting...'}</span>
          </span>
        </div>

        {/* 3-Step Horizontal Stepper */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = index === 0 && isJudging;
            const isActive =
              (index === 0 && !isJudging) || (index === 1 && isJudging);

            return (
              <div
                key={step.id}
                className={`flex flex-col items-center rounded-[9px] border px-2.5 py-3 text-center transition-colors duration-150 ${
                  isCompleted
                    ? 'border-[var(--lp-success)]/30 bg-[var(--lp-success)]/8 text-[var(--lp-success)]'
                    : isActive
                      ? 'border-[var(--lp-accent)]/45 bg-[var(--lp-surface)] text-[var(--lp-text)]'
                      : 'border-[var(--lp-border)] bg-[var(--lp-surface)]/40 text-[var(--lp-text-muted)]'
                }`}
              >
                <div className="relative flex h-7 w-7 items-center justify-center">
                  {isCompleted ? (
                    <CheckCircle
                      size={18}
                      weight="duotone"
                      className="text-[var(--lp-success)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <StepIcon
                      size={18}
                      weight="duotone"
                      className={
                        isActive
                          ? 'text-[var(--lp-accent)] motion-safe:animate-pulse'
                          : 'text-[var(--lp-text-muted)]'
                      }
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="mt-1.5 font-sans text-xs font-medium">
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Live Status Message */}
        <div className="mt-4 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3.5 py-2.5 text-center font-mono text-xs text-[var(--lp-text-secondary)]">
          {message}
        </div>
      </div>
    </div>
  );
}
