import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import {
  EnvelopeSimple,
  Fire,
  ShieldCheck,
} from '@phosphor-icons/react';
import { setUser } from '../../authSlice';
import axiosClient from '../../utils/axiosClient';

export default function SettingsNotificationsTab() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const serverPref = user?.emailPreferences?.streakReminders !== false;
  const [optimisticPref, setOptimisticPref] = useState(null);
  const [saving, setSaving] = useState(false);

  const streakReminders = optimisticPref ?? serverPref;

  const handleToggleStreakReminders = async () => {
    if (saving) return;
    const prevVal = streakReminders;
    const nextVal = !prevVal;

    setOptimisticPref(nextVal);
    setSaving(true);

    try {
      const { data } = await axiosClient.patch('/user/email-preferences', {
        streakReminders: nextVal,
      });
      if (data?.user) {
        dispatch(setUser(data.user));
      }
      toast.success(
        data?.message ||
          (nextVal
            ? 'Daily streak reminders enabled.'
            : 'Daily streak reminders paused.'),
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update preference.',
      );
    } finally {
      setOptimisticPref(null);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--lp-text)]">
            Email Notifications
          </h2>
          <p className="mt-1 font-sans text-[13.5px] text-[var(--lp-text-secondary)]">
            Choose which automated updates Nexcode sends to your inbox.
          </p>
        </div>

        {user?.emailId && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 font-mono text-[11px] text-[var(--lp-text-secondary)]">
            <EnvelopeSimple
              size={13}
              weight="duotone"
              className="shrink-0 text-[var(--lp-accent)]"
              aria-hidden="true"
            />
            <span className="truncate max-w-[220px]">
              Sending to {user.emailId}
            </span>
          </span>
        )}
      </div>

      {/* Card 1 — Automated Reminders (Interactive) */}
      <section className="settings-card rounded-[12px] p-5 sm:p-6">
        <div className="mb-4 border-b border-[var(--lp-border)] pb-3">
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-text-muted)]">
            Automated Reminders
          </h3>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--lp-warning) 12%, var(--lp-surface-input))',
                borderColor:
                  'color-mix(in srgb, var(--lp-warning) 28%, transparent)',
                color: 'var(--lp-warning)',
              }}
            >
              <Fire size={20} weight="duotone" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="toggle-streak-reminders"
                className="block cursor-pointer font-sans text-sm font-semibold text-[var(--lp-text)]"
              >
                Daily Streak Saver Reminders
              </label>
              <p className="mt-1 font-sans text-[13px] leading-relaxed text-[var(--lp-text-secondary)]">
                Get a reminder at 8:00 PM IST if you solved a problem yesterday and haven&apos;t logged an accepted submission yet today.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2 py-0.5 font-mono text-[11px] text-[var(--lp-text-muted)]">
                  8:00 PM IST · Max 1/day
                </span>
              </div>
            </div>
          </div>

          <button
            id="toggle-streak-reminders"
            type="button"
            role="switch"
            aria-checked={streakReminders}
            aria-label="Toggle Daily Streak Saver Reminders"
            disabled={saving}
            onClick={handleToggleStreakReminders}
            className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              streakReminders
                ? 'border-[var(--lp-accent)] bg-[var(--lp-accent)]'
                : 'border-[var(--lp-border)] bg-[var(--lp-surface-input)]'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 rounded-full shadow-sm transition-transform duration-150 ${
                streakReminders
                  ? 'translate-x-5 bg-[var(--lp-accent-fg)]'
                  : 'translate-x-0 bg-[#8a8277] [[data-nexcode-theme="light"]_&]:bg-white'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Card 2 — Essential Security Emails (Read-Only Informational) */}
      <section className="settings-card rounded-[12px] p-5 sm:p-6">
        <div className="mb-4 border-b border-[var(--lp-border)] pb-3">
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-text-muted)]">
            Transactional &amp; Account
          </h3>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text-secondary)]">
              <EnvelopeSimple size={20} weight="duotone" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h4 className="font-sans text-sm font-semibold text-[var(--lp-text)]">
                Security &amp; Account Emails
              </h4>
              <p className="mt-1 font-sans text-[13px] leading-relaxed text-[var(--lp-text-secondary)]">
                OTP verification, password reset links, and welcome emails cannot be disabled so account recovery always works.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {['OTP Verification', 'Password Reset', 'Welcome Email'].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-md border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--lp-text-muted)]"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>

          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 py-1 font-sans text-xs font-medium text-[var(--lp-text-secondary)]">
            <ShieldCheck
              size={14}
              weight="duotone"
              className="text-[var(--lp-accent)]"
              aria-hidden="true"
            />
            <span>Always on</span>
          </span>
        </div>
      </section>
    </div>
  );
}
