import { MotionConfig } from 'motion/react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../authSlice';
import useTheme from '../../hooks/useTheme';
import AppNavbar from '../app/AppNavbar';
import './adminTheme.css';

export default function AdminShell({
  backTo = '/problems',
  backLabel = 'Problems',
  breadcrumb,
  children,
}) {
  useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-admin-page relative min-h-screen bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Top Atmospheric Aura + Fading 48px Masked Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden"
        >
          <div className="admin-hero-aura absolute inset-0" />
          <div className="admin-hero-grid absolute inset-0" />
        </div>

        <AppNavbar
          user={user}
          onLogout={handleLogout}
          backTo={backTo}
          backLabel={backLabel}
          breadcrumb={breadcrumb}
        />

        <main className="relative z-10 mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
      </div>
    </MotionConfig>
  );
}
