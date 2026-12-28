import React from "react";
import { SORTS } from "./orderTable";
import { STATUSES, statusTone } from "./orderStatus";

const CHIPS = [{ value: "", label: "All" }, ...STATUSES.map((s) => ({ value: s, label: s }))];

// Status filter chips, search and sort above the orders table.
const OrderToolbar = ({ filters, onChange, counts }) => {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="admin-toolbar" role="search" aria-label="Filter orders">
      <div className="admin-toolbar-chips" role="group" aria-label="Order status">
        {CHIPS.map((c) => (
          <button
            key={c.label}
            type="button"
            className={`filter-chip${c.value ? ` is-${statusTone(c.value)}` : ""}`}
            aria-pressed={filters.status === c.value}
            onClick={() => set("status", c.value)}
          >
            {c.label} <span className="filter-chip-count">{counts[c.value] || 0}</span>
          </button>
        ))}
      </div>
      <div className="admin-toolbar-row">
        <div className="admin-toolbar-search">
          <label htmlFor="admin-order-search" className="form-label">Search</label>
          <input
            id="admin-order-search"
            type="search"
            className="form-control"
            placeholder="Order ID, customer or email"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="admin-order-sort" className="form-label">Sort</label>
          <select id="admin-order-sort" className="form-select" value={filters.sort} onChange={(e) => set("sort", e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default OrderToolbar;
