import { useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm Delete',
  loading = false,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="admin-card w-full max-w-[420px] overflow-hidden rounded-[12px] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--lp-danger) 12%, var(--lp-surface-input))',
                borderColor:
                  'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                color: 'var(--lp-danger)',
              }}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="admin-confirm-title"
                className="font-display text-[17px] font-semibold leading-snug text-[var(--lp-text)]"
              >
                {title}
              </h2>
              <p className="mt-1.5 font-sans text-[13.5px] leading-[1.55] text-[var(--lp-text-secondary)]">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close modal"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--lp-text-muted)] transition-colors hover:bg-[var(--lp-surface-elevated)] hover:text-[var(--lp-text)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            style={{
              backgroundColor: 'var(--lp-danger)',
              color: '#ffffff',
            }}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-4 font-sans text-xs font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{loading ? 'Deleting...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
