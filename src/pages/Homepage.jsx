import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Container from '../components/landing/Container';
import ProblemCardList from '../components/problems/ProblemCardList';
import ProblemFilters from '../components/problems/ProblemFilters';
import ProblemPagination from '../components/problems/ProblemPagination';
import ProblemProgressCard from '../components/problems/ProblemProgressCard';
import ProblemsSkeleton from '../components/problems/ProblemsSkeleton';
import ProblemsStatePanel from '../components/problems/ProblemsStatePanel';
import ProblemTable from '../components/problems/ProblemTable';
import TopicMasteryStrip from '../components/problems/TopicMasteryStrip';
import '../components/problems/problemsTheme.css';
import {
  buildSolvedIdSet,
  isProblemFilterActive,
} from '../utils/problemFilters';

const PAGE_LIMIT = 10;

function parsePageParam(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);

  const page = parsePageParam(searchParams.get('page'));
  const urlSearch = searchParams.get('search') || '';
  const difficulty = searchParams.get('difficulty') || 'all';
  const tag = searchParams.get('tag') || 'all';
  const status = searchParams.get('status') || 'all';

  const filters = useMemo(
    () => ({ difficulty, tag, status }),
    [difficulty, tag, status],
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  const [problems, setProblems] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: PAGE_LIMIT,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [platformStats, setPlatformStats] = useState(null);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [problemsError, setProblemsError] = useState(null);
  const [redirectingToLogin, setRedirectingToLogin] = useState(false);
  const [pickingRandom, setPickingRandom] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const hasLoadedStatsRef = useRef(false);
  const listTopRef = useRef(null);

  const updateUrlParams = useCallback(
    (updates, { resetPage = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(updates)) {
            if (v === undefined || v === null || v === '' || v === 'all') {
              next.delete(k);
            } else {
              next.set(k, String(v));
            }
          }
          if (resetPage) {
            next.delete('page');
          } else if (next.get('page') === '1') {
            next.delete('page');
          }
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  // 300ms debounced search -> URL param (resetting page to 1)
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return undefined;
    const timer = window.setTimeout(() => {
      updateUrlParams({ search: trimmed }, { resetPage: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlSearch, updateUrlParams]);

  // Fetch paginated problems + optional full-platform stats on initial load
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    (async () => {
      setLoadingProblems(true);
      setProblemsError(null);

      const params = {
        page,
        limit: PAGE_LIMIT,
      };
      if (urlSearch) params.search = urlSearch;
      if (difficulty !== 'all') params.difficulty = difficulty;
      if (tag !== 'all') params.tag = tag;
      if (status !== 'all') params.status = status;
      if (!hasLoadedStatsRef.current) {
        params.includeStats = 'true';
      }

      try {
        const { data } = await axiosClient.get('/problem/getallproblem', {
          params,
          signal: controller.signal,
        });
        if (!active) return;

        const nextProblems = Array.isArray(data?.problems)
          ? data.problems
          : Array.isArray(data?.getProblem)
            ? data.getProblem
            : [];
        setProblems(nextProblems);

        if (data?.pagination) {
          setPagination(data.pagination);
        } else {
          setPagination({
            currentPage: page,
            limit: PAGE_LIMIT,
            totalItems: nextProblems.length,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          });
        }

        if (data?.stats) {
          setPlatformStats(data.stats);
          hasLoadedStatsRef.current = true;
        }
        setProblemsError(null);
      } catch (error) {
        if (
          error?.code === 'ERR_CANCELED' ||
          error?.name === 'CanceledError' ||
          controller.signal.aborted
        ) {
          return;
        }
        console.error('Error fetching problems:', error);
        if (!active) return;
        if (error?.response?.status === 401) {
          setRedirectingToLogin(true);
        } else {
          setProblemsError('Check your connection and try again.');
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoadingProblems(false);
        }
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [page, urlSearch, difficulty, tag, status, retryKey]);

  const fetchSolvedProblems = useCallback(async () => {
    try {
      const { data } = await axiosClient.get('/problem/problemsolvedbyuser');
      setSolvedProblems(data);
    } catch (error) {
      console.error('Error fetching solved problems:', error);
    }
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/problem/problemsolvedbyuser');
        if (!cancelled) {
          setSolvedProblems(data);
        }
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleRetry = () => {
    setRetryKey((prev) => prev + 1);
    if (user) fetchSolvedProblems();
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  const handleFilterChange = (key, value) => {
    updateUrlParams({ [key]: value }, { resetPage: true });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: false });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage === page || nextPage < 1) return;
    updateUrlParams({ page: nextPage === 1 ? undefined : nextPage });
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasActiveFilters = isProblemFilterActive(filters, searchInput);

  const solvedIdSet = useMemo(
    () => buildSolvedIdSet(solvedProblems),
    [solvedProblems],
  );

  const handlePickRandom = async () => {
    if (pickingRandom) return;
    setPickingRandom(true);
    try {
      const { data } = await axiosClient.get('/problem/random');
      if (data?.problem?._id) {
        navigate(`/problem/${data.problem._id}`);
      } else {
        toast.info('No unsolved problems available right now.');
      }
    } catch (error) {
      if (error?.response?.status !== 401 && error?.response?.status !== 429) {
        toast.error(
          error?.response?.data?.message || 'Could not pick a random problem.',
        );
      }
    } finally {
      setPickingRandom(false);
    }
  };

  const canPickRandom = platformStats
    ? platformStats.totalSolved < platformStats.totalProblems
    : true;

  return (
    <MotionConfig reducedMotion="user">
      <div className="nexcode-problems-page relative min-h-screen overflow-x-clip bg-[var(--lp-bg)] text-[var(--lp-text)]">
        {/* Radial-Masked 48px Square Grid + Center-to-Edge Atmospheric Wash (Top Header Band Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] overflow-hidden"
        >
          <div className="ws-hero-aura absolute inset-0" />
          <div className="ws-hero-grid absolute inset-0" />
        </div>

        <AppNavbar user={user} onLogout={handleLogout} />

        {/* Main Content */}
        <main className="relative z-10">
          <Container className="pb-14">
            {/* Practice Progress Header */}
            <div className="flex flex-col gap-6 pt-8 pb-7 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1 lg:max-w-[600px]">
                <h1 className="font-display text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--lp-text)] sm:text-[36px]">
                  Problems
                </h1>
                <p className="mt-2 font-sans text-[15px] leading-[1.6] text-[var(--lp-text-secondary)]">
                  Filter by difficulty or pattern, open any problem, and run
                  live on Judge0 CE.
                </p>

                <TopicMasteryStrip
                  problems={problems}
                  solvedIdSet={solvedIdSet}
                  platformStats={platformStats}
                  activeTag={filters.tag}
                  onTagSelect={(selectedTag) =>
                    handleFilterChange('tag', selectedTag)
                  }
                />
              </div>

              <div className="shrink-0">
                <ProblemProgressCard
                  problems={problems}
                  solvedIdSet={solvedIdSet}
                  platformStats={platformStats}
                />
              </div>
            </div>

            <div ref={listTopRef} className="scroll-mt-20">
              {/* Open Canvas Filter Toolbar */}
              <ProblemFilters
                filters={filters}
                searchQuery={searchInput}
                onFilterChange={handleFilterChange}
                onSearchChange={setSearchInput}
                onReset={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
                filteredCount={problems.length}
                totalCount={pagination.totalItems}
                onPickRandom={handlePickRandom}
                canPickRandom={canPickRandom}
                pickingRandom={pickingRandom}
              />
            </div>

            {/* Problems List */}
            {redirectingToLogin ? (
              <div className="rounded-[12px] border border-[var(--lp-border)] bg-[var(--lp-surface)] p-8 text-center font-sans text-sm text-[var(--lp-text-secondary)]">
                Redirecting to sign in...
              </div>
            ) : loadingProblems ? (
              <ProblemsSkeleton />
            ) : problemsError ? (
              <ProblemsStatePanel
                variant="error"
                message={problemsError}
                onRetry={handleRetry}
              />
            ) : problems.length === 0 ? (
              hasActiveFilters ? (
                <ProblemsStatePanel
                  variant="filtered-empty"
                  onReset={handleResetFilters}
                />
              ) : (
                <ProblemsStatePanel variant="zero-data" />
              )
            ) : (
              <>
                <ProblemTable
                  problems={problems}
                  solvedIdSet={solvedIdSet}
                  activeTag={filters.tag}
                  onTagClick={(selectedTag) =>
                    handleFilterChange('tag', selectedTag)
                  }
                />
                <ProblemCardList
                  problems={problems}
                  solvedIdSet={solvedIdSet}
                  activeTag={filters.tag}
                  onTagClick={(selectedTag) =>
                    handleFilterChange('tag', selectedTag)
                  }
                />
                <ProblemPagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </Container>
        </main>
      </div>
    </MotionConfig>
  );
}

export default Homepage;
