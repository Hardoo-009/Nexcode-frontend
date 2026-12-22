export const DEFAULT_PROBLEM_FILTERS = {
  difficulty: 'all',
  tag: 'all',
  status: 'all',
};

export function normalizeTags(tags) {
  if (!tags) return [];

  const rawList = Array.isArray(tags) ? tags : String(tags).split(',');
  const seen = new Set();
  const normalized = [];

  for (const item of rawList) {
    const clean = String(item ?? '')
      .trim()
      .toLowerCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }

  return normalized;
}

export function buildSolvedIdSet(solvedProblems) {
  if (!Array.isArray(solvedProblems)) return new Set();
  const ids = new Set();
  for (const item of solvedProblems) {
    const rawId =
      item && typeof item === 'object' ? item._id ?? item.id : item;
    if (rawId !== undefined && rawId !== null && String(rawId).trim() !== '') {
      ids.add(String(rawId));
    }
  }
  return ids;
}

export function isProblemFilterActive(filters = DEFAULT_PROBLEM_FILTERS, searchQuery = '') {
  return (
    (filters.status ?? 'all') !== 'all' ||
    (filters.difficulty ?? 'all') !== 'all' ||
    (filters.tag ?? 'all') !== 'all' ||
    String(searchQuery ?? '').trim() !== ''
  );
}

export function filterProblems(
  problems = [],
  { filters = DEFAULT_PROBLEM_FILTERS, searchQuery = '', solvedIdSet = new Set() } = {},
) {
  if (!Array.isArray(problems)) return [];

  const targetDifficulty = String(filters.difficulty ?? 'all')
    .trim()
    .toLowerCase();
  const targetTag = String(filters.tag ?? 'all')
    .trim()
    .toLowerCase();
  const targetStatus = String(filters.status ?? 'all')
    .trim()
    .toLowerCase();
  const normalizedSearch = String(searchQuery ?? '')
    .trim()
    .toLowerCase();

  return problems.filter((problem) => {
    if (!problem || typeof problem !== 'object') return false;

    const problemDifficulty = String(problem.difficulty ?? '')
      .trim()
      .toLowerCase();
    const difficultyMatch =
      targetDifficulty === 'all' || problemDifficulty === targetDifficulty;

    const problemTags = normalizeTags(problem.tags);
    const tagMatch = targetTag === 'all' || problemTags.includes(targetTag);

    const problemId = problem._id !== undefined && problem._id !== null ? String(problem._id) : '';
    const isSolved = problemId !== '' && solvedIdSet.has(problemId);
    const statusMatch =
      targetStatus === 'all' ||
      (targetStatus === 'solved' && isSolved) ||
      (targetStatus === 'unsolved' && !isSolved);

    const searchMatch =
      !normalizedSearch ||
      String(problem.title ?? '')
        .toLowerCase()
        .includes(normalizedSearch);

    return difficultyMatch && tagMatch && statusMatch && searchMatch;
  });
}
