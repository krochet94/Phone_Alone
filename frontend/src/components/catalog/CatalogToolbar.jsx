import React from "react";
import { PRESETS, SORTS, presetActive } from "./filterState";

// Quick filter chips and the sort menu above the product grid.
const CatalogToolbar = ({ filters, sort, onPreset, onSort }) => (
  <div className="catalog-toolbar">
    <div className="catalog-presets" role="group" aria-label="Quick filters">
      {PRESETS.map((preset) => (
        <button
          key={preset.label}
          type="button"
          className="preset-chip"
          aria-pressed={presetActive(filters, preset)}
          onClick={() => onPreset(preset)}
        >
          {preset.label}
        </button>
      ))}
    </div>
    <div className="catalog-sort">
      <label htmlFor="sort_by" className="small text-muted me-2">Sort by</label>
      <select id="sort_by" className="form-select form-select-sm" value={sort} onChange={(e) => onSort(e.target.value)}>
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
    </div>
  </div>
);

export default CatalogToolbar;
