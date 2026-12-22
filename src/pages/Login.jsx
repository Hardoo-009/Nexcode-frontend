import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router';
import { z } from 'zod';
import { clearAuthError, loginUser } from '../authSlice';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import AuthField from '../components/auth/AuthField';
import AuthLayout from '../components/auth/AuthLayout';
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
    if (isAuthenticated) {
      navigate('/problems');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));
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
        <h1 className="mt-2 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--lp-text)] md:text-[32px]">
          Log in to Nexcode
        </h1>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--lp-text-muted)]">
          Enter your email and password to pick up where you left off.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (error) dispatch(clearAuthError());
        }}
        noValidate
        className="mt-7 space-y-5"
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
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Logging in...</span>
              </>
            ) : (
              'Log in'
            )}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--lp-text-muted)]">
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
