import React from "react";
import { SORTS } from "./reviewFeed";

// Phone picker, search and sort above the reviews feed.
const ReviewToolbar = ({ product, onProduct, options, filters, onChange }) => {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="product-toolbar review-toolbar" role="search" aria-label="Filter reviews">
      <div>
        <label htmlFor="admin-review-product" className="form-label">Phone</label>
        <select
          id="admin-review-product"
          className="form-select"
          value={product}
          onChange={(e) => onProduct(e.target.value)}
        >
          <option value="">All phones</option>
          {options.map((o) => (
            <option key={o._id} value={o._id}>
              {o.name} ({o.count})
            </option>
          ))}
        </select>
      </div>
      <div className="product-toolbar-search">
        <label htmlFor="admin-review-search" className="form-label">Search</label>
        <input
          id="admin-review-search"
          type="search"
          className="form-control"
          placeholder="Reviewer, comment or phone"
          value={filters.query}
          onChange={set("query")}
        />
      </div>
      <div>
        <label htmlFor="admin-review-sort" className="form-label">Sort</label>
        <select id="admin-review-sort" className="form-select" value={filters.sort} onChange={set("sort")}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default ReviewToolbar;
