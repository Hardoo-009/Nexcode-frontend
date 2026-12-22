import { AnimatePresence, motion } from 'motion/react';

export default function AuthField({
  id,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  autoFocus = false,
  error,
  hintId,
  disabled = false,
  registerProps,
}) {
  const errorId = `${id}-error`;
  const describedBy =
    [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13.5px] font-medium text-[var(--lp-text)]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        className={`h-11 w-full rounded-[8px] border bg-[var(--lp-bg)] px-3.5 text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)]/70 transition-colors duration-150 ease-out focus:border-[var(--lp-accent)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 [[data-nexcode-theme='light']_&]:bg-[#ffffff] ${
          error
            ? 'border-[var(--lp-danger)]'
            : 'border-[var(--lp-border)] hover:border-[var(--lp-border-hover)]'
        }`}
        {...registerProps}
      />
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errorId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-1.5 overflow-hidden text-xs text-[var(--lp-danger)]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
