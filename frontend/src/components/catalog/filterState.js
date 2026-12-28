// The catalog's filter state, its quick presets and sort options.
export const MAX_PRICE = 2000;

export const DEFAULT_FILTERS = {
  price: [1, MAX_PRICE],
  brand: "",
  rating: 0,
  memory: 0,
  storage: 0,
  battery: 0,
  foldable: false,
};

export const SORTS = [
  { value: "", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export const PRESETS = [
  { label: "Under $300", filters: { price: [1, 300] } },
  { label: "Big battery", filters: { battery: 5500 } },
  { label: "Foldables", filters: { foldable: true } },
  { label: "Top rated", filters: { rating: 4 } },
  { label: "256 GB+", filters: { storage: 256 } },
];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const isFiltered = (filters) => !same(filters, DEFAULT_FILTERS);

// A preset is on when the filters are exactly the defaults plus the preset.
export const presetActive = (filters, preset) => same(filters, { ...DEFAULT_FILTERS, ...preset.filters });
