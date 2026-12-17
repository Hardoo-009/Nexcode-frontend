import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordField({
  id,
  label,
  placeholder,
  autoComplete,
  error,
  hintId,
  helperContent,
  disabled = false,
  registerProps,
}) {
  const [showPassword, setShowPassword] = useState(false);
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
      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-[6px] border bg-surface pr-11 pl-3.5 text-sm text-text placeholder:text-text-subtle transition-colors duration-150 ease-out focus:border-accent disabled:cursor-not-allowed disabled:opacity-60 [[data-nexcode-theme='light']_&]:bg-[#ffffff] [[data-nexcode-theme='light']_&]:shadow-[0_1px_2px_rgba(15,23,42,0.05)] ${
            error
              ? 'border-danger'
              : "border-border [[data-nexcode-theme='light']_&]:border-[#cbd5e1]"
          }`}
          {...registerProps}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[4px] text-text-muted transition-colors duration-150 ease-out hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
      {helperContent}
    </div>
  );
}
