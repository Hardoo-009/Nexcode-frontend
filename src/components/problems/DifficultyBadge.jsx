const DIFFICULTY_STYLES = {
  easy: {
    classes: 'bg-success/12 border-success/25 text-success',
    bars: 1,
  },
  medium: {
    classes: 'bg-warning/12 border-warning/25 text-warning',
    bars: 2,
  },
  hard: {
    classes: 'bg-danger/12 border-danger/25 text-danger',
    bars: 3,
  },
};

export default function DifficultyBadge({ difficulty }) {
  const normalized = String(difficulty || '').trim().toLowerCase();
  const config = DIFFICULTY_STYLES[normalized] || {
    classes: 'bg-surface-elevated border-border text-text-muted',
    bars: 0,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 font-mono text-xs font-medium leading-[1.4] ${config.classes}`}
    >
      {config.bars > 0 && (
        <span
          aria-hidden="true"
          className="inline-flex items-end gap-[2px]"
        >
          <span
            className={`w-[2px] rounded-[1px] bg-current ${
              config.bars >= 1 ? 'h-1.5 opacity-100' : 'h-1.5 opacity-30'
            }`}
          />
          <span
            className={`w-[2px] rounded-[1px] bg-current ${
              config.bars >= 2 ? 'h-2 opacity-100' : 'h-2 opacity-30'
            }`}
          />
          <span
            className={`w-[2px] rounded-[1px] bg-current ${
              config.bars >= 3 ? 'h-2.5 opacity-100' : 'h-2.5 opacity-30'
            }`}
          />
        </span>
      )}
      <span>{normalized || 'unknown'}</span>
    </span>
  );
}
