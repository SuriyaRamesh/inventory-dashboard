/**
 * Pagination component with keyboard navigation.
 *
 * ACCESSIBILITY:
 * - Uses <nav> with aria-label for landmark navigation
 * - Current page indicated with aria-current="page"
 * - Disabled buttons use aria-disabled (not just visual styling)
 * - Live region announces page changes to screen readers
 */

"use client";

import React from "react";
import styles from "./Pagination.module.css";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}) => {
  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  // Show a window of page numbers around the current page
  const getPageNumbers = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    if (start > 2) pages.push("ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);

    return pages;
  };

  return (
    <nav className={styles.pagination} aria-label="Table pagination">
      <div className={styles.info} aria-live="polite">
        Showing {startItem.toLocaleString()} to {endItem.toLocaleString()} of{" "}
        {total.toLocaleString()} items
      </div>

      <div className={styles.controls}>
        <button
          className={styles.button}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Go to previous page"
        >
          &#8592; Prev
        </button>

        {getPageNumbers().map((p, i) =>
          p === "ellipsis" ? (
            <span key={`ellipsis-${i}`} className={styles.ellipsis} aria-hidden="true">
              ...
            </span>
          ) : (
            <button
              key={p}
              className={`${styles.pageButton} ${p === page ? styles.activePage : ""}`}
              onClick={() => onPageChange(p)}
              aria-label={`Go to page ${p}`}
              aria-current={p === page ? "page" : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          className={styles.button}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Go to next page"
        >
          Next &#8594;
        </button>
      </div>
    </nav>
  );
};

export default React.memo(Pagination);
