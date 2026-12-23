export function normalizeTags(tags) {
  if (!tags) return [];
  const rawList = Array.isArray(tags) ? tags : [tags];
  return rawList
    .flatMap((entry) => String(entry || '').split(','))
    .map((tag) => tag.trim())
    .filter(Boolean);
}
