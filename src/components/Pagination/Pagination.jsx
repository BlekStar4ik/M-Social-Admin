import styles from './Pagination.module.scss';

export default function Pagination({
  page,
  totalPages,
  totalCount,
  onPageChange,
  limit,
  onLimitChange,
}) {
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    if (start > 2) {
      pages.push('left-ellipsis');
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    if (end < totalPages - 1) {
      pages.push('right-ellipsis');
    }

    pages.push(totalPages);
    return pages;
  };

  if (totalPages <= 1 && !onLimitChange) return null;

  const startNum = (page - 1) * limit + 1;
  const endNum = Math.min(page * limit, totalCount);

  return (
    <div className={styles.pagination}>
      <div className={styles.pages}>
        <button
          className={`${styles.pageBtn} ${styles.navBtn} ${page <= 1 ? styles.disabled : ''}`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          &lt; НАЗАД
        </button>
        {getPageNumbers().map((p, idx) =>
          typeof p === 'string' ? (
            <span key={`dots-${idx}`} className={styles.dots}>
              ...
            </span>
          ) : (
            <button
              key={p}
              className={`${styles.pageBtn} ${p === page ? styles.active : ''}`}
              onClick={() => p !== page && onPageChange(p)}
              disabled={p === page}
            >
              {p}
            </button>
          )
        )}
        <button
          className={`${styles.pageBtn} ${styles.navBtn} ${page >= totalPages ? styles.disabled : ''}`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          ДАЛЕЕ &gt;
        </button>
      </div>
      {onLimitChange && (
        <div className={styles.info}>
          <span>Строк на странице: </span>
          <select value={limit} onChange={(e) => onLimitChange(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className={styles.count}>
            {startNum}-{endNum} из {totalCount}
          </span>
        </div>
      )}
    </div>
  );
}
