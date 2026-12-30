import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  CircleNotch,
  EnvelopeSimple,
  Key,
  PaperPlaneTilt,
} from '@phosphor-icons/react';
import axiosClient from '../utils/axiosClient';
import AuthLayout from '../components/auth/AuthLayout';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import AuthField from '../components/auth/AuthField';
import Button from '../components/landing/Button';

const forgotSchema = z.object({
  emailId: z.string().trim().email('Please enter a valid email address'),
});

export default function ForgotPassword() {
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [serverError, setServerError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const requestResetLink = async (emailId) => {
    setServerError('');
    try {
      const { data } = await axiosClient.post('/user/forgot-password', {
        emailId,
      });
      setSubmittedEmail(emailId);
      setCooldown(Number(data?.retryAfter) || 60);
      toast.success(
        data?.message || 'If an account exists, a reset link has been sent.'
      );
    } catch (err) {
      const retryAfter = Number(err.response?.data?.retryAfter);
      if (err.response?.status === 429 && retryAfter > 0) {
        setCooldown(retryAfter);
      }
      const message =
        err.response?.data?.message ||
        'Unable to send reset link. Please try again.';
      setServerError(message);
      toast.error(message);
    }
  };

  const onSubmit = async (data) => {
    await requestResetLink(data.emailId);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || !submittedEmail) return;
    setResending(true);
    await requestResetLink(submittedEmail);
    setResending(false);
  };

  return (
    <AuthLayout
      defaultMode="bfs"
      showcaseEyebrow="ACCOUNT RECOVERY"
      showcaseHeadline="Back to solving in seconds."
      showcaseSubtitle="We'll send a one-time password reset link to your inbox so you can get right back to your streak."
    >
      {!submittedEmail ? (
        <>
          <div className="mb-6">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] text-[var(--lp-accent)]">
              <Key className="h-5 w-5" weight="duotone" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">
              Password recovery
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
              Reset your password
            </h1>
            <p className="mt-1.5 text-sm text-[var(--lp-text-secondary)]">
              Enter the email linked to your Nexcode account and we&apos;ll send you a reset link.
            </p>
          </div>

          <AuthErrorBanner error={serverError} />

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <AuthField
              id="forgot-email"
              label="Email"
              type="email"
              placeholder="you@domain.com"
              autoComplete="email"
              autoFocus
              error={errors.emailId?.message}
              registerProps={register('emailId')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting || cooldown > 0}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <CircleNotch className="h-4 w-4 animate-spin" weight="bold" aria-hidden="true" />
                  <span>Sending link...</span>
                </>
              ) : cooldown > 0 ? (
                <span className="font-mono tabular-nums">
                  Try again in {cooldown}s
                </span>
              ) : (
                <>
                  <PaperPlaneTilt className="h-4 w-4" weight="duotone" aria-hidden="true" />
                  <span>Send reset link</span>
                </>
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
        </>
      ) : (
        <>
          <div className="mb-6">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] text-[var(--lp-accent)]">
              <EnvelopeSimple className="h-5 w-5" weight="duotone" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">
              Reset link sent
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
              Check your inbox
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--lp-text-secondary)]">
              If an account exists for{' '}
              <span className="font-mono text-xs font-medium text-[var(--lp-text-primary)] break-all">
                {submittedEmail}
              </span>
              , we&apos;ve sent a password reset link that expires in 15 minutes.
            </p>
          </div>

          <AuthErrorBanner error={serverError} />

          <div className="rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] p-4 text-xs leading-relaxed text-[var(--lp-text-secondary)]">
            Didn&apos;t receive the email? Check your spam or promotions folder, or request another link below.
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--lp-border)] pt-4 text-xs">
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--lp-text-primary)] hover:text-[var(--lp-accent)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              {resending ? (
                <CircleNotch className="h-3.5 w-3.5 animate-spin" weight="bold" aria-hidden="true" />
              ) : (
                <ArrowCounterClockwise
                  className="h-3.5 w-3.5 text-[var(--lp-accent)]"
                  weight="duotone"
                  aria-hidden="true"
                />
              )}
              {cooldown > 0 ? (
                <span className="font-mono tabular-nums">Resend link in {cooldown}s</span>
              ) : (
                <span>Resend link</span>
              )}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmittedEmail('');
                  setServerError('');
                }}
                className="font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text-primary)] cursor-pointer transition-colors"
              >
                Use another email
              </button>
              <Link
                to="/login"
                className="inline-flex items-center gap-1 font-medium text-[var(--lp-accent)] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
                Back to Log in
              </Link>
            </div>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
