export function formatRuntime(runtimeSec) {
  if (runtimeSec === null || runtimeSec === undefined || runtimeSec === '') {
    return '—';
  }
  const num = Number(runtimeSec);
  if (!Number.isFinite(num) || num < 0) return '—';
  if (num < 1) {
    return `${Math.round(num * 1000)} ms`;
  }
  return `${num.toFixed(2)} s`;
}

export function formatMemory(memoryKb) {
  if (memoryKb === null || memoryKb === undefined || memoryKb === '') {
    return '—';
  }
  const num = Number(memoryKb);
  if (!Number.isFinite(num) || num < 0) return '—';
  if (num >= 1024) {
    return `${(num / 1024).toFixed(1)} MB`;
  }
  return `${Math.round(num)} KB`;
}
