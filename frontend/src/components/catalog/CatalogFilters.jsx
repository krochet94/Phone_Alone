import React from "react";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { MAX_PRICE } from "./filterState";

const Choice = ({ id, label, value, onChange, children, className = "filter-group" }) => (
  <div className={className}>
    <label htmlFor={id} className="filter-label">{label}</label>
    <select className="form-select" id={id} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {children}
    </select>
  </div>
);

const gb = (n) => (n >= 1024 ? `${n / 1024} TB+` : `${n} GB+`);

// The filter sidebar. `onChange` takes the changed fields only.
const CatalogFilters = ({ filters, brands, active, onChange, onReset }) => (
  <div className="filters">
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h2 id="filters_heading" className="h6 mb-0">Filters</h2>
      {active && (
        <button type="button" className="btn btn-link btn-sm p-0" onClick={onReset}>
          Clear all
        </button>
      )}
    </div>

    <fieldset className="filter-group">
      <legend className="filter-label">Price</legend>
      <div className="px-2">
        <Slider range min={1} max={MAX_PRICE} value={filters.price} onChange={(price) => onChange({ price })}
          ariaLabelForHandle={["Minimum price", "Maximum price"]} />
      </div>
      <p className="small text-muted mt-2 mb-0">
        ${filters.price[0].toLocaleString()} to ${filters.price[1].toLocaleString()}
      </p>
    </fieldset>

    <div className="filter-group">
      <label htmlFor="brand_filter" className="filter-label">Brand</label>
      <select className="form-select" id="brand_filter" value={filters.brand} onChange={(e) => onChange({ brand: e.target.value })}>
        <option value="">All brands</option>
        {brands.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
    </div>

    <Choice id="rating_filter" label="Minimum rating" value={filters.rating} onChange={(rating) => onChange({ rating })}>
      <option value={0}>Any rating</option>
      {[1, 2, 3, 4, 5].map((star) => (
        <option key={star} value={star}>{star === 5 ? "5 stars" : `${star}+ stars`}</option>
      ))}
    </Choice>

    <Choice id="memory_filter" label="Minimum memory (RAM)" value={filters.memory} onChange={(memory) => onChange({ memory })}>
      <option value={0}>Any</option>
      {[4, 6, 8, 12, 16].map((ram) => (
        <option key={ram} value={ram}>{ram} GB+</option>
      ))}
    </Choice>

    <Choice id="storage_filter" label="Minimum storage" value={filters.storage} onChange={(storage) => onChange({ storage })}>
      <option value={0}>Any</option>
      {[64, 128, 256, 512, 1024].map((rom) => (
        <option key={rom} value={rom}>{gb(rom)}</option>
      ))}
    </Choice>

    <Choice id="battery_filter" label="Minimum battery" value={filters.battery} onChange={(battery) => onChange({ battery })}>
      <option value={0}>Any</option>
      {[4500, 5000, 5500, 6000].map((mah) => (
        <option key={mah} value={mah}>{mah.toLocaleString("en-US")} mAh+</option>
      ))}
    </Choice>

    <div className="form-check mb-0">
      <input className="form-check-input" type="checkbox" id="foldable_filter" checked={filters.foldable}
        onChange={(e) => onChange({ foldable: e.target.checked })} />
      <label className="form-check-label" htmlFor="foldable_filter">Foldables and flips only</label>
    </div>
  </div>
);

export default CatalogFilters;
