import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import AppNavbar from '../components/app/AppNavbar';
import Container from '../components/landing/Container';
import ProblemCardList from '../components/problems/ProblemCardList';
import ProblemFilters from '../components/problems/ProblemFilters';
import ProblemsSkeleton from '../components/problems/ProblemsSkeleton';
import ProblemsStatePanel from '../components/problems/ProblemsStatePanel';
import ProblemTable from '../components/problems/ProblemTable';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [problemsError, setProblemsError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all',
  });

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
      setProblemsError('Check your connection and try again.');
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
          setProblemsError('Check your connection and try again.');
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
    setSolvedProblems([]); // Clear solved problems on logout
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({ difficulty: 'all', tag: 'all', status: 'all' });
    setSearchQuery('');
  };

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.difficulty !== 'all' ||
    filters.tag !== 'all' ||
    searchQuery.trim() !== '';

  const solvedIdSet = useMemo(
    () => new Set(solvedProblems.map((sp) => sp._id)),
    [solvedProblems],
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProblems = problems.filter((problem) => {
    const difficultyMatch =
      filters.difficulty === 'all' || problem.difficulty === filters.difficulty;

    const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;

    const isSolved = solvedIdSet.has(problem._id);

    const statusMatch =
      filters.status === 'all' || (filters.status === 'solved' && isSolved);

    const searchMatch =
      !normalizedSearch ||
      String(problem.title || '')
        .toLowerCase()
        .includes(normalizedSearch);

    return difficultyMatch && tagMatch && statusMatch && searchMatch;
  });

  const solvedCount = problems.filter((p) => solvedIdSet.has(p._id)).length;

  return (
    <div className="min-h-screen bg-bg text-text">
      <AppNavbar user={user} onLogout={handleLogout} />

      {/* Main Content */}
      <main>
        <Container className="pb-12">
          {/* Compact Page Header */}
          <div className="flex flex-col gap-3 pt-8 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-text md:text-[32px]">
                Problems
              </h1>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-text-muted">
                Filter by difficulty or topic, open a problem, and run your
                solution on Judge0 CE.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
              {hasActiveFilters && (
                <span className="rounded-[4px] border border-border bg-surface px-2.5 py-1 text-text-muted">
                  Showing {filteredProblems.length} of {problems.length}
                </span>
              )}
              <span className="rounded-[4px] border border-border bg-surface px-2.5 py-1 text-text">
                {solvedCount} / {problems.length} solved
              </span>
            </div>
          </div>

          {/* Filter Bar */}
          <ProblemFilters
            filters={filters}
            searchQuery={searchQuery}
            onFilterChange={handleFilterChange}
            onSearchChange={setSearchQuery}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {/* Problems List */}
          {loadingProblems ? (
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
              />
              <ProblemCardList
                problems={filteredProblems}
                solvedIdSet={solvedIdSet}
              />
            </>
          )}
        </Container>
      </main>
    </div>
  );
}

export default Homepage;
