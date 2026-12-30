import Button from './Button';

const Pagination = ({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  hasPrevPage,
  hasNextPage,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-4 pt-4">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onPrev} disabled={!hasPrevPage}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" onClick={onNext} disabled={!hasNextPage}>
          Next
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
