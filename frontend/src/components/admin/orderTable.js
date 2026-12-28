// Search, status filter and sort rules for the admin All Orders table. Pure, so
// the page stays about layout and the rules are tested on their own.
import { STATUSES, stepIndex } from "./orderStatus";

const num = (v) => Number(v) || 0;
const time = (v) => {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isNaN(t) ? 0 : t;
};

export const SORTS = [
  { value: "newest", label: "Newest first", compare: (a, b) => time(b.createdAt) - time(a.createdAt) },
  { value: "oldest", label: "Oldest first", compare: (a, b) => time(a.createdAt) - time(b.createdAt) },
  { value: "amount-desc", label: "Amount: high to low", compare: (a, b) => num(b.totalPrice) - num(a.totalPrice) },
  { value: "amount-asc", label: "Amount: low to high", compare: (a, b) => num(a.totalPrice) - num(b.totalPrice) },
];

export const DEFAULT_FILTERS = { query: "", status: "", sort: "newest" };

// The status an order counts under (old or odd values count as Processing).
export const statusOf = (order) => STATUSES[stepIndex(order && order.orderStatus)];

// { "": all, Processing: n, Shipped: n, Delivered: n } for the filter chips.
export function statusCounts(orders = []) {
  const counts = { "": orders.length };
  STATUSES.forEach((s) => (counts[s] = 0));
  orders.forEach((o) => (counts[statusOf(o)] += 1));
  return counts;
}

// Pieces in an order (a line with quantity 3 counts as 3).
export const itemCount = (order) =>
  (order.orderItems || []).reduce((sum, item) => sum + (num(item.quantity) || 1), 0);

export function filterOrders(orders = [], { query = "", status = "", sort = "newest" } = {}) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const compare = (SORTS.find((s) => s.value === sort) || SORTS[0]).compare;
  return orders
    .filter((o) => !status || statusOf(o) === status)
    .filter((o) => {
      const user = o.user || {};
      const text = `${o._id} ${user.name || ""} ${user.email || ""}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => compare(a, b) || String(a._id).localeCompare(String(b._id)));
}

// Short, readable order number for the table ("#A1B2C3").
export const shortId = (id) => `#${String(id || "").slice(-6).toUpperCase()}`;
