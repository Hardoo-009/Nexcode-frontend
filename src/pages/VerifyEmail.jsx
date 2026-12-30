import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  CircleNotch,
  EnvelopeSimple,
  PencilSimple,
  ShieldCheck,
} from '@phosphor-icons/react';
import { clearAuthError, verifyEmailOtp } from '../authSlice';
import axiosClient from '../utils/axiosClient';
import AuthLayout from '../components/auth/AuthLayout';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import OtpInput from '../components/auth/OtpInput';
import Button from '../components/landing/Button';

const PENDING_EMAIL_KEY = 'nexcode_pending_verify_email';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const initialEmail =
    location.state?.emailId || sessionStorage.getItem(PENDING_EMAIL_KEY) || '';

  const [emailId, setEmailId] = useState(initialEmail);
  const [isEditingEmail, setIsEditingEmail] = useState(!initialEmail);
  const [emailDraft, setEmailDraft] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState('');
  const [cooldown, setCooldown] = useState(location.state?.justSent ? 60 : 0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSaveEmail = (e) => {
    e.preventDefault();
    const trimmed = emailDraft.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    setLocalError('');
    dispatch(clearAuthError());
    setEmailId(trimmed);
    sessionStorage.setItem(PENDING_EMAIL_KEY, trimmed);
    setIsEditingEmail(false);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLocalError('');
    dispatch(clearAuthError());

    if (!emailId.trim()) {
      setLocalError('Please enter your email address first.');
      setIsEditingEmail(true);
      return;
    }

    if (otp.length !== 6) {
      setLocalError('Enter all 6 digits from your verification email.');
      return;
    }

    const result = await dispatch(
      verifyEmailOtp({ emailId: emailId.trim(), otp })
    );

    if (verifyEmailOtp.fulfilled.match(result)) {
      sessionStorage.removeItem(PENDING_EMAIL_KEY);
      toast.success('Email verified. Welcome to Nexcode!');
      navigate('/problems', { replace: true });
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    if (!emailId.trim()) {
      setLocalError('Please enter your email address first.');
      setIsEditingEmail(true);
      return;
    }

    setResending(true);
    setLocalError('');
    dispatch(clearAuthError());

    try {
      const { data } = await axiosClient.post('/user/resend-otp', {
        emailId: emailId.trim(),
      });
      const retryAfter = Number(data?.retryAfter) || 60;
      setCooldown(retryAfter);
      setOtp('');
      toast.success(data?.message || 'A new verification code has been sent.');
    } catch (err) {
      const retryAfter = Number(err.response?.data?.retryAfter);
      if (err.response?.status === 429 && retryAfter > 0) {
        setCooldown(retryAfter);
      }
      const message =
        err.response?.data?.message || 'Could not resend verification code.';
      toast.error(message);
      setLocalError(message);
    } finally {
      setResending(false);
    }
  };

  const activeError = localError || error;

  return (
    <AuthLayout
      defaultMode="dp"
      showcaseEyebrow="SECURE ONBOARDING"
      showcaseHeadline="Verify once. Practice without friction."
      showcaseSubtitle="Your submissions, progress heatmap, and AI tutor history stay synced to your verified account."
    >
      <div className="mb-6">
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] text-[var(--lp-accent)]">
          <EnvelopeSimple className="h-5 w-5" weight="duotone" aria-hidden="true" />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">
          Email verification
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--lp-text-primary)]">
          Enter your 6-digit code
        </h1>
        <p className="mt-1.5 text-sm text-[var(--lp-text-secondary)]">
          {emailId && !isEditingEmail ? (
            <>
              We sent a verification code to{' '}
              <span className="font-mono text-xs font-medium text-[var(--lp-text-primary)] break-all">
                {emailId}
              </span>
              .
            </>
          ) : (
            'Enter your account email and the 6-digit verification code we sent you.'
          )}
        </p>
      </div>

      {isEditingEmail ? (
        <form onSubmit={handleSaveEmail} className="mb-5 space-y-2.5">
          <label
            htmlFor="verify-email-address"
            className="block text-xs font-medium text-[var(--lp-text-secondary)]"
          >
            Account Email
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="verify-email-address"
              type="email"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="you@domain.com"
              autoComplete="email"
              autoFocus
              className="auth-input flex-1 rounded-xl border border-[var(--lp-border-strong)] bg-[var(--lp-surface-recessed)] px-3.5 py-2.5 text-sm text-[var(--lp-text-primary)] placeholder:text-[var(--lp-text-muted)] focus:outline-none focus:border-[var(--lp-accent)] focus:ring-2 focus:ring-[var(--lp-accent-soft)]"
            />
            <Button type="submit" variant="secondary" size="md" className="shrink-0">
              Use email
            </Button>
          </div>
        </form>
      ) : (
        <div className="mb-5 flex items-center justify-between gap-2 rounded-xl border border-[var(--lp-border)] bg-[var(--lp-surface-recessed)] px-3.5 py-2.5 text-xs">
          <span className="font-mono text-[var(--lp-text-secondary)] truncate">
            {emailId}
          </span>
          <button
            type="button"
            onClick={() => {
              setEmailDraft(emailId);
              setIsEditingEmail(true);
            }}
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--lp-accent)] hover:underline cursor-pointer"
          >
            <PencilSimple className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
            Use a different email
          </button>
        </div>
      )}

      <AuthErrorBanner error={activeError} />

      <form onSubmit={handleVerify} noValidate className="space-y-5">
        <div>
          <label className="mb-2.5 block text-xs font-medium text-[var(--lp-text-secondary)]">
            Verification code
          </label>
          <OtpInput
            value={otp}
            onChange={(val) => {
              setOtp(val);
              if (localError) setLocalError('');
              if (error) dispatch(clearAuthError());
            }}
            disabled={loading}
            hasError={Boolean(activeError)}
            autoFocus={!isEditingEmail}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={loading || otp.length !== 6 || !emailId}
          className="w-full"
        >
          {loading ? (
            <>
              <CircleNotch className="h-4 w-4 animate-spin" weight="bold" aria-hidden="true" />
              <span>Verifying code...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" weight="duotone" aria-hidden="true" />
              <span>Verify &amp; continue</span>
            </>
          )}
        </Button>
      </form>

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
            <span className="font-mono tabular-nums">Resend code in {cooldown}s</span>
          ) : (
            <span>Resend code</span>
          )}
        </button>

        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-medium text-[var(--lp-text-secondary)] hover:text-[var(--lp-text-primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
          Back to Log in
        </Link>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[var(--lp-text-muted)]">
        Didn&apos;t see it? Check your spam or promotions folder for an email from Nexcode.
      </p>
    </AuthLayout>
  );
}
