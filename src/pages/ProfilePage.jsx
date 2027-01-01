import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowCounterClockwise, WarningCircle } from '@phosphor-icons/react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser, updateUserAvatar } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Skeleton from '../components/landing/Skeleton';
import ProfileActivityFeed from '../components/profile/ProfileActivityFeed';
import ProfileAnalyticsBento from '../components/profile/ProfileAnalyticsBento';
import ProfileIdentityHero from '../components/profile/ProfileIdentityHero';
import ProfileMasteryRow from '../components/profile/ProfileMasteryRow';
import SubmissionHeatmap from '../components/profile/SubmissionHeatmap';
import useTheme from '../hooks/useTheme';
import axiosClient from '../utils/axiosClient';
import '../components/profile/profileTheme.css';

export default function ProfilePage() {
  useTheme();
  const dispatch = useDispatch();
  const { user: authUser } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState(null);
  const [historySubmissions, setHistorySubmissions] = useState([]);
  const [historyCursor, setHistoryCursor] = useState(null);
  const [historyHasMore, setHistoryHasMore] = useState(false);
  const [loadingMoreHistory, setLoadingMoreHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [profileRes, historyRes] = await Promise.all([
        axiosClient.get('/user/profile'),
        axiosClient.get('/submission/history', { params: { limit: 10 } }),
      ]);
      setProfile(profileRes.data);
      setHistorySubmissions(historyRes.data?.submissions || []);
      setHistoryCursor(historyRes.data?.pagination?.nextCursor || null);
      setHistoryHasMore(Boolean(historyRes.data?.pagination?.hasMore));
      if (profileRes.data?.user?.avatarUrl !== undefined) {
        dispatch(updateUserAvatar(profileRes.data.user.avatarUrl || null));
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setError(
        err.response?.data?.message || 'Unable to load your profile data.',
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [profileRes, historyRes] = await Promise.all([
          axiosClient.get('/user/profile'),
          axiosClient.get('/submission/history', { params: { limit: 10 } }),
        ]);
        if (cancelled) return;
        setProfile(profileRes.data);
        setHistorySubmissions(historyRes.data?.submissions || []);
        setHistoryCursor(historyRes.data?.pagination?.nextCursor || null);
        setHistoryHasMore(Boolean(historyRes.data?.pagination?.hasMore));
        setError(null);
        if (profileRes.data?.user?.avatarUrl !== undefined) {
          dispatch(updateUserAvatar(profileRes.data.user.avatarUrl || null));
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Unable to load your profile data.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  const handleLoadMoreHistory = useCallback(async () => {
    if (loadingMoreHistory || !historyHasMore || !historyCursor) return;
    setLoadingMoreHistory(true);
    try {
      const { data } = await axiosClient.get('/submission/history', {
        params: { limit: 10, cursor: historyCursor },
      });
      const incoming = data?.submissions || [];
      setHistorySubmissions((prev) => {
        const seen = new Set(prev.map((item) => item._id));
        const unique = incoming.filter((item) => !seen.has(item._id));
        return [...prev, ...unique];
      });
      setHistoryCursor(data?.pagination?.nextCursor || null);
      setHistoryHasMore(Boolean(data?.pagination?.hasMore));
    } catch (err) {
      console.error('Failed to load more activity:', err);
    } finally {
      setLoadingMoreHistory(false);
    }
  }, [loadingMoreHistory, historyHasMore, historyCursor]);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const handleAvatarUpdated = (nextUrl) => {
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            user: { ...prev.user, avatarUrl: nextUrl },
          }
        : prev,
    );
  };

  const mergedUser = {
    ...authUser,
    ...profile?.user,
    avatarUrl: authUser?.avatarUrl ?? profile?.user?.avatarUrl ?? null,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-profile-page relative min-h-screen bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Top Atmospheric Aura + Fading 48px Masked Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden"
        >
          <div className="profile-hero-aura absolute inset-0" />
          <div className="profile-hero-grid absolute inset-0" />
        </div>

        <AppNavbar
          user={mergedUser}
          onLogout={handleLogout}
          backTo="/problems"
          backLabel="Problems"
          breadcrumb="Profile"
        />

        <main className="relative z-10 mx-auto max-w-[1160px] px-4 py-8 sm:px-6 sm:py-10">
          {loading ? (
            <div
              aria-busy="true"
              aria-label="Loading profile dashboard"
              className="space-y-5"
            >
              <div className="profile-card rounded-[14px] p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-[72px] w-[72px] rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-40" />
                      <Skeleton className="h-4 w-52" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 sm:w-[420px]">
                    <Skeleton className="h-[74px] rounded-[10px]" />
                    <Skeleton className="h-[74px] rounded-[10px]" />
                    <Skeleton className="h-[74px] rounded-[10px]" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="profile-card rounded-[14px] p-5 sm:p-6 lg:col-span-5">
                  <Skeleton className="h-5 w-36" />
                  <div className="mt-6 flex items-center gap-6">
                    <Skeleton className="h-[132px] w-[132px] shrink-0 rounded-full" />
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-3.5 w-full" />
                      <Skeleton className="h-3.5 w-full" />
                      <Skeleton className="h-3.5 w-full" />
                    </div>
                  </div>
                </div>
                <div className="profile-card rounded-[14px] p-5 sm:p-6 lg:col-span-7">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="mt-5 h-[200px] w-full rounded-[10px]" />
                </div>
              </div>

              <div className="profile-card rounded-[14px] p-5 sm:p-6">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="mt-4 h-[132px] w-full rounded-[10px]" />
              </div>
            </div>
          ) : error ? (
            <div className="mx-auto max-w-[460px] py-12">
              <div
                role="alert"
                className="profile-card rounded-[14px] p-8 text-center"
              >
                <div
                  className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border"
                  style={{
                    backgroundColor:
                      'color-mix(in srgb, var(--lp-danger) 10%, var(--lp-surface-input))',
                    borderColor:
                      'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
                    color: 'var(--lp-danger)',
                  }}
                >
                  <WarningCircle size={20} weight="duotone" aria-hidden="true" />
                </div>
                <h1 className="mt-4 font-display text-[18px] font-semibold text-[var(--lp-text)]">
                  Unable to load profile
                </h1>
                <p className="mt-1.5 font-sans text-sm text-[var(--lp-text-secondary)]">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={loadProfile}
                  className="mt-5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-4 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                >
                  <ArrowCounterClockwise size={14} weight="duotone" aria-hidden="true" />
                  <span>Try again</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <ProfileIdentityHero
                user={mergedUser}
                overview={profile?.overview}
                heatmap={profile?.heatmap}
                onAvatarUpdated={handleAvatarUpdated}
              />

              <ProfileAnalyticsBento
                difficultyStats={profile?.difficultyStats}
                overview={profile?.overview}
                activity30Days={profile?.activity30Days}
              />

              <ProfileMasteryRow
                topicStats={profile?.topicStats}
                languageStats={profile?.languageStats}
              />

              <SubmissionHeatmap
                heatmap={profile?.heatmap}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />

              <ProfileActivityFeed
                recentSubmissions={historySubmissions}
                solvedProblems={profile?.solvedProblems}
                selectedDate={selectedDate}
                onClearDate={() => setSelectedDate(null)}
                hasMore={historyHasMore}
                loadingMore={loadingMoreHistory}
                onLoadMore={handleLoadMoreHistory}
              />
            </div>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
