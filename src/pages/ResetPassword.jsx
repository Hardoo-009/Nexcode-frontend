import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  CircleNotch,
  LockKey,
  WarningCircle,
} from '@phosphor-icons/react';
import axiosClient from '../utils/axiosClient';
import AuthLayout from '../components/auth/AuthLayout';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import PasswordField from '../components/auth/PasswordField';
import Button from '../components/landing/Button';

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] || 'Weak' };
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() || '';

  const [tokenInvalid, setTokenInvalid] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const newPasswordValue = useWatch({
    control,
    name: 'newPassword',
    defaultValue: '',
  });
  const strength = getPasswordStrength(newPasswordValue);

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const res = await axiosClient.post('/user/reset-password', {
        token,
        newPassword: data.newPassword,
      });
      setResetSuccess(true);
      toast.success(res.data?.message || 'Password updated successfully.');
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message ||
        'Reset link is invalid or has expired.';
      setServerError(message);
      toast.error(message);
      if (status === 400 || status === 404) {
        setTokenInvalid(true);
      }
    }
  };

  if (!token || tokenInvalid) {
    return (
      <AuthLayout
        defaultMode="bfs"
        showcaseEyebrow="LINK EXPIRED"
        showcaseHeadline="Request a fresh reset link."
        showcaseSubtitle="Password reset links are single-use and expire quickly to keep your Nexcode account safe."
      >
        <div className="mb-6">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-danger-border)] bg-[var(--lp-danger-soft)] text-[var(--lp-danger)]">
            <WarningCircle className="h-5 w-5" weight="duotone" aria-hidden="true" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-danger)]">
            Invalid or expired link
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
            This reset link can&apos;t be used
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--lp-text-secondary)]">
            {serverError ||
              'The password reset link is missing, expired, or has already been used.'}
          </p>
        </div>

        <div className="space-y-3">
          <Link to="/forgot-password" className="block">
            <Button variant="primary" size="lg" className="w-full">
              <span>Request a new reset link</span>
              <ArrowRight className="h-4 w-4" weight="duotone" aria-hidden="true" />
            </Button>
          </Link>

          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text-primary)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
            Back to Log in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (resetSuccess) {
    return (
      <AuthLayout
        defaultMode="dp"
        showcaseEyebrow="ALL SET"
        showcaseHeadline="Your password is updated."
        showcaseSubtitle="Sign in with your new password to resume your DSA practice and AI tutor sessions."
      >
        <div className="mb-6">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-success-border)] bg-[var(--lp-success-soft)] text-[var(--lp-success)]">
            <CheckCircle className="h-5 w-5" weight="duotone" aria-hidden="true" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-success)]">
            Password updated
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
            You&apos;re ready to sign in
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--lp-text-secondary)]">
            Your new password has been saved. Use it to log back into your Nexcode workspace.
          </p>
        </div>

        <Link to="/login" className="block">
          <Button variant="primary" size="lg" className="w-full">
            <span>Continue to Log in</span>
            <ArrowRight className="h-4 w-4" weight="duotone" aria-hidden="true" />
          </Button>
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      defaultMode="dp"
      showcaseEyebrow="SET NEW PASSWORD"
      showcaseHeadline="Choose a strong password."
      showcaseSubtitle="Use at least 8 characters with a mix of letters, numbers, and symbols to secure your account."
    >
      <div className="mb-6">
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] text-[var(--lp-accent)]">
          <LockKey className="h-5 w-5" weight="duotone" aria-hidden="true" />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">
          Password reset
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
          Create a new password
        </h1>
        <p className="mt-1.5 text-sm text-[var(--lp-text-secondary)]">
          Enter a new password for your Nexcode account below.
        </p>
      </div>

      <AuthErrorBanner error={serverError} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <PasswordField
          id="reset-new-password"
          label="New password"
          placeholder="••••••••"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          registerProps={register('newPassword')}
          helperContent={
            newPasswordValue ? (
              <div className="mt-2 space-y-1.5">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => {
                    const active = strength.score >= level;
                    const barColor =
                      strength.score <= 1
                        ? 'bg-[var(--lp-danger)]'
                        : strength.score === 2
                          ? 'bg-[var(--lp-warning)]'
                          : 'bg-[var(--lp-success)]';
                    return (
                      <div
                        key={level}
                        className={`h-1 rounded-full transition-colors ${
                          active ? barColor : 'bg-[var(--lp-border)]'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--lp-text-muted)]">
                  <span>Strength: {strength.label}</span>
                  <span className="font-mono tabular-nums">
                    {newPasswordValue.length >= 8 ? '8+ chars ✓' : 'Min 8 chars'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] text-[var(--lp-text-muted)]">
                Minimum 8 characters.
              </p>
            )
          }
        />

        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          placeholder="••••••••"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          registerProps={register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <CircleNotch className="h-4 w-4 animate-spin" weight="bold" aria-hidden="true" />
              <span>Updating password...</span>
            </>
          ) : (
            <span>Update password</span>
          )}
        </Button>
      </form>

      <div className="mt-6 border-t border-[var(--lp-border)] pt-4">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text-primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
          Back to Log in
        </Link>
      </div>
    </AuthLayout>
  );
}
