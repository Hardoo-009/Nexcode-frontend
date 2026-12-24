import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import {
  CircleNotch,
  Eye,
  EyeSlash,
  LinkSimple,
  ShieldWarning,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { clearAuthState, updateUserProfile } from '../../authSlice';
import axiosClient from '../../utils/axiosClient';
import { getOAuthUrl } from '../../utils/oauth';
import { GitHubMark, GoogleMark } from '../auth/OAuthButtons';

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const flexPasswordWrapperClass =
  'flex h-10 items-center gap-2 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 transition-colors focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20';

function ConnectedBadge() {
  return (
    <span
      style={{
        backgroundColor: 'var(--nx-diff-easy-bg)',
        borderColor: 'var(--nx-diff-easy-border)',
        color: 'var(--nx-diff-easy-fg)',
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-xs font-medium leading-none whitespace-nowrap"
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{
          backgroundColor: 'var(--nx-diff-easy-fg)',
          boxShadow: '0 0 0 3px var(--nx-diff-easy-halo)',
        }}
      />
      <span>Connected</span>
    </span>
  );
}

export default function SettingsSecurityTab() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const providers = Array.isArray(user?.authProviders)
    ? user.authProviders
    : ['local'];
  const hasPassword = user?.hasPassword ?? true;

  const [connectingProvider, setConnectingProvider] = useState(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = useWatch({ control, name: 'newPassword' }) || '';
  const strength = getPasswordStrength(newPasswordValue);

  useEffect(() => {
    if (!deleteModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !deletingAccount) {
        setDeleteModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [deleteModalOpen, deletingAccount]);

  const handleConnectProvider = (provider) => {
    if (connectingProvider) return;
    setConnectingProvider(provider);
    window.location.assign(getOAuthUrl(provider));
  };

  const onSavePassword = async (values) => {
    const toastId = toast.loading(
      hasPassword ? 'Updating password...' : 'Setting password...',
    );
    try {
      const payload = hasPassword
        ? {
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
          }
        : {
            newPassword: values.newPassword,
          };

      const { data } = await axiosClient.patch('/user/password', payload);
      dispatch(
        updateUserProfile({
          hasPassword: data?.hasPassword ?? true,
          ...(data?.authProviders ? { authProviders: data.authProviders } : {}),
        }),
      );
      reset();
      toast.success(
        data?.message ||
          (hasPassword
            ? 'Password updated successfully'
            : 'Password set successfully'),
        { id: toastId },
      );
    } catch (err) {
      console.error('Password update error:', err);
      toast.error(
        err.response?.data?.message || 'Failed to update password.',
        { id: toastId },
      );
    }
  };

  const canDeleteAccount =
    (!hasPassword || deletePassword.length > 0) &&
    deleteConfirmText.trim() === 'DELETE' &&
    !deletingAccount;

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    if (!canDeleteAccount) return;

    setDeletingAccount(true);
    const toastId = toast.loading('Deleting account...');

    try {
      await axiosClient.delete('/user/delete', {
        data: hasPassword ? { password: deletePassword } : {},
      });
      setDeleteModalOpen(false);
      dispatch(clearAuthState());
      toast.success('Account deleted', { id: toastId });
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Account deletion error:', err);
      toast.error(
        err.response?.data?.message || 'Unable to delete account.',
        { id: toastId },
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  const oauthProviders = [
    {
      id: 'google',
      name: 'Google',
      subtitle: 'Sign in with your Google account',
      connected: providers.includes('google'),
      icon: <GoogleMark className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'github',
      name: 'GitHub',
      subtitle: 'Sign in with your GitHub developer account',
      connected: providers.includes('github'),
      icon: (
        <GitHubMark className="h-4 w-4 shrink-0 text-[var(--lp-text)]" />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Connected Accounts Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
          Connected Accounts
        </h2>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          Manage sign-in providers linked to your Nexcode account.
        </p>

        <div className="mt-4 divide-y divide-[var(--lp-border)] overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)]">
          {oauthProviders.map((provider) => (
            <div
              key={provider.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)]">
                  {provider.icon}
                </div>
                <div className="min-w-0">
                  <div className="font-sans text-sm font-medium text-[var(--lp-text)]">
                    {provider.name}
                  </div>
                  <div className="truncate font-sans text-xs text-[var(--lp-text-secondary)]">
                    {provider.subtitle}
                  </div>
                </div>
              </div>

              {provider.connected ? (
                <ConnectedBadge />
              ) : (
                <button
                  type="button"
                  disabled={connectingProvider !== null}
                  onClick={() => handleConnectProvider(provider.id)}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {connectingProvider === provider.id ? (
                    <CircleNotch
                      size={13}
                      weight="bold"
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <LinkSimple
                      size={13}
                      weight="duotone"
                      aria-hidden="true"
                    />
                  )}
                  <span>Connect</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="mt-2.5 font-sans text-[11.5px] text-[var(--lp-text-muted)]">
          Connecting a provider links automatically when it shares your verified
          email.
        </p>
      </section>

      {/* Set / Change Password Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
          {hasPassword ? 'Change Password' : 'Set a Password'}
        </h2>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          {hasPassword
            ? 'Choose a strong password of at least 8 characters.'
            : 'Add a password so you can also sign in using your email address.'}
        </p>

        <form
          onSubmit={handleSubmit(onSavePassword)}
          className="mt-5 space-y-4"
        >
          {hasPassword && (
            <div>
              <label
                htmlFor="sec-current-password"
                className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
              >
                Current Password
              </label>
              <div className={flexPasswordWrapperClass}>
                <input
                  id="sec-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('currentPassword', {
                    required: 'Current password is required',
                  })}
                  className="w-full min-w-0 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label={showCurrent ? 'Hide password' : 'Show password'}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                >
                  {showCurrent ? (
                    <EyeSlash size={16} weight="duotone" aria-hidden="true" />
                  ) : (
                    <Eye size={16} weight="duotone" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.currentPassword && (
                <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                  {errors.currentPassword.message}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="sec-new-password"
              className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
            >
              New Password
            </label>
            <div className={flexPasswordWrapperClass}>
              <input
                id="sec-new-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters',
                  },
                })}
                className="w-full min-w-0 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                aria-label={showNew ? 'Hide password' : 'Show password'}
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
              >
                {showNew ? (
                  <EyeSlash size={16} weight="duotone" aria-hidden="true" />
                ) : (
                  <Eye size={16} weight="duotone" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* 3-Bar Strength Meter */}
            {newPasswordValue.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className="h-1 rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        strength >= bar
                          ? strength === 1
                            ? 'var(--lp-danger)'
                            : strength === 2
                              ? 'var(--lp-warning)'
                              : 'var(--lp-success)'
                          : 'var(--lp-surface-elevated)',
                    }}
                  />
                ))}
              </div>
            )}

            {errors.newPassword && (
              <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="sec-confirm-password"
              className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
            >
              Confirm New Password
            </label>
            <div className={flexPasswordWrapperClass}>
              <input
                id="sec-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('confirmPassword', {
                  required: 'Please confirm your new password',
                  validate: (val) =>
                    val === getValues('newPassword') ||
                    'Passwords do not match',
                })}
                className="w-full min-w-0 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
              >
                {showConfirm ? (
                  <EyeSlash size={16} weight="duotone" aria-hidden="true" />
                ) : (
                  <Eye size={16} weight="duotone" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div className="flex justify-end border-t border-[var(--lp-border)] pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting && (
                <CircleNotch
                  size={15}
                  weight="bold"
                  className="animate-spin"
                  aria-hidden="true"
                />
              )}
              <span>
                {isSubmitting
                  ? hasPassword
                    ? 'Updating...'
                    : 'Setting...'
                  : hasPassword
                    ? 'Update Password'
                    : 'Set Password'}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Danger Zone Card */}
      <section
        className="rounded-[14px] border bg-[var(--lp-surface)] p-5 sm:p-6"
        style={{
          borderColor: 'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface-input))',
              borderColor:
                'color-mix(in srgb, var(--lp-danger) 28%, transparent)',
              color: 'var(--lp-danger)',
            }}
          >
            <ShieldWarning size={18} weight="duotone" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
              Danger Zone
            </h2>
            <p className="mt-1 font-sans text-xs leading-relaxed text-[var(--lp-text-secondary)]">
              Permanently deleting your account removes your profile, avatar,
              and all submission history. This action cannot be undone.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setDeletePassword('');
                  setDeleteConfirmText('');
                  setDeleteModalOpen(true);
                }}
                style={{
                  backgroundColor: 'var(--lp-danger)',
                  color: '#ffffff',
                }}
                className="inline-flex h-9 cursor-pointer items-center rounded-[8px] px-4 font-sans text-xs font-semibold transition-opacity hover:opacity-90"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Portaled Delete Account Confirmation Modal */}
      {deleteModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-modal-title"
            className="nexcode-settings-page fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px] sm:p-6"
            onClick={() => {
              if (!deletingAccount) setDeleteModalOpen(false);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="settings-card w-full max-w-[440px] overflow-hidden rounded-xl p-5 text-[var(--lp-text)] shadow-2xl sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--lp-danger) 12%, var(--lp-surface-input))',
                      borderColor:
                        'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                      color: 'var(--lp-danger)',
                    }}
                  >
                    <WarningCircle size={18} weight="duotone" aria-hidden="true" />
                  </div>
                  <div>
                    <h3
                      id="delete-account-modal-title"
                      className="font-display text-[17px] font-semibold text-[var(--lp-text)]"
                    >
                      Delete your account?
                    </h3>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-[var(--lp-text-secondary)]">
                      {hasPassword ? (
                        <>
                          Enter your password and type{' '}
                          <strong className="font-mono text-[var(--lp-text)]">
                            DELETE
                          </strong>{' '}
                          to confirm permanent removal.
                        </>
                      ) : (
                        <>
                          Type{' '}
                          <strong className="font-mono text-[var(--lp-text)]">
                            DELETE
                          </strong>{' '}
                          below to permanently remove your account.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={() => setDeleteModalOpen(false)}
                  aria-label="Close modal"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                >
                  <X size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleDeleteAccount} className="mt-5 space-y-3.5">
                {hasPassword && (
                  <div>
                    <label
                      htmlFor="del-account-password"
                      className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                    >
                      Current Password
                    </label>
                    <input
                      id="del-account-password"
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:border-[var(--lp-danger)] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="del-account-confirm"
                    className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                  >
                    Type DELETE to confirm
                  </label>
                  <input
                    id="del-account-confirm"
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                    required
                    className="w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2 font-mono text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:border-[var(--lp-danger)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => setDeleteModalOpen(false)}
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!canDeleteAccount}
                    style={{
                      backgroundColor: 'var(--lp-danger)',
                      color: '#ffffff',
                    }}
                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-4 font-sans text-xs font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {deletingAccount && (
                      <CircleNotch
                        size={15}
                        weight="bold"
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {deletingAccount
                        ? 'Deleting...'
                        : 'Permanently Delete Account'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
