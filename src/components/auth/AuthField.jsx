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
        className="mb-1.5 block text-sm font-medium text-text"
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
        className={`h-11 w-full rounded-[6px] border bg-surface px-3.5 text-sm text-text placeholder:text-text-subtle transition-colors duration-150 ease-out focus:border-accent disabled:cursor-not-allowed disabled:opacity-60 [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_2px_rgba(15,23,42,0.05)] ${
          error
            ? 'border-danger'
            : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
        }`}
        {...registerProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
