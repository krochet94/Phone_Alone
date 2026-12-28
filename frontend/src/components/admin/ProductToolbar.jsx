import React from "react";
import { SORTS } from "./productTable";

// Search, brand filter, sort and the low-stock toggle above the products table.
const ProductToolbar = ({ filters, onChange, brands, lowCount }) => {
  const set = (key) => (e) =>
    onChange({ ...filters, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="product-toolbar" role="search" aria-label="Filter products">
      <div className="product-toolbar-search">
        <label htmlFor="admin-product-search" className="form-label">Search</label>
        <input
          id="admin-product-search"
          type="search"
          className="form-control"
          placeholder="Name, brand or ID"
          value={filters.query}
          onChange={set("query")}
        />
      </div>
      <div>
        <label htmlFor="admin-product-brand" className="form-label">Brand</label>
        <select id="admin-product-brand" className="form-select" value={filters.brand} onChange={set("brand")}>
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="admin-product-sort" className="form-label">Sort</label>
        <select id="admin-product-sort" className="form-select" value={filters.sort} onChange={set("sort")}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <div className="form-check form-switch product-toolbar-low">
        <input
          id="admin-product-low"
          type="checkbox"
          role="switch"
          className="form-check-input"
          checked={filters.lowOnly}
          onChange={set("lowOnly")}
        />
        <label htmlFor="admin-product-low" className="form-check-label">
          Low stock only <span className="badge rounded-pill text-bg-danger ms-1">{lowCount}</span>
        </label>
      </div>
    </div>
  );
};

export default ProductToolbar;
