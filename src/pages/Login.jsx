import { zodResolver } from '@hookform/resolvers/zod';
import { CircleNotch, Clock } from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { clearAuthError, loginUser } from '../authSlice';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import AuthField from '../components/auth/AuthField';
import AuthLayout from '../components/auth/AuthLayout';
import OAuthButtons from '../components/auth/OAuthButtons';
import PasswordField from '../components/auth/PasswordField';
import Button from '../components/landing/Button';

const loginSchema = z.object({
  emailId: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSessionExpired = searchParams.get('reason') === 'expired';
  const handledOAuthErrorRef = useRef(false);
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.auth,
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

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
      let target = '/problems';
      try {
        const saved = sessionStorage.getItem('nexcode_post_login_redirect');
        if (
          saved &&
          saved.startsWith('/') &&
          !saved.startsWith('/login') &&
          !saved.startsWith('/signup')
        ) {
          target = saved;
        }
        sessionStorage.removeItem('nexcode_post_login_redirect');
      } catch {
        // Ignore storage errors
      }
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    const action = await dispatch(loginUser(data));
    if (
      loginUser.rejected.match(action) &&
      action.payload?.requiresVerification
    ) {
      const targetEmail = action.payload.emailId || data.emailId;
      try {
        sessionStorage.setItem('nexcode_pending_verify_email', targetEmail);
      } catch {
        // Ignore storage errors
      }
      toast.info(
        action.payload.message || 'Please verify your email to continue.',
      );
      navigate('/verify-email', {
        state: { emailId: targetEmail, justSent: true },
      });
    }
  };

  return (
    <AuthLayout
      defaultMode="bfs"
      showcaseEyebrow="NEXCODE WORKSPACE"
      showcaseHeadline="Think in patterns. Ship optimal code."
      showcaseSubtitle="Pick up right where your last C++, Java, or JavaScript session left off."
    >
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
          Account Access
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold leading-[1.15] tracking-tight text-[var(--lp-text)] sm:text-[26px]">
          Log in to Nexcode
        </h1>
        <p className="mt-1.5 text-[14px] leading-[1.5] text-[var(--lp-text-muted)]">
          Sign in to pick up where you left off.
        </p>
      </div>

      <OAuthButtons disabled={loading} />

      {isSessionExpired && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--lp-text-secondary)]"
        >
          <Clock
            size={16}
            weight="duotone"
            className="mt-0.5 shrink-0 text-[var(--lp-accent)]"
            aria-hidden="true"
          />
          <span>
            Your session expired for security. Sign in again to continue where
            you left off.
          </span>
        </div>
      )}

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
          fallbackMessage="Unable to log in. Check your email and password and try again."
        />

        <AuthField
          id="login-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
          disabled={loading}
          error={errors.emailId?.message}
          registerProps={register('emailId')}
        />

        <PasswordField
          id="login-password"
          label="Password"
          labelRight={
            <NavLink
              to="/forgot-password"
              className="text-xs font-medium text-[var(--lp-accent)] underline-offset-4 transition-opacity duration-150 ease-out hover:underline"
            >
              Forgot password?
            </NavLink>
          }
          placeholder="Enter your password"
          autoComplete="current-password"
          disabled={loading}
          error={errors.password?.message}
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
                <span>Logging in...</span>
              </>
            ) : (
              'Log in'
            )}
          </Button>
        </div>
      </form>

      <p className="mt-4 text-center text-sm text-[var(--lp-text-muted)]">
        New to Nexcode?{' '}
        <NavLink
          to="/signup"
          className="font-medium text-[var(--lp-accent)] underline-offset-4 transition-opacity duration-150 ease-out hover:underline"
        >
          Create an account
        </NavLink>
      </p>
    </AuthLayout>
  );
}

export default Login;
