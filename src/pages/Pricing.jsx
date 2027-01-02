import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { MotionConfig } from 'motion/react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  CircleNotch,
  Lightning,
  Minus,
  Receipt,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { logoutUser, updateProStatus } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Container from '../components/landing/Container';
import VerifiedBadge from '../components/VerifiedBadge';
import useTheme from '../hooks/useTheme';
import axiosClient from '../utils/axiosClient';
import loadRazorpayScript from '../utils/loadRazorpay';
import '../components/settings/settingsTheme.css';

const COMPARISON_ROWS = [
  {
    feature: 'Verified Blue Tick on Profile & Navbar',
    free: false,
    pro: true,
  },
  {
    feature: 'Lightning Judge Priority Lane',
    free: false,
    pro: true,
  },
  {
    feature: 'Code Execution Quota (Run & Submit)',
    free: '10 / min',
    pro: '30 / min (3x)',
  },
  {
    feature: 'AI Tutor Quota',
    free: '15 / hr',
    pro: '100 / hr (6.6x)',
  },
  {
    feature: '1-Click AI Code Audit (Big-O + Refactor)',
    free: false,
    pro: true,
  },
  {
    feature: 'AI Edge-Case Generator',
    free: false,
    pro: true,
  },
  {
    feature: 'Exclusive Editor Themes & Email Receipts',
    free: false,
    pro: true,
  },
];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatPlanLabel(planId) {
  const map = {
    pro_1m: '1 Month Pass',
    pro_3m: '3 Months Pass',
    pro_6m: '6 Months Pass',
    pro_1y: '1 Year Pass',
  };
  return map[planId] || planId || 'Nexcode Pro';
}

