import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import {
  Camera,
  CircleNotch,
  GithubLogo,
  LinkedinLogo,
  Lock,
  Trash,
} from '@phosphor-icons/react';
import { updateUserAvatar, updateUserProfile } from '../../authSlice';
import axiosClient from '../../utils/axiosClient';
import Skeleton from '../landing/Skeleton';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function getInitials(user) {
  const first = String(user?.firstName || '').trim();
  const last = String(user?.lastName || '').trim();
  if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
  if (first) return first[0].toUpperCase();
  return 'N';
}

const inputBaseClass =
  'w-full rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 py-2.5 font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] transition-colors focus:border-[var(--lp-accent)] focus:outline-none';

export default function SettingsProfileTab({ user }) {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [hydrating, setHydrating] = useState(
    !user?.avatarUrl ||
      (user?.bio === undefined &&
        user?.githubUrl === undefined &&
        user?.linkedinUrl === undefined),
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [failedUrl, setFailedUrl] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      age: user?.age ?? '',
      bio: user?.bio || '',
      githubUrl: user?.githubUrl || '',
      linkedinUrl: user?.linkedinUrl || '',
    },
  });

  const bioValue = useWatch({ control, name: 'bio' }) || '';

  useEffect(() => {
    if (!hydrating) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/user/profile');
        if (cancelled) return;
        const u = data?.user;
        if (u) {
          dispatch(updateUserProfile(u));
          reset({
            firstName: u.firstName || '',
            lastName: u.lastName || '',
            age: u.age ?? '',
            bio: u.bio || '',
            githubUrl: u.githubUrl || '',
            linkedinUrl: u.linkedinUrl || '',
          });
        }
      } catch {
        // Fallback to existing Redux user fields silently
      } finally {
        if (!cancelled) setHydrating(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrating, dispatch, reset]);

  const showImage = Boolean(user?.avatarUrl) && failedUrl !== user?.avatarUrl;
  const initials = getInitials(user);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Profile photo must be 5 MB or smaller.');
      return;
    }

    setUploadingAvatar(true);
    const toastId = toast.loading('Uploading profile photo...');

    try {
      const sigRes = await axiosClient.get('/user/avatar/signature');
      const {
        signature,
        timestamp,
        public_id,
        api_key,
        upload_url,
        folder,
      } = sigRes.data;

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', api_key);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);
      if (folder) formData.append('folder', folder);
      if (public_id) formData.append('public_id', public_id);
      formData.append('overwrite', 'true');
      formData.append('invalidate', 'true');

      const cloudRes = await fetch(upload_url, {
        method: 'POST',
        body: formData,
      });
      const cloudData = await cloudRes.json();
      if (!cloudRes.ok || !cloudData?.secure_url) {
        throw new Error(
          cloudData?.error?.message || 'Cloudinary upload failed.',
        );
      }

      const saveRes = await axiosClient.patch('/user/avatar', {
        secureUrl: cloudData.secure_url,
        publicId: cloudData.public_id,
      });

      const nextUrl =
        saveRes?.data?.avatarUrl ||
        saveRes?.data?.user?.avatarUrl ||
        cloudData.secure_url;

      setFailedUrl(null);
      dispatch(updateUserAvatar(nextUrl));
      toast.success('Profile photo updated', { id: toastId });
    } catch (err) {
      console.error('Avatar upload error:', err);
      toast.error(
        err.response?.data?.message ||
          err.message ||
          'Failed to upload profile photo.',
        { id: toastId },
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (removingAvatar || uploadingAvatar) return;
    setRemovingAvatar(true);
    const toastId = toast.loading('Removing profile photo...');

    try {
      await axiosClient.delete('/user/avatar');
      dispatch(updateUserAvatar(null));
      toast.success('Profile photo removed', { id: toastId });
    } catch (err) {
      console.error('Remove avatar error:', err);
      toast.error(
        err.response?.data?.message || 'Unable to remove profile photo.',
        { id: toastId },
      );
    } finally {
      setRemovingAvatar(false);
    }
  };

  const onSaveProfile = async (values) => {
    const toastId = toast.loading('Saving profile...');
    try {
      const payload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        age: values.age === '' ? '' : Number(values.age),
        bio: values.bio.trim(),
        githubUrl: values.githubUrl.trim(),
        linkedinUrl: values.linkedinUrl.trim(),
      };

      const { data } = await axiosClient.patch('/user/profile', payload);
      const updatedUser = data?.user || payload;
      dispatch(updateUserProfile(updatedUser));
      reset({
        firstName: updatedUser.firstName || '',
        lastName: updatedUser.lastName || '',
        age: updatedUser.age ?? '',
        bio: updatedUser.bio || '',
        githubUrl: updatedUser.githubUrl || '',
        linkedinUrl: updatedUser.linkedinUrl || '',
      });
      toast.success(data?.message || 'Profile updated', { id: toastId });
    } catch (err) {
      console.error('Profile update error:', err);
      toast.error(
        err.response?.data?.message || 'Failed to update profile.',
        { id: toastId },
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Profile Photo Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
          Profile Photo
        </h2>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          JPG, PNG, or WebP up to 5 MB. Updates your navbar and profile avatar.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload profile photo"
          />

          {showImage ? (
            <img
              src={user.avatarUrl}
              alt={user?.firstName || 'Profile'}
              onError={() => setFailedUrl(user.avatarUrl)}
              className="h-16 w-16 shrink-0 rounded-full border border-[var(--lp-border-hover)] object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--lp-border-hover)] bg-[var(--lp-surface-elevated)] font-display text-xl font-semibold text-[var(--lp-text)]"
            >
              {initials}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={uploadingAvatar || removingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <CircleNotch size={15} weight="bold" className="animate-spin" aria-hidden="true" />
              ) : (
                <Camera size={15} weight="duotone" aria-hidden="true" />
              )}
              <span>{uploadingAvatar ? 'Uploading...' : 'Change photo'}</span>
            </button>

            {user?.avatarUrl && (
              <button
                type="button"
                disabled={removingAvatar || uploadingAvatar}
                onClick={handleRemoveAvatar}
                style={{ color: 'var(--lp-danger)' }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium transition-colors hover:bg-[color-mix(in_srgb,var(--lp-danger)_10%,transparent)] disabled:opacity-50"
              >
                <Trash size={15} weight="duotone" aria-hidden="true" />
                <span>{removingAvatar ? 'Removing...' : 'Remove'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Personal & Developer Info Card */}
      <section className="settings-card rounded-[14px] p-5 sm:p-6">
        <h2 className="font-display text-[17px] font-semibold text-[var(--lp-text)]">
          Personal Information
        </h2>
        <p className="mt-0.5 font-sans text-xs text-[var(--lp-text-secondary)]">
          Manage your display name, bio, and developer links.
        </p>

        {hydrating ? (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 rounded-[9px]" />
              <Skeleton className="h-10 rounded-[9px]" />
            </div>
            <Skeleton className="h-10 rounded-[9px]" />
            <Skeleton className="h-24 rounded-[9px]" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSaveProfile)}
            className="mt-5 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-first-name"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  First Name
                </label>
                <input
                  id="settings-first-name"
                  type="text"
                  {...register('firstName', {
                    required: 'First name is required',
                    minLength: {
                      value: 3,
                      message: 'Must be at least 3 characters',
                    },
                    maxLength: {
                      value: 30,
                      message: 'Must be 30 characters or fewer',
                    },
                  })}
                  className={inputBaseClass}
                />
                {errors.firstName && (
                  <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="settings-last-name"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Last Name
                </label>
                <input
                  id="settings-last-name"
                  type="text"
                  placeholder="Optional"
                  {...register('lastName', {
                    maxLength: {
                      value: 30,
                      message: 'Must be 30 characters or fewer',
                    },
                  })}
                  className={inputBaseClass}
                />
                {errors.lastName && (
                  <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="settings-email"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Email Address
                </label>
                <div className="flex h-10 cursor-not-allowed items-center gap-2.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 opacity-65">
                  <Lock
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-[var(--lp-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="settings-email"
                    type="email"
                    disabled
                    value={user?.emailId || ''}
                    className="w-full min-w-0 cursor-not-allowed bg-transparent font-sans text-sm text-[var(--lp-text)] focus:outline-none"
                  />
                </div>
                <p className="mt-1 font-sans text-[11px] text-[var(--lp-text-muted)]">
                  Email cannot be changed
                </p>
              </div>

              <div>
                <label
                  htmlFor="settings-age"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Age
                </label>
                <input
                  id="settings-age"
                  type="number"
                  placeholder="Optional"
                  {...register('age', {
                    validate: (val) => {
                      if (val === '' || val === null || val === undefined) {
                        return true;
                      }
                      const num = Number(val);
                      if (Number.isNaN(num) || num < 6 || num > 80) {
                        return 'Age must be 6–80';
                      }
                      return true;
                    },
                  })}
                  className={`${inputBaseClass} font-mono tabular-nums`}
                />
                {errors.age && (
                  <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                    {errors.age.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="settings-bio"
                  className="font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  Bio
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
                  {bioValue.length} / 160
                </span>
              </div>
              <textarea
                id="settings-bio"
                rows={3}
                maxLength={160}
                placeholder="Tell others what you're practicing or building..."
                {...register('bio', {
                  maxLength: {
                    value: 160,
                    message: 'Bio must be 160 characters or fewer',
                  },
                })}
                className={`${inputBaseClass} resize-y`}
              />
              {errors.bio && (
                <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                  {errors.bio.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-github"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  GitHub URL
                </label>
                <div className="flex h-10 items-center gap-2.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 transition-colors focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20">
                  <GithubLogo
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-[var(--lp-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="settings-github"
                    type="url"
                    placeholder="https://github.com/username"
                    {...register('githubUrl', {
                      validate: (val) => {
                        const trimmed = String(val || '').trim();
                        if (!trimmed) return true;
                        return (
                          trimmed.startsWith('https://') ||
                          'Must start with https://'
                        );
                      },
                    })}
                    className="w-full min-w-0 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
                  />
                </div>
                {errors.githubUrl && (
                  <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                    {errors.githubUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="settings-linkedin"
                  className="mb-1.5 block font-sans text-xs font-medium text-[var(--lp-text-secondary)]"
                >
                  LinkedIn URL
                </label>
                <div className="flex h-10 items-center gap-2.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 transition-colors focus-within:border-[var(--lp-accent)] focus-within:ring-2 focus-within:ring-[var(--lp-accent)]/20">
                  <LinkedinLogo
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-[var(--lp-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="settings-linkedin"
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    {...register('linkedinUrl', {
                      validate: (val) => {
                        const trimmed = String(val || '').trim();
                        if (!trimmed) return true;
                        return (
                          trimmed.startsWith('https://') ||
                          'Must start with https://'
                        );
                      },
                    })}
                    className="w-full min-w-0 bg-transparent font-sans text-sm text-[var(--lp-text)] placeholder:text-[var(--lp-text-muted)] focus:outline-none"
                  />
                </div>
                {errors.linkedinUrl && (
                  <p className="mt-1 font-sans text-xs text-[var(--lp-danger)]">
                    {errors.linkedinUrl.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--lp-border)] pt-4">
              <button
                type="submit"
                disabled={!isDirty || isSubmitting}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting && (
                  <CircleNotch size={15} weight="bold" className="animate-spin" aria-hidden="true" />
                )}
                <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
