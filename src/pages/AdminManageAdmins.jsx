import { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  CircleNotch,
  Clock,
  Eye,
  EyeSlash,
  ShieldCheck,
  UserPlus,
  UsersThree,
  WarningCircle,
} from '@phosphor-icons/react';
import AdminShell from '../components/admin/AdminShell';
import axiosClient from '../utils/axiosClient';

const createAdminSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().optional(),
  emailId: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[a-z]/, 'Include at least one lowercase letter')
    .regex(/[0-9]/, 'Include at least one number')
    .regex(/[^A-Za-z0-9]/, 'Include at least one symbol'),
});

const inputClass =
  'h-10 w-full rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors focus:border-[var(--lp-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-accent)]/20';

const flexPasswordWrapperClass =
  'flex h-10 items-center gap-2 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 transition-colors focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20';

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function formatAdminJoinedDate(createdAt) {
  if (!createdAt) return 'Founding admin';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Founding admin';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function formatProviderLabel(provider) {
  if (provider === 'google') return 'Google';
  if (provider === 'github') return 'GitHub';
  return 'Local';
}

function getInitials(firstName = '', lastName = '') {
  const first = firstName.trim()[0] || '';
  const last = lastName.trim()[0] || '';
  return (first + last || 'A').toUpperCase();
}

