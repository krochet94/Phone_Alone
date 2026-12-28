// Catalog search/filter/pagination. Firestore has no full-text search and
// limited range queries, and the catalog is small, so the API filters in memory.
const RES_PER_PAGE = 8;
const RANGE_FIELDS = ["price", "rating", "specs.memory", "specs.storage", "specs.battery"];
const OPERATORS = {
  gt: (a, b) => a > b,
  gte: (a, b) => a >= b,
  lt: (a, b) => a < b,
  lte: (a, b) => a <= b,
};

const getPath = (obj, path) =>
  path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);

// Accepts both `price[gte]=1` (flat keys) and `{ price: { gte: 1 } }` shapes.
function parseRanges(query) {
  const ranges = [];
  for (const [key, value] of Object.entries(query)) {
    const flat = key.match(/^([\w.]+)\[(gt|gte|lt|lte)\]$/);
    if (flat) {
      ranges.push({ field: flat[1], op: flat[2], value });
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      for (const [op, v] of Object.entries(value)) {
        ranges.push({ field: key, op, value: v });
      }
    }
  }
  return ranges.filter(
    (r) =>
      RANGE_FIELDS.includes(r.field) &&
      OPERATORS[r.op] &&
      r.value !== "" &&
      !Number.isNaN(Number(r.value))
  );
}

function filterProducts(products, query = {}) {
  const keyword = String(query.keyword || "").trim().toLowerCase();
  const brand = query.brand ? String(query.brand) : "";
  const ranges = parseRanges(query);
  const foldable = query.foldable === "1" || query.foldable === "true";

  return products.filter((product) => {
    if (keyword && !product.name.toLowerCase().includes(keyword)) return false;
    if (brand && product.brand !== brand) return false;
    if (foldable && !isFoldable(product)) return false;
    return ranges.every(({ field, op, value }) =>
      OPERATORS[op](Number(getPath(product, field) ?? 0), Number(value))
    );
  });
}

// Flip phones and foldables, told apart by name (the catalog has no form
// field). The frontend uses the same rule (lib/specs.js isFoldable).
const isFoldable = (product) => /\b(fold|flip|razr)/i.test(product?.name || "");

// Catalog order. The list arrives newest first, which is also the default.
const SORTS = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || (b.numOfReviews || 0) - (a.numOfReviews || 0),
};

function sortProducts(products, sort) {
  const compare = SORTS[sort];
  return compare ? [...products].sort(compare) : products;
}

function paginate(items, page, perPage = RES_PER_PAGE) {
  const current = Math.max(1, Number.parseInt(page, 10) || 1);
  return items.slice((current - 1) * perPage, current * perPage);
}

module.exports = { RES_PER_PAGE, filterProducts, isFoldable, paginate, parseRanges, sortProducts };
