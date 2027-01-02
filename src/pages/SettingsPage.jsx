import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { MotionConfig } from 'motion/react';
import {
  Bell,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from '@phosphor-icons/react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Container from '../components/landing/Container';
import SettingsBillingTab from '../components/settings/SettingsBillingTab';
import SettingsEditorTab from '../components/settings/SettingsEditorTab';
import SettingsNotificationsTab from '../components/settings/SettingsNotificationsTab';
import SettingsProfileTab from '../components/settings/SettingsProfileTab';
import SettingsSecurityTab from '../components/settings/SettingsSecurityTab';
import useTheme from '../hooks/useTheme';
import '../components/settings/settingsTheme.css';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'editor', label: 'Editor & Appearance', icon: SlidersHorizontal },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'billing', label: 'Billing', icon: Receipt },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

export default function SettingsPage() {
  useTheme();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'profile',
  );

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-settings-page relative min-h-screen bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Top Atmospheric Aura + Fading 48px Masked Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden"
        >
          <div className="settings-hero-aura absolute inset-0" />
          <div className="settings-hero-grid absolute inset-0" />
        </div>

        <AppNavbar
          user={user}
          onLogout={handleLogout}
          backTo="/problems"
          backLabel="Problems"
          breadcrumb="Settings"
        />

        <Container className="relative z-10 pt-8 pb-16">
          {/* Header */}
          <div className="mb-8 border-b border-[var(--lp-border)] pb-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
              Account &amp; Workspace
            </p>
            <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--lp-text)] sm:text-[30px]">
              Settings
            </h1>
            <p className="mt-1.5 font-sans text-[14px] text-[var(--lp-text-secondary)]">
              Manage your developer profile, editor preferences, and security.
            </p>
          </div>

          <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-8">
            {/* Sidebar / Mobile Tabs */}
            <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[220px]">
              <nav
                role="tablist"
                aria-label="Settings sections"
                className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
              >
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-[9px] border px-3.5 py-2.5 text-left font-sans text-[13.5px] font-medium whitespace-nowrap transition-colors lg:w-full ${
                        active
                          ? 'border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text)] shadow-xs'
                          : 'border-transparent text-[var(--lp-text-secondary)] hover:bg-[var(--lp-surface)]/50 hover:text-[var(--lp-text)]'
                      }`}
                    >
                      <Icon
                        size={16}
                        weight="duotone"
                        className={`shrink-0 transition-transform duration-150 ${
                          active
                            ? 'text-[var(--lp-accent)]'
                            : 'text-[var(--lp-text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right Content Column */}
            <div className="w-full min-w-0 flex-1 space-y-6 lg:max-w-2xl">
              {activeTab === 'profile' && <SettingsProfileTab user={user} />}
              {activeTab === 'editor' && <SettingsEditorTab />}
              {activeTab === 'notifications' && <SettingsNotificationsTab />}
              {activeTab === 'billing' && <SettingsBillingTab />}
              {activeTab === 'security' && <SettingsSecurityTab />}
            </div>
          </div>
        </Container>
      </div>
    </MotionConfig>
  );
}
