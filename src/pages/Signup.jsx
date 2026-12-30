import { zodResolver } from '@hookform/resolvers/zod';
import { CircleNotch } from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { clearAuthError, registerUser } from '../authSlice';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import AuthField from '../components/auth/AuthField';
import AuthLayout from '../components/auth/AuthLayout';
import OAuthButtons from '../components/auth/OAuthButtons';
import PasswordField from '../components/auth/PasswordField';
import Button from '../components/landing/Button';

const signupSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'Enter your first name.')
    .min(3, 'First name must be at least 3 characters.'),
  emailId: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.'),
});

function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const handledOAuthErrorRef = useRef(false);
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.auth,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    const oauthError = searchParams.get('oauthError');
    if (oauthError && !handledOAuthErrorRef.current) {
      handledOAuthErrorRef.current = true;
      toast.error(oauthError);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('oauthError');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/problems');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    const action = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(action) && action.payload?.requiresVerification) {
      const targetEmail = action.payload.emailId || data.emailId;
      try {
        sessionStorage.setItem('nexcode_pending_verify_email', targetEmail);
      } catch {
        // Ignore storage errors
      }
      toast.success(
        action.payload.message || 'Verification code sent to your inbox.',
      );
      navigate('/verify-email', {
        state: { emailId: targetEmail, justSent: true },
      });
    }
  };

  return (
    <AuthLayout
      defaultMode="dp"
      showcaseEyebrow="START PRACTICING"
      showcaseHeadline="Master patterns, not memorised answers."
      showcaseSubtitle="Isolated Judge0 CE execution, curated DSA tracks, and Socratic AI guidance."
    >
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
          Get Started
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold leading-[1.15] tracking-tight text-[var(--lp-text)] sm:text-[26px]">
          Create your account
        </h1>
        <p className="mt-1.5 text-[14px] leading-[1.5] text-[var(--lp-text-muted)]">
          Create your account and start solving.
        </p>
      </div>

      <OAuthButtons disabled={loading} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (error) dispatch(clearAuthError());
        }}
        noValidate
        className="space-y-3.5"
      >
        <AuthErrorBanner
          error={error}
          fallbackMessage="Unable to create your account. Review your details and try again."
        />

        <AuthField
          id="signup-first-name"
          label="First name"
          type="text"
          placeholder="Aarav"
          autoComplete="given-name"
          autoFocus
          disabled={loading}
          error={errors.firstName?.message}
          registerProps={register('firstName')}
        />

        <AuthField
          id="signup-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
          error={errors.emailId?.message}
          registerProps={register('emailId')}
        />

        <PasswordField
          id="signup-password"
          label="Password"
          placeholder="Create a password"
          autoComplete="new-password"
          disabled={loading}
          error={errors.password?.message}
          hintId="signup-password-hint"
          helperContent={
            <p
              id="signup-password-hint"
              className="mt-1.5 text-xs leading-[1.5] text-[var(--lp-text-muted)]"
            >
              Use at least 8 characters. Keep it unique to Nexcode.
            </p>
          }
          registerProps={register('password')}
        />

        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            aria-busy={loading}
            className="h-11 w-full rounded-[10px] bg-[#d4c5a3] font-semibold text-[#191715] hover:bg-[#e2d6ba] [[data-nexcode-theme='light']_&]:bg-[#0f172a] [[data-nexcode-theme='light']_&]:text-white [[data-nexcode-theme='light']_&]:hover:bg-[#1e293b]"
          >
            {loading ? (
              <>
                <CircleNotch size={15} weight="bold" className="animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </div>
      </form>

      <p className="mt-4 text-center text-sm text-[var(--lp-text-muted)]">
        Already have an account?{' '}
        <NavLink
          to="/login"
          className="font-medium text-[var(--lp-accent)] underline-offset-4 transition-opacity duration-150 ease-out hover:underline"
        >
          Log in
        </NavLink>
      </p>
    </AuthLayout>
  );
}

export default Signup;
