import React from "react";
import { Pagination } from "react-bootstrap";

const MAX_VISIBLE = 5;

// Up to five page numbers around the current page, with first/prev/next/last.
export function visiblePages(current, total) {
  let start = Math.max(1, current - Math.floor(MAX_VISIBLE / 2));
  const end = Math.min(total, start + MAX_VISIBLE - 1);
  if (end - start + 1 < MAX_VISIBLE) start = Math.max(1, end - MAX_VISIBLE + 1);
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
}

const CatalogPages = ({ current, total, onChange }) => {
  const go = (page) => page !== current && page >= 1 && page <= total && onChange(page);
  return (
    <nav className="floors-pages" aria-label="Product pages">
      <Pagination>
        <Pagination.First onClick={() => go(1)} disabled={current === 1} />
        <Pagination.Prev onClick={() => go(current - 1)} disabled={current === 1} />
        {visiblePages(current, total).map((page) => (
          <Pagination.Item key={page} active={page === current} onClick={() => go(page)}>
            {page}
          </Pagination.Item>
        ))}
        <Pagination.Next onClick={() => go(current + 1)} disabled={current === total} />
        <Pagination.Last onClick={() => go(total)} disabled={current === total} />
      </Pagination>
    </nav>
  );
};

export default CatalogPages;