export default function Pricing() {
  useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const fromPath =
    typeof location.state?.from === 'string' &&
    location.state.from.startsWith('/problem/')
      ? location.state.from
      : null;
  const fromLabel = location.state?.fromLabel || 'Problem';

  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [plansError, setPlansError] = useState('');
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  const fetchPlans = useCallback(async () => {
    setLoadingPlans(true);
    setPlansError('');
    try {
      const { data } = await axiosClient.get('/payment/plans');
      setPlans(Array.isArray(data?.plans) ? data.plans : []);
    } catch (err) {
      setPlansError(
        err.response?.data?.message || 'Unable to load pricing plans.',
      );
    } finally {
      setLoadingPlans(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/payment/plans');
        if (cancelled) return;
        setPlans(Array.isArray(data?.plans) ? data.plans : []);
        setPlansError('');
      } catch (err) {
        if (!cancelled) {
          setPlansError(
            err.response?.data?.message || 'Unable to load pricing plans.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingPlans(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const handleSelectPlan = async (plan) => {
    if (!isAuthenticated || !user) {
      try {
        sessionStorage.setItem('nexcode_post_login_redirect', '/pricing');
      } catch {
        // Ignore storage errors
      }
      toast.info('Please log in to upgrade to Nexcode Pro.');
      navigate('/login');
      return;
    }

    if (processingPlanId) return;
    setProcessingPlanId(plan.id);

    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        toast.error(
          'Unable to load Razorpay checkout. Please disable ad-blockers or check your connection.',
        );
        setProcessingPlanId(null);
        return;
      }

      const { data: orderData } = await axiosClient.post(
        '/payment/create-order',
        { planId: plan.id },
      );

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Nexcode',
        description: `Nexcode Pro — ${orderData.plan.name}`,
        order_id: orderData.orderId,
        prefill: {
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          email: user.emailId || '',
        },
        theme: { color: '#22201e' },
        handler: async (response) => {
          try {
            const verifyRes = await axiosClient.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verifyRes.data?.proStatus) {
              dispatch(updateProStatus(verifyRes.data.proStatus));
            }
            setPaymentSuccess(verifyRes.data?.payment || { planName: plan.name });
            toast.success('Welcome to Nexcode Pro! Receipt emailed to you.');
          } catch (verifyErr) {
            toast.error(
              verifyErr.response?.data?.message ||
                'Payment verification failed. Contact support if charged.',
            );
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPlanId(null);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failure) => {
        const desc =
          failure?.error?.description || 'Payment failed. Please try again.';
        toast.error(desc);
        setProcessingPlanId(null);
      });
      rzp.open();
    } catch (err) {
      if (err?.response?.status !== 401 && err?.response?.status !== 429) {
        toast.error(
          err.response?.data?.message || 'Could not initiate checkout.',
        );
      }
      setProcessingPlanId(null);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-settings-page relative min-h-screen bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Top Atmospheric Aura + Fading 48px Masked Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] overflow-hidden"
        >
          <div className="settings-hero-aura absolute inset-0" />
          <div className="settings-hero-grid absolute inset-0" />
        </div>

        <AppNavbar
          user={user}
          onLogout={handleLogout}
          backTo={fromPath || (isAuthenticated ? '/problems' : '/')}
          backLabel={
            fromPath
              ? `Back to ${fromLabel}`
              : isAuthenticated
                ? 'Problems'
                : 'Home'
          }
          breadcrumb="Pricing"
        />

        <Container className="relative z-10 pt-10 pb-20">
          {fromPath && (
            <div className="mb-6">
              <Link
                to={fromPath}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1.5 font-sans text-xs font-medium text-[var(--lp-text-secondary)] transition-colors hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
              >
                <ArrowLeft size={13} weight="duotone" aria-hidden="true" />
                <span>Back to {fromLabel}</span>
              </Link>
            </div>
          )}
          {/* Header */}
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface)] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-accent)]">
              <Sparkle size={13} weight="duotone" aria-hidden="true" />
              <span>Nexcode Pro</span>
            </div>
            <h1 className="mt-4 font-display text-[32px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--lp-text)] sm:text-[42px]">
              Prepaid passes for serious prep.
            </h1>
            <p className="mt-3 font-sans text-[15.5px] leading-[1.6] text-[var(--lp-text-secondary)]">
              No auto-renewing subscriptions. Unlock Lightning Judge priority,
              higher AI &amp; execution quotas, 1-click code audits, and your
              verified badge.
            </p>
          </div>

          {/* Payment Confirmation Banner */}
          {paymentSuccess && (
            <div
              role="status"
              className="mx-auto mt-8 max-w-3xl rounded-[14px] border border-[var(--lp-success)]/35 bg-[var(--lp-surface)] p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <CheckCircle
                    size={22}
                    weight="duotone"
                    className="mt-0.5 shrink-0 text-[var(--lp-success)]"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base font-semibold text-[var(--lp-text)]">
                        Nexcode Pro Activated
                      </h2>
                      <VerifiedBadge size={16} />
                    </div>
                    <p className="mt-1 font-sans text-xs text-[var(--lp-text-secondary)]">
                      {paymentSuccess.planName} is now active on your account. A
                      payment receipt has been emailed to you.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {fromPath && (
                    <Link
                      to={fromPath}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--lp-accent)] px-3.5 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] hover:opacity-90"
                    >
                      <ArrowLeft size={13} weight="duotone" aria-hidden="true" />
                      <span>Return to Problem</span>
                    </Link>
                  )}
                  <Link
                    to="/problems"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--lp-cta-bg)] px-3.5 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] hover:opacity-90"
                  >
                    <span>Start Practicing</span>
                    <ArrowRight size={13} weight="bold" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/settings?tab=billing"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                  >
                    <Receipt size={14} weight="duotone" aria-hidden="true" />
                    <span>View Receipt</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Active Pro Status Card */}
          {isAuthenticated && user?.isPro && !paymentSuccess && (
            <div className="settings-card mx-auto mt-8 max-w-3xl rounded-[14px] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <VerifiedBadge size={22} className="mt-0.5" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold text-[var(--lp-text)]">
                        Active Pass: {formatPlanLabel(user.proPlan)}
                      </span>
                      {user.proExpiresAt && (
                        <span className="rounded-full border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--lp-text-secondary)]">
                          Valid until {formatDate(user.proExpiresAt)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-sans text-xs text-[var(--lp-text-secondary)]">
                      Extending your pass adds new days directly on top of your
                      remaining Pro time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4 Plan Cards */}
          <div className="mt-10">
            {loadingPlans ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="settings-card rounded-[14px] p-5 space-y-4"
                  >
                    <div className="nx-skeleton h-4 w-24 rounded" />
                    <div className="nx-skeleton h-8 w-28 rounded" />
                    <div className="nx-skeleton h-3 w-32 rounded" />
                    <div className="nx-skeleton h-10 w-full rounded-[8px]" />
                  </div>
                ))}
              </div>
            ) : plansError ? (
              <div className="settings-card mx-auto max-w-md rounded-[14px] p-6 text-center">
                <WarningCircle
                  size={24}
                  weight="duotone"
                  className="mx-auto text-[var(--lp-danger)]"
                  aria-hidden="true"
                />
                <p className="mt-3 font-sans text-sm text-[var(--lp-text)]">
                  {plansError}
                </p>
                <button
                  type="button"
                  onClick={fetchPlans}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
                >
                  <ArrowCounterClockwise
                    size={14}
                    weight="duotone"
                    aria-hidden="true"
                  />
                  <span>Retry</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {plans.map((plan) => {
                  const isHighlighted =
                    plan.id === 'pro_3m' || plan.id === 'pro_1y';
                  const isBusy = processingPlanId === plan.id;

                  return (
                    <div
                      key={plan.id}
                      className={`settings-card relative flex flex-col justify-between rounded-[14px] p-5 transition-colors ${
                        isHighlighted
                          ? 'border-[var(--lp-accent)]/55'
                          : 'hover:border-[var(--lp-border-hover)]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-base font-semibold text-[var(--lp-text)]">
                            {plan.name}
                          </h2>
                          {plan.badge && (
                            <span className="rounded-full border border-[var(--lp-accent)]/35 bg-[var(--lp-accent)]/12 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--lp-accent)]">
                              {plan.badge}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-baseline gap-1.5">
                          <span className="font-display text-3xl font-bold tracking-tight tabular-nums text-[var(--lp-text)]">
                            &#8377;{Number(plan.amountInr).toLocaleString('en-IN')}
                          </span>
                          <span className="font-mono text-xs text-[var(--lp-text-muted)]">
                            / {plan.durationLabel}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--lp-text-secondary)]">
                          <span>&#8377;{plan.perMonthInr}/mo effective</span>
                          {plan.savingsLabel && (
                            <span className="rounded bg-[var(--lp-success)]/12 px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--lp-success)]">
                              {plan.savingsLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={Boolean(processingPlanId)}
                        onClick={() => handleSelectPlan(plan)}
                        className={`mt-6 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] px-4 font-sans text-xs font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-60 ${
                          isHighlighted
                            ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)] hover:opacity-90'
                            : 'border border-[var(--lp-border)] bg-[var(--lp-surface-input)] text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]'
                        }`}
                      >
                        {isBusy ? (
                          <>
                            <CircleNotch
                              size={15}
                              weight="bold"
                              className="animate-spin"
                              aria-hidden="true"
                            />
                            <span>Opening Checkout...</span>
                          </>
                        ) : (
                          <>
                            <Lightning
                              size={15}
                              weight="duotone"
                              aria-hidden="true"
                            />
                            <span>
                              {user?.isPro ? 'Extend Pass' : 'Get Pro Pass'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Free vs Nexcode Pro Comparison Table */}
          <div className="settings-card mt-12 overflow-hidden rounded-[14px]">
            <div className="border-b border-[var(--lp-border)] px-5 py-4 sm:px-6">
              <h2 className="font-display text-lg font-semibold text-[var(--lp-text)]">
                Free vs. Nexcode Pro
              </h2>
              <p className="mt-1 font-sans text-xs text-[var(--lp-text-secondary)]">
                Everything in Free stays free forever. Pro unlocks priority
                execution and deeper AI tooling.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--lp-border)] bg-[var(--lp-surface-input)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                    <th className="px-5 py-3 sm:px-6">Capability</th>
                    <th className="px-4 py-3 text-center">Free</th>
                    <th className="px-5 py-3 text-center text-[var(--lp-accent)] sm:px-6">
                      Nexcode Pro
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--lp-border)] font-sans text-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr
                      key={row.feature}
                      className="transition-colors hover:bg-[var(--lp-surface-elevated)]/45"
                    >
                      <td className="px-5 py-3.5 text-[13.5px] font-medium text-[var(--lp-text)] sm:px-6">
                        {row.feature}
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-xs text-[var(--lp-text-muted)]">
                        {typeof row.free === 'boolean' ? (
                          row.free ? (
                            <Check
                              size={16}
                              weight="bold"
                              className="mx-auto text-[var(--lp-success)]"
                              aria-label="Included"
                            />
                          ) : (
                            <Minus
                              size={15}
                              weight="bold"
                              className="mx-auto opacity-50"
                              aria-label="Not included"
                            />
                          )
                        ) : (
                          row.free
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono text-xs font-semibold text-[var(--lp-text)] sm:px-6">
                        {typeof row.pro === 'boolean' ? (
                          <Check
                            size={16}
                            weight="bold"
                            className="mx-auto text-[var(--lp-success)]"
                            aria-label="Included"
                          />
                        ) : (
                          <span className="text-[var(--lp-accent)]">
                            {row.pro}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </div>
    </MotionConfig>
  );
}
