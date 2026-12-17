const BADGE_VARIANTS = {
  accent: 'bg-accent/12 border-accent/25 text-accent',
  success: 'bg-success/12 border-success/25 text-success',
  warning: 'bg-warning/12 border-warning/25 text-warning',
  danger: 'bg-danger/12 border-danger/25 text-danger',
  neutral: 'bg-surface-elevated border-border text-text-muted',
};

export default function Badge({
  children,
  variant = 'neutral',
  uppercase = true,
  className = '',
}) {
  const classes = [
    'inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 font-mono text-xs font-medium leading-[1.4] tracking-[0.04em]',
    uppercase ? 'uppercase' : '',
    BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}
