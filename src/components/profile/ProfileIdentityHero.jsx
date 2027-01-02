import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import {
  ArrowUpRight,
  Camera,
  CheckCircle,
  CircleNotch,
  Flame,
  GearSix,
  GithubLogo,
  LinkedinLogo,
  ShieldCheck,
  Trophy,
} from '@phosphor-icons/react';
import { updateUserAvatar } from '../../authSlice';
import axiosClient from '../../utils/axiosClient';
import VerifiedBadge from '../VerifiedBadge';

function isSafeHttpUrl(url) {
  const s = String(url || '').trim();
  return s.startsWith('http://') || s.startsWith('https://');
}

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

function getInitials(user) {
  const first = String(user?.firstName || '').trim();
  const last = String(user?.lastName || '').trim();
  if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
  if (first) return first[0].toUpperCase();
  return 'N';
}

function formatMemberSince(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default function ProfileIdentityHero({
  user,
  overview,
  heatmap,
  onAvatarUpdated,
}) {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [failedUrl, setFailedUrl] = useState(null);

  const initials = getInitials(user);
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Developer';
  const memberSince = formatMemberSince(user?.createdAt);
  const showImage = Boolean(user?.avatarUrl) && failedUrl !== user?.avatarUrl;

  const currentStreak = Number(heatmap?.currentStreak) || 0;
  const longestStreak = Number(heatmap?.longestStreak) || 0;
  const acceptanceRate = Number(overview?.acceptanceRate) || 0;
  const acceptedRuns = Number(overview?.acceptedSubmissions) || 0;
  const totalRuns = Number(overview?.totalSubmissions) || 0;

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
      // 1. Get Cloudinary signature from backend
      const sigRes = await axiosClient.get('/user/avatar/signature');
      const {
        signature,
        timestamp,
        public_id,
        api_key,
        upload_url,
        folder,
      } = sigRes.data;

      // 2. Upload directly to Cloudinary via fetch (no credentials/CORS conflict)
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

      // 3. Persist avatar URL in backend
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
      onAvatarUpdated?.(nextUrl);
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

  const hasSocialLinks =
    isSafeHttpUrl(user?.githubUrl) || isSafeHttpUrl(user?.linkedinUrl);

  return (
    <section className="profile-card rounded-[14px] p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch lg:justify-between">
        {/* Left: Avatar + 3-Row Identity Block */}
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative h-[72px] w-[72px] shrink-0">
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
                alt={fullName}
                onError={() => setFailedUrl(user.avatarUrl)}
                className="h-[72px] w-[72px] rounded-full border border-[var(--lp-border-hover)] object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[var(--lp-border-hover)] bg-[var(--lp-surface-elevated)] font-display text-[24px] font-semibold text-[var(--lp-text)]"
              >
                {initials}
              </div>
            )}

            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile photo"
              title="Upload photo (JPG, PNG, WebP up to 5 MB)"
              className="absolute -right-0.5 -bottom-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-sm transition-colors hover:border-[var(--lp-accent)] hover:text-[var(--lp-accent)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <CircleNotch size={15} weight="bold" className="animate-spin" aria-hidden="true" />
              ) : (
                <Camera size={15} weight="duotone" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="min-w-0 flex-1">
            {/* Row 1: Identity */}
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-[var(--lp-text)]">
                {fullName}
              </h1>

              {user?.isPro && (
                <>
                  <VerifiedBadge size={19} />
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-2.5 py-0.5 font-sans text-[11px] font-medium text-[#38bdf8]">
                    <span>Pro</span>
                    {user?.proExpiresAt && (
                      <span className="font-mono text-[10.5px] opacity-85">
                        · until{' '}
                        {new Date(user.proExpiresAt).toLocaleDateString(
                          'en-US',
                          { month: 'short', day: 'numeric', year: 'numeric' },
                        )}
                      </span>
                    )}
                  </span>
                </>
              )}

              {user?.role === 'admin' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-2.5 py-0.5 font-sans text-[11px] font-medium text-[var(--lp-accent)]">
                  <ShieldCheck size={13} weight="duotone" aria-hidden="true" />
                  <span>Admin</span>
                </span>
              )}
            </div>

            {/* Row 2: Bio */}
            {user?.bio && (
              <p className="mt-1.5 max-w-xl font-sans text-sm leading-relaxed text-[var(--lp-text-secondary)]">
                {user.bio}
              </p>
            )}

            {/* Row 3: Unified Meta & Social Links */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-xs text-[var(--lp-text-muted)]">
              {user?.emailId && (
                <span className="truncate">{user.emailId}</span>
              )}

              {memberSince && (
                <>
                  {user?.emailId && <span aria-hidden="true">&middot;</span>}
                  <span>Joined {memberSince}</span>
                </>
              )}

              {hasSocialLinks && (
                <>
                  {(user?.emailId || memberSince) && (
                    <span
                      aria-hidden="true"
                      className="hidden h-3.5 w-px bg-[var(--lp-border)] sm:block"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {isSafeHttpUrl(user?.githubUrl) && (
                      <a
                        href={user.githubUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 py-1 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                      >
                        <GithubLogo size={14} weight="duotone" aria-hidden="true" />
                        <span>GitHub</span>
                        <ArrowUpRight
                          size={12}
                          weight="bold"
                          className="text-[var(--lp-text-muted)]"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                    {isSafeHttpUrl(user?.linkedinUrl) && (
                      <a
                        href={user.linkedinUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 py-1 font-sans text-xs font-medium text-[var(--lp-text)] transition-colors hover:border-[var(--lp-border-hover)]"
                      >
                        <LinkedinLogo size={14} weight="duotone" aria-hidden="true" />
                        <span>LinkedIn</span>
                        <ArrowUpRight
                          size={12}
                          weight="bold"
                          className="text-[var(--lp-text-muted)]"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Edit Settings (top-right) + 3 Stat Tiles (bottom-right) */}
        <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 lg:items-end">
          <Link
            to="/settings"
            className="group inline-flex h-8 w-fit items-center gap-1.5 self-start rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)] lg:self-end"
          >
            <GearSix
              size={14}
              weight="duotone"
              className="transition-transform duration-200 motion-safe:group-hover:rotate-45"
              aria-hidden="true"
            />
            <span>Edit Settings</span>
          </Link>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[440px]">
          <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[11.5px] font-medium text-[var(--lp-text-secondary)]">
                Current Streak
              </span>
              <Flame
                size={17}
                weight="duotone"
                style={{
                  color:
                    currentStreak > 0
                      ? 'var(--lp-warning)'
                      : 'var(--lp-text-muted)',
                }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-1.5 font-mono text-[20px] font-semibold tabular-nums text-[var(--lp-text)]">
              {currentStreak}{' '}
              <span className="font-sans text-xs font-normal text-[var(--lp-text-muted)]">
                {currentStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[11.5px] font-medium text-[var(--lp-text-secondary)]">
                Longest Streak
              </span>
              <Trophy
                size={17}
                weight="duotone"
                className="text-[var(--lp-accent)]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-1.5 font-mono text-[20px] font-semibold tabular-nums text-[var(--lp-text)]">
              {longestStreak}{' '}
              <span className="font-sans text-xs font-normal text-[var(--lp-text-muted)]">
                {longestStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-sans text-[11.5px] font-medium text-[var(--lp-text-secondary)]">
                Acceptance Rate
              </span>
              <CheckCircle
                size={17}
                weight="duotone"
                className="text-[var(--lp-success)]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-[20px] font-semibold tabular-nums text-[var(--lp-text)]">
                {acceptanceRate.toFixed(1)}%
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
                {acceptedRuns}/{totalRuns}
              </span>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
