// Phones to show under a product: same brand or a similar price, closest
// price first, never the phone itself.
export function relatedPhones(product, catalog, limit = 4) {
  if (!product?._id) return [];
  const price = Number(product.price) || 0;
  return catalog
    .filter((p) => p._id !== product._id)
    .map((p) => ({ p, gap: Math.abs((Number(p.price) || 0) - price) / Math.max(price, 1), brand: p.brand === product.brand }))
    .filter(({ gap, brand }) => brand || gap <= 0.3)
    .sort((a, b) => Number(b.brand) - Number(a.brand) || a.gap - b.gap)
    .slice(0, limit)
    .map(({ p }) => p);
}
