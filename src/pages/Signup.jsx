import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router';
import { z } from 'zod';
import { clearAuthError, registerUser } from '../authSlice';
import AuthErrorBanner from '../components/auth/AuthErrorBanner';
import AuthField from '../components/auth/AuthField';
import AuthLayout from '../components/auth/AuthLayout';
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
    if (isAuthenticated) {
      navigate('/problems');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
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
        <h1 className="mt-2 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--lp-text)] md:text-[32px]">
          Create your Nexcode account
        </h1>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--lp-text-muted)]">
          Free DSA practice with Judge0 CE execution and a context-aware AI
          tutor.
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
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--lp-text-muted)]">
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
