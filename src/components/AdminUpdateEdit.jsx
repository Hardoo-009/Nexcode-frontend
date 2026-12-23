import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AlertCircle, RotateCcw } from 'lucide-react';
import AdminShell from './admin/AdminShell';
import ProblemForm from './admin/ProblemForm';
import Skeleton from './landing/Skeleton';
import axiosClient from '../utils/axiosClient';

export default function AdminUpdateEdit() {
  const { problemId } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProblem = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get(`/problem/admin/${problemId}`);
      const fetched = data?.problem || data;
      setProblem(fetched);
    } catch (err) {
      console.error('Error loading admin problem:', err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to load problem details.',
      );
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get(`/problem/admin/${problemId}`);
        if (!cancelled) {
          setProblem(data?.problem || data);
          setError(null);
        }
      } catch (err) {
        console.error('Error loading admin problem:', err);
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.response?.data?.error ||
              'Failed to load problem details.',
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
  }, [problemId]);

  if (loading) {
    return (
      <AdminShell
        backTo="/admin/update"
        backLabel="Update Problems"
        breadcrumb="Loading..."
      >
        <div
          aria-busy="true"
          aria-label="Loading problem editor"
          className="mx-auto max-w-[900px] space-y-6"
        >
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-80" />
          </div>
          <div className="admin-card space-y-4 rounded-[12px] p-6">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-10 w-full rounded-[9px]" />
            <Skeleton className="h-32 w-full rounded-[9px]" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 w-full rounded-[9px]" />
              <Skeleton className="h-10 w-full rounded-[9px]" />
            </div>
          </div>
        </div>
      </AdminShell>
    );
  }

  if (error || !problem) {
    return (
      <AdminShell
        backTo="/admin/update"
        backLabel="Update Problems"
        breadcrumb="Error"
      >
        <div className="mx-auto max-w-[460px] py-12">
          <div role="alert" className="admin-card rounded-[12px] p-8 text-center">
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
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-[18px] font-semibold text-[var(--lp-text)]">
              Unable to load problem
            </h1>
            <p className="mt-1.5 font-sans text-sm text-[var(--lp-text-secondary)]">
              {error || 'Problem could not be found.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={loadProblem}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--lp-border)] bg-[var(--lp-surface-input)] px-3.5 font-sans text-xs font-medium text-[var(--lp-text)] hover:border-[var(--lp-border-hover)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try again</span>
              </button>
              <Link
                to="/admin/update"
                className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[var(--lp-cta-bg)] px-4 font-sans text-xs font-semibold text-[var(--lp-cta-fg)] hover:opacity-90"
              >
                Back to Update Problems
              </Link>
            </div>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <ProblemForm mode="edit" problemId={problemId} initialData={problem} />
  );
}
