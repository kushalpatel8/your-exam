import { useCallback, useMemo, useState } from 'react';

export function usePagination(
  items = [],
  { initialPage = 1, pageSize = 10 } = {}
) {
  const [page, setPage] = useState(initialPage);

  const safePageSize = Math.max(1, pageSize);
  const totalItems = Array.isArray(items) ? items.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const paginatedItems = useMemo(() => {
    if (!Array.isArray(items) || items.length === 0) return [];
    const start = (currentPage - 1) * safePageSize;
    return items.slice(start, start + safePageSize);
  }, [items, currentPage, safePageSize]);

  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  const goToPage = useCallback(
    (targetPage) => {
      const clamped = Math.min(Math.max(1, targetPage), totalPages);
      setPage(clamped);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  return {
    currentPage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    paginatedItems,
    hasNextPage,
    hasPrevPage,
    goToPage,
    nextPage,
    prevPage,
    resetPage,
  };
}

export default usePagination;
