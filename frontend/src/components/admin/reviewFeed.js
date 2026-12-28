// Filter, sort and summary rules for the admin reviews feed. Pure, so the page
// stays about layout and the rules are tested on their own.

// Reviews at or below this are flagged (same line as the sidebar badge).
export const LOW_RATING = 2;

const ms = (review) => {
  const t = Date.parse(review.createdAt || "");
  return Number.isNaN(t) ? 0 : t;
};

// Date order; undated reviews (written before reviews had dates) always last.
const byDate = (direction) => (a, b) => {
  const x = ms(a);
  const y = ms(b);
  if (x === y) return 0;
  if (!x) return 1;
  if (!y) return -1;
  return direction * (x - y);
};

const newest = byDate(-1);
const productName = (r) => String(r.product?.name || "");

export const SORTS = [
  { value: "newest", label: "Newest first", compare: newest },
  { value: "oldest", label: "Oldest first", compare: byDate(1) },
  { value: "lowest", label: "Lowest rating", compare: (a, b) => a.rating - b.rating },
  { value: "highest", label: "Highest rating", compare: (a, b) => b.rating - a.rating },
  { value: "phone", label: "Phone (A–Z)", compare: (a, b) => productName(a).localeCompare(productName(b)) },
];

export const DEFAULT_FILTERS = { stars: 0, query: "", sort: "newest" };

export const reviewKey = (r) => `${r.product?._id}:${r._id || r.user}`;
export const isLow = (r) => Number(r.rating) <= LOW_RATING;

// Reviews of one phone ("" = every phone).
export const forProduct = (reviews = [], productId = "") =>
  productId ? reviews.filter((r) => r.product?._id === productId) : reviews;

export function filterReviews(reviews = [], { stars = 0, query = "", sort = "newest" } = {}) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const compare = (SORTS.find((s) => s.value === sort) || SORTS[0]).compare;
  return reviews
    .filter((r) => !stars || Math.round(Number(r.rating)) === stars)
    .filter((r) => {
      const text = `${r.name} ${r.comment} ${productName(r)} ${r.product?.brand || ""}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => compare(a, b) || newest(a, b));
}

// How many reviews have each star count, 5 down to 1, plus the public average
// (demo reviews are stored but never counted, as on the storefront).
export function starSummary(reviews = []) {
  const counts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.round(Number(r.rating)) === stars).length,
  }));
  const counted = reviews.filter((r) => !r.demo);
  const average = counted.length ? counted.reduce((sum, r) => sum + Number(r.rating), 0) / counted.length : 0;
  return { counts, average, total: reviews.length, hidden: reviews.length - counted.length };
}

// Phones for the picker, A–Z, with their review counts. Every phone in the
// catalog can be picked (a linked phone may have no reviews yet); phones that
// only appear in the feed are added too.
export function productOptions(reviews = [], products = []) {
  const options = new Map(products.map((p) => [p._id, { _id: p._id, name: p.name, count: 0 }]));
  for (const r of reviews) {
    const id = r.product?._id;
    if (!id) continue;
    if (!options.has(id)) options.set(id, { _id: id, name: r.product.name || id, count: 0 });
    options.get(id).count += 1;
  }
  return [...options.values()].sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

// Share of the biggest star bucket, for the distribution bars.
export const barPercent = (count, max) => (max ? Math.round((count / max) * 100) : 0);
