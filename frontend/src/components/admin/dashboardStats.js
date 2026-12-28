// Numbers for the admin dashboard, worked out from the order and product lists.
const MONTH = new Intl.DateTimeFormat("en-US", { month: "short" });
export const LOW_STOCK = 5;

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

// Revenue per calendar month for the last `months` months, oldest first.
export function revenueByMonth(orders = [], now = new Date(), months = 6) {
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ key: monthKey(d), label: MONTH.format(d), total: 0, count: 0 });
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));
  orders.forEach((o) => {
    const d = new Date(o.paidAt || o.createdAt);
    const bucket = !Number.isNaN(d.getTime()) && byKey[monthKey(d)];
    if (bucket) {
      bucket.total += Number(o.totalPrice) || 0;
      bucket.count += 1;
    }
  });
  return buckets;
}

export function orderKpis(orders = [], totalAmount = 0) {
  const count = orders.length;
  const customers = new Set(orders.map((o) => o.user?._id || o.user).filter(Boolean)).size;
  const byStatus = orders.reduce((acc, o) => ({ ...acc, [o.orderStatus]: (acc[o.orderStatus] || 0) + 1 }), {});
  return { revenue: totalAmount, count, average: count ? totalAmount / count : 0, customers, byStatus };
}

// Products with little or no stock, emptiest first.
export const lowStock = (products = []) =>
  products.filter((p) => Number(p.stock) <= LOW_STOCK).sort((a, b) => a.stock - b.stock);
