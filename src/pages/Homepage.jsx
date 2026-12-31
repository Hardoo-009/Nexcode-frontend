import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Container from '../components/landing/Container';
import ProblemCardList from '../components/problems/ProblemCardList';
import ProblemFilters from '../components/problems/ProblemFilters';
import ProblemProgressCard from '../components/problems/ProblemProgressCard';
import ProblemsSkeleton from '../components/problems/ProblemsSkeleton';
import ProblemsStatePanel from '../components/problems/ProblemsStatePanel';
import ProblemTable from '../components/problems/ProblemTable';
import TopicMasteryStrip from '../components/problems/TopicMasteryStrip';
import '../components/problems/problemsTheme.css';
import {
  buildSolvedIdSet,
  DEFAULT_PROBLEM_FILTERS,
  filterProblems,
  isProblemFilterActive,
} from '../utils/problemFilters';

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [problemsError, setProblemsError] = useState(null);
  const [redirectingToLogin, setRedirectingToLogin] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_PROBLEM_FILTERS);

  const fetchProblems = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) {
      setLoadingProblems(true);
      setProblemsError(null);
    }
    try {
      const { data } = await axiosClient.get('/problem/getallproblem');
      setProblems(data.getProblem);
      setProblemsError(null);
    } catch (error) {
      console.error('Error fetching problems:', error);
      if (error?.response?.status === 401) {
        setRedirectingToLogin(true);
      } else {
        setProblemsError('Check your connection and try again.');
      }
    } finally {
      setLoadingProblems(false);
    }
  }, []);

  const fetchSolvedProblems = useCallback(async () => {
    try {
      const { data } = await axiosClient.get('/problem/problemsolvedbyuser');
      setSolvedProblems(data);
    } catch (error) {
      console.error('Error fetching solved problems:', error);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosClient.get('/problem/getallproblem');
        if (!cancelled) {
          setProblems(data.getProblem);
          setProblemsError(null);
        }
      } catch (error) {
        console.error('Error fetching problems:', error);
        if (!cancelled) {
          if (error?.response?.status === 401) {
            setRedirectingToLogin(true);
          } else {
            setProblemsError('Check your connection and try again.');
          }
        }
      } finally {
        if (!cancelled) {
          setLoadingProblems(false);
        }
      }
    })();

    if (user) {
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
    }

    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleRetry = () => {
    fetchProblems({ showLoader: true });
    if (user) fetchSolvedProblems();
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_PROBLEM_FILTERS);
    setSearchQuery('');
  };

  const hasActiveFilters = isProblemFilterActive(filters, searchQuery);

  const solvedIdSet = useMemo(
    () => buildSolvedIdSet(solvedProblems),
    [solvedProblems],
  );

  const filteredProblems = useMemo(
    () =>
      filterProblems(problems, {
        filters,
        searchQuery,
        solvedIdSet,
      }),
    [problems, filters, searchQuery, solvedIdSet],
  );

  const unsolvedFiltered = useMemo(
    () =>
      filteredProblems.filter(
        (p) => p?._id !== undefined && !solvedIdSet.has(String(p._id)),
      ),
    [filteredProblems, solvedIdSet],
  );

  const handlePickRandom = () => {
    if (unsolvedFiltered.length === 0) return;
    const picked =
      unsolvedFiltered[Math.floor(Math.random() * unsolvedFiltered.length)];
    if (picked?._id) {
      navigate(`/problem/${picked._id}`);
    }
  };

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
                  activeTag={filters.tag}
                  onTagSelect={(tag) => handleFilterChange('tag', tag)}
                />
              </div>

              <div className="shrink-0">
                <ProblemProgressCard
                  problems={problems}
                  solvedIdSet={solvedIdSet}
                />
              </div>
            </div>

            {/* Open Canvas Filter Toolbar */}
            <ProblemFilters
              filters={filters}
              searchQuery={searchQuery}
              onFilterChange={handleFilterChange}
              onSearchChange={setSearchQuery}
              onReset={handleResetFilters}
              hasActiveFilters={hasActiveFilters}
              filteredCount={filteredProblems.length}
              totalCount={problems.length}
              onPickRandom={handlePickRandom}
              canPickRandom={unsolvedFiltered.length > 0}
            />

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
              <ProblemsStatePanel variant="zero-data" />
            ) : filteredProblems.length === 0 ? (
              <ProblemsStatePanel
                variant="filtered-empty"
                onReset={handleResetFilters}
              />
            ) : (
              <>
                <ProblemTable
                  problems={filteredProblems}
                  solvedIdSet={solvedIdSet}
                  activeTag={filters.tag}
                  onTagClick={(tag) => handleFilterChange('tag', tag)}
                />
                <ProblemCardList
                  problems={filteredProblems}
                  solvedIdSet={solvedIdSet}
                  activeTag={filters.tag}
                  onTagClick={(tag) => handleFilterChange('tag', tag)}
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
