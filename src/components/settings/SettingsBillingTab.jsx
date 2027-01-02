import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import {
  ArrowCounterClockwise,
  ArrowRight,
  Check,
  Copy,
  Receipt,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import axiosClient from '../../utils/axiosClient';
import VerifiedBadge from '../VerifiedBadge';

function formatPlanName(planId) {
  const map = {
    pro_1m: '1 Month Pass',
    pro_3m: '3 Months Pass',
    pro_6m: '6 Months Pass',
    pro_1y: '1 Year Pass',
  };
  return map[planId] || planId || 'Free Plan';
}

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

export default function SettingsBillingTab() {
  const [proStatus, setProStatus] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axiosClient.get('/payment/history');
      setProStatus(data?.proStatus || null);
      setPayments(Array.isArray(data?.payments) ? data.payments : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load billing history.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/payment/history');
        if (cancelled) return;
        setProStatus(data?.proStatus || null);
        setPayments(Array.isArray(data?.payments) ? data.payments : []);
        setError('');
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Unable to load billing history.',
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
  }, []);

  const handleCopy = async (value, label) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(value);
      toast.success(`${label} copied`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === value ? '' : prev));
      }, 1800);
    } catch {
      toast.error('Copy failed');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="settings-card rounded-[12px] p-5 sm:p-6 space-y-3">
          <div className="nx-skeleton h-4 w-36 rounded" />
          <div className="nx-skeleton h-6 w-48 rounded" />
          <div className="nx-skeleton h-9 w-36 rounded-[8px]" />
        </div>
        <div className="settings-card rounded-[12px] p-5 sm:p-6 space-y-3">
          <div className="nx-skeleton h-4 w-44 rounded" />
          <div className="nx-skeleton h-14 w-full rounded-[8px]" />
          <div className="nx-skeleton h-14 w-full rounded-[8px]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="settings-card rounded-[12px] p-6">
        <div className="flex items-center gap-2 text-sm text-[var(--lp-danger)]">
          <WarningCircle size={18} weight="duotone" aria-hidden="true" />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={fetchHistory}
          className="mt-4 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
        >
          <ArrowCounterClockwise size={13} weight="duotone" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const isPro = Boolean(proStatus?.isPro);

  return (
    <div className="space-y-6">
      {/* Section 1: Current Subscription Card */}
      <section className="settings-card rounded-[12px] p-5 sm:p-6">
        <div className="mb-4 border-b border-[var(--lp-border)] pb-3">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-text-muted)]">
            Current Plan
          </h2>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-semibold text-[var(--lp-text)]">
                {isPro ? 'Nexcode Pro' : 'Free Plan'}
              </h3>
              {isPro && <VerifiedBadge size={17} />}
            </div>
            <p className="mt-1 font-sans text-xs text-[var(--lp-text-secondary)]">
              {isPro ? (
                <>
                  {formatPlanName(proStatus?.proPlan)} · Active until{' '}
                  <span className="font-mono font-medium text-[var(--lp-text)]">
                    {formatDate(proStatus?.proExpiresAt)}
                  </span>
                </>
              ) : (
                'Upgrade anytime with a prepaid pass for priority judging and Pro AI tools.'
              )}
            </p>
          </div>

          <Link
            to="/pricing"
            className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-[8px] bg-[var(--lp-accent)] px-3.5 font-sans text-xs font-semibold text-[var(--lp-accent-fg)] transition-opacity hover:opacity-90"
          >
            <Sparkle size={14} weight="duotone" aria-hidden="true" />
            <span>{isPro ? 'Extend Pass' : 'Upgrade to Pro'}</span>
            <ArrowRight size={13} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Section 2: Payment Receipts History */}
      <section className="settings-card rounded-[12px] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--lp-border)] pb-3">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-text-muted)]">
            Payment Receipts
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[var(--lp-text-muted)]">
            {payments.length} {payments.length === 1 ? 'receipt' : 'receipts'}
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-6 text-center">
            <Receipt
              size={22}
              weight="duotone"
              className="mx-auto text-[var(--lp-text-muted)]"
              aria-hidden="true"
            />
            <p className="mt-2.5 font-sans text-sm font-medium text-[var(--lp-text)]">
              No transactions yet
            </p>
            <p className="mt-1 font-sans text-xs text-[var(--lp-text-secondary)]">
              Your prepaid Nexcode Pro receipts will appear here after checkout.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => {
              const isPaid = String(payment.status).toLowerCase() === 'paid';
              return (
                <div
                  key={payment._id}
                  className="rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-sans text-sm font-semibold text-[var(--lp-text)]">
                        {payment.planName || formatPlanName(payment.planId)}
                      </span>
                      <span
                        style={
                          isPaid
                            ? {
                                backgroundColor:
                                  'color-mix(in srgb, var(--lp-success) 12%, transparent)',
                                color: 'var(--lp-success)',
                              }
                            : {
                                backgroundColor:
                                  'color-mix(in srgb, var(--lp-danger) 12%, transparent)',
                                color: 'var(--lp-danger)',
                              }
                        }
                        className="rounded-full px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase"
                      >
                        {isPaid ? 'Paid' : payment.status || 'Failed'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[var(--lp-text)]">
                        &#8377;{Number(payment.amountInr).toLocaleString('en-IN')}
                      </span>
                      <span className="font-sans text-xs text-[var(--lp-text-muted)]">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--lp-border)] pt-2.5 font-mono text-[11px] text-[var(--lp-text-secondary)]">
                    {payment.razorpayOrderId && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[var(--lp-text-muted)]">
                          Order:
                        </span>
                        <span className="truncate max-w-[160px] sm:max-w-none">
                          {payment.razorpayOrderId}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(payment.razorpayOrderId, 'Order ID')
                          }
                          aria-label="Copy Order ID"
                          className="cursor-pointer text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                        >
                          {copiedId === payment.razorpayOrderId ? (
                            <Check
                              size={12}
                              weight="bold"
                              className="text-[var(--lp-success)]"
                            />
                          ) : (
                            <Copy size={12} weight="duotone" />
                          )}
                        </button>
                      </div>
                    )}

                    {payment.razorpayPaymentId && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[var(--lp-text-muted)]">
                          Payment:
                        </span>
                        <span className="truncate max-w-[160px] sm:max-w-none">
                          {payment.razorpayPaymentId}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(payment.razorpayPaymentId, 'Payment ID')
                          }
                          aria-label="Copy Payment ID"
                          className="cursor-pointer text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]"
                        >
                          {copiedId === payment.razorpayPaymentId ? (
                            <Check
                              size={12}
                              weight="bold"
                              className="text-[var(--lp-success)]"
                            />
                          ) : (
                            <Copy size={12} weight="duotone" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
