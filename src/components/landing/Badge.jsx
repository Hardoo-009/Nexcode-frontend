const BADGE_STYLE_MAP = {
  accent: {
    backgroundColor: 'color-mix(in srgb, var(--lp-accent) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--lp-accent) 28%, transparent)',
    color: 'var(--lp-accent)',
  },
  success: {
    backgroundColor: 'color-mix(in srgb, var(--lp-success) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--lp-success) 28%, transparent)',
    color: 'var(--lp-success)',
  },
  warning: {
    backgroundColor: 'color-mix(in srgb, var(--lp-warning) 13%, transparent)',
    borderColor: 'color-mix(in srgb, var(--lp-warning) 30%, transparent)',
    color: 'var(--lp-warning)',
  },
  danger: {
    backgroundColor: 'color-mix(in srgb, var(--lp-danger) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--lp-danger) 28%, transparent)',
    color: 'var(--lp-danger)',
  },
  neutral: {
    backgroundColor: 'var(--lp-surface-elevated)',
    borderColor: 'var(--lp-border)',
    color: 'var(--lp-text-muted)',
  },
};

export default function Badge({
  children,
  variant = 'neutral',
  uppercase = false,
  className = '',
}) {
  const style = BADGE_STYLE_MAP[variant] || BADGE_STYLE_MAP.neutral;
  const classes = [
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium leading-[1.4] tracking-[0.02em]',
    uppercase ? 'uppercase tracking-[0.06em]' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span style={style} className={classes}>
      {children}
    </span>
  );
}
