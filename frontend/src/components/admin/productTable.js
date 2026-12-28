// Search, filter and sort rules for the admin All Products table. Pure, so the
// page stays about layout and the rules are tested on their own.
import { lowStock } from "./dashboardStats";

const byName = (a, b) => String(a.name).localeCompare(String(b.name));
const num = (v) => Number(v) || 0;

export const SORTS = [
  { value: "name", label: "Name (A–Z)", compare: byName },
  { value: "price-desc", label: "Price: high to low", compare: (a, b) => num(b.price) - num(a.price) },
  { value: "price-asc", label: "Price: low to high", compare: (a, b) => num(a.price) - num(b.price) },
  { value: "stock-asc", label: "Stock: lowest first", compare: (a, b) => num(a.stock) - num(b.stock) },
  { value: "rating-desc", label: "Top rated", compare: (a, b) => num(b.rating) - num(a.rating) },
  { value: "reviews-desc", label: "Most reviews", compare: (a, b) => num(b.numOfReviews) - num(a.numOfReviews) },
];

export const DEFAULT_FILTERS = { query: "", brand: "", sort: "name", lowOnly: false };

// Brands that have at least one product, A–Z.
export const brandsOf = (products = []) =>
  [...new Set(products.map((p) => p.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b));

// Ids of the products the dashboard calls low on stock.
export const lowStockIds = (products = []) => new Set(lowStock(products).map((p) => p._id));

export function filterProducts(products = [], { query = "", brand = "", sort = "name", lowOnly = false } = {}) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const low = lowOnly ? lowStockIds(products) : null;
  const compare = (SORTS.find((s) => s.value === sort) || SORTS[0]).compare;
  return products
    .filter((p) => !brand || p.brand === brand)
    .filter((p) => !low || low.has(p._id))
    .filter((p) => {
      const text = `${p.name} ${p.brand} ${p._id}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => compare(a, b) || byName(a, b));
}

// Width of a stock bar in percent of the fullest shelf (a sliver stays visible at 0).
export function stockPercent(stock, maxStock) {
  if (!maxStock) return 0;
  return Math.max(0, Math.min(100, Math.round((num(stock) / maxStock) * 100)));
}
