export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function debounce(fn, delay = 300) {
  let timerId = null;
  return (...args) => {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

export function groupBy(items = [], key) {
  return items.reduce((acc, item) => {
    const groupKey = typeof key === 'function' ? key(item) : item?.[key];
    const bucket = groupKey ?? 'Other';
    if (!acc[bucket]) acc[bucket] = [];
    acc[bucket].push(item);
    return acc;
  }, {});
}

export function calculateAccuracy(correctCount, totalCount) {
  const total = Number(totalCount) || 0;
  if (total <= 0) return 0;
  return Math.round(((Number(correctCount) || 0) / total) * 100);
}