export default function AdminManageAdmins() {
  const currentUser = useSelector((state) => state.auth.user);

  const [admins, setAdmins] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      emailId: '',
      password: '',
    },
  });

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' });
  const strength = getPasswordStrength(passwordValue);

  const fetchAdmins = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const { data } = await axiosClient.get('/user/admin/list');
      setAdmins(Array.isArray(data?.admins) ? data.admins : []);
    } catch (err) {
      setListError(
        err.response?.data?.message || 'Could not load current administrators.',
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/user/admin/list');
        if (cancelled) return;
        setAdmins(Array.isArray(data?.admins) ? data.admins : []);
        setListError('');
      } catch (err) {
        if (cancelled) return;
        setListError(
          err.response?.data?.message ||
            'Could not load current administrators.',
        );
      } finally {
        if (!cancelled) {
          setLoadingList(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      const payload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName?.trim() || '',
        emailId: values.emailId.trim(),
        password: values.password,
      };
      const { data } = await axiosClient.post('/user/admin/register', payload);
      toast.success(data?.message || 'Admin account created successfully.');
      reset();
      setShowPassword(false);

      if (data?.admin) {
        setAdmins((prev) => {
          const filtered = prev.filter((item) => item._id !== data.admin._id);
          return [data.admin, ...filtered];
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to create admin account.';
      setSubmitError(message);
      toast.error(message);
    }
  };

  return (
    <AdminShell
      backTo="/admin"
      backLabel="Admin Panel"
      breadcrumb="Manage Admins"
    >
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
            Team &amp; Access
          </p>
          <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[30px]">
            Manage Admins
          </h1>
          <p className="mt-1.5 font-sans text-[14.5px] leading-[1.55] text-[var(--lp-text-secondary)]">
            Provision administrator accounts and review who has full platform access.
          </p>
        </div>
      </div>

      {/* Responsive 2-column grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Panel — Create New Admin */}
        <section className="admin-card rounded-[12px] p-5 sm:p-6 lg:col-span-5">
          <div className="mb-5 flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--lp-accent) 12%, var(--lp-surface-input))',
                borderColor:
                  'color-mix(in srgb, var(--lp-accent) 28%, transparent)',
                color: 'var(--lp-accent)',
              }}
            >
              <UserPlus size={20} weight="duotone" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[var(--lp-text)]">
                Add New Admin
              </h2>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[var(--lp-text-secondary)]">
                Grant full platform administration access. Admin-created accounts are verified immediately.
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-[9px] border border-[var(--lp-danger)]/35 bg-[var(--lp-danger)]/10 px-3.5 py-2.5 text-xs text-[var(--lp-danger)]"
            >
              <WarningCircle
                size={16}
                weight="duotone"
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-first-name"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  First Name <span className="text-[var(--lp-danger)]">*</span>
                </label>
                <input
                  id="admin-first-name"
                  type="text"
                  placeholder="Aarav"
                  autoComplete="given-name"
                  {...register('firstName')}
                  className={inputClass}
                />
                {errors.firstName && (
                  <p className="mt-1 font-sans text-[11px] text-[var(--lp-danger)]">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-last-name"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Last Name
                </label>
                <input
                  id="admin-last-name"
                  type="text"
                  placeholder="Sharma"
                  autoComplete="family-name"
                  {...register('lastName')}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
              >
                Email Address <span className="text-[var(--lp-danger)]">*</span>
              </label>
              <input
                id="admin-email"
                type="email"
                placeholder="admin@nexcode.dev"
                autoComplete="email"
                {...register('emailId')}
                className={inputClass}
              />
              {errors.emailId && (
                <p className="mt-1 font-sans text-[11px] text-[var(--lp-danger)]">
                  {errors.emailId.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-temp-password"
                className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
              >
                Temporary Password <span className="text-[var(--lp-danger)]">*</span>
              </label>
              <div className={flexPasswordWrapperClass}>
                <input
                  id="admin-temp-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  {...register('password')}
                  className="h-full min-w-0 flex-1 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="shrink-0 cursor-pointer text-[var(--lp-text-muted)] transition-colors hover:text-[var(--lp-text)]"
                >
                  {showPassword ? (
                    <EyeSlash size={16} weight="duotone" aria-hidden="true" />
                  ) : (
                    <Eye size={16} weight="duotone" aria-hidden="true" />
                  )}
                </button>
              </div>

              {passwordValue ? (
                <div className="mt-2 space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((level) => {
                      const active = strength >= level;
                      const barColor =
                        strength === 1
                          ? 'bg-[var(--lp-danger)]'
                          : strength === 2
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
                  <p className="font-sans text-[11px] text-[var(--lp-text-muted)]">
                    Strength:{' '}
                    {strength <= 1 ? 'Weak' : strength === 2 ? 'Fair' : 'Strong'}
                  </p>
                </div>
              ) : null}

              <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-[var(--lp-text-muted)]">
                Min 8 chars with uppercase, lowercase, number, and symbol.
              </p>

              {errors.password && (
                <p className="mt-1 font-sans text-[11px] text-[var(--lp-danger)]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[var(--lp-accent)] px-4 font-sans text-sm font-medium text-[var(--lp-accent-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <CircleNotch
                    size={16}
                    weight="bold"
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  <span>Creating Admin...</span>
                </>
              ) : (
                <>
                  <UserPlus size={16} weight="duotone" aria-hidden="true" />
                  <span>Create Admin</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right Panel — Current Admins Directory */}
        <section className="admin-card rounded-[12px] p-5 sm:p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--lp-border)] pb-4">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border"
                style={{
                  backgroundColor:
                    'color-mix(in srgb, var(--lp-accent) 12%, var(--lp-surface-input))',
                  borderColor:
                    'color-mix(in srgb, var(--lp-accent) 28%, transparent)',
                  color: 'var(--lp-accent)',
                }}
              >
                <UsersThree size={18} weight="duotone" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[var(--lp-text)]">
                  Current Admins
                </h2>
              </div>
              {!loadingList && !listError && (
                <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--lp-text-secondary)]">
                  {admins.length} {admins.length === 1 ? 'admin' : 'admins'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={fetchAdmins}
              disabled={loadingList}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowCounterClockwise
                size={14}
                weight="duotone"
                className={loadingList ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>

          {loadingList ? (
            <div className="space-y-3" aria-label="Loading administrators">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="nx-skeleton h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <div className="nx-skeleton h-3.5 w-32 rounded" />
                      <div className="nx-skeleton h-3 w-44 rounded" />
                    </div>
                  </div>
                  <div className="nx-skeleton h-4 w-20 rounded" />
                </div>
              ))}
            </div>
          ) : listError ? (
            <div className="flex flex-col items-start gap-3 rounded-[10px] border border-[var(--lp-danger)]/35 bg-[var(--lp-danger)]/10 p-4 text-xs text-[var(--lp-danger)]">
              <div className="flex items-center gap-2">
                <WarningCircle size={16} weight="duotone" aria-hidden="true" />
                <span>{listError}</span>
              </div>
              <button
                type="button"
                onClick={fetchAdmins}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-danger)]/35 bg-[var(--lp-surface)] px-3 py-1.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
              >
                <ArrowCounterClockwise size={13} weight="duotone" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : admins.length === 0 ? (
            <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-6 text-center font-sans text-sm text-[var(--lp-text-secondary)]">
              No administrator accounts found.
            </div>
          ) : (
            <div className="space-y-2.5">
              {admins.map((admin) => {
                const isSelf = currentUser?._id && admin._id === currentUser._id;
                const fullName = [admin.firstName, admin.lastName]
                  .filter(Boolean)
                  .join(' ');
                const providers = Array.isArray(admin.authProviders) && admin.authProviders.length > 0
                  ? admin.authProviders
                  : ['local'];
                const joinedLabel = formatAdminJoinedDate(admin.createdAt);

                return (
                  <div
                    key={admin._id}
                    className="flex flex-col gap-3 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-3.5 transition-colors hover:border-[var(--lp-border-hover)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] font-display text-xs font-semibold text-[var(--lp-accent)]">
                        {getInitials(admin.firstName, admin.lastName)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-sans text-sm font-medium text-[var(--lp-text)]">
                            {fullName || 'Administrator'}
                          </span>
                          {isSelf && (
                            <span className="rounded-full border border-[var(--lp-accent)]/35 bg-[var(--lp-accent)]/12 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[var(--lp-accent)]">
                              You
                            </span>
                          )}
                          <span
                            style={{
                              backgroundColor: 'var(--nx-diff-easy-bg)',
                              borderColor: 'var(--nx-diff-easy-border)',
                              color: 'var(--nx-diff-easy-fg)',
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-sans text-[11px] font-medium leading-none"
                          >
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor: 'var(--nx-diff-easy-fg)',
                                boxShadow: '0 0 0 2px var(--nx-diff-easy-halo)',
                              }}
                            />
                            <span>Verified</span>
                          </span>
                        </div>

                        <p className="mt-0.5 truncate font-mono text-xs text-[var(--lp-text-secondary)]">
                          {admin.emailId}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {providers.map((provider) => (
                            <span
                              key={provider}
                              className="rounded-md border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--lp-text-muted)]"
                            >
                              {formatProviderLabel(provider)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-start font-mono text-[11px] text-[var(--lp-text-muted)] sm:self-center">
                      <Clock size={13} weight="duotone" aria-hidden="true" />
                      <span>{joinedLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-5 flex items-start gap-2 rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5 text-xs text-[var(--lp-text-muted)]">
            <ShieldCheck
              size={15}
              weight="duotone"
              className="mt-0.5 shrink-0 text-[var(--lp-accent)]"
              aria-hidden="true"
            />
            <span className="leading-relaxed">
              New admins receive full problem and video management privileges immediately upon creation.
            </span>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
