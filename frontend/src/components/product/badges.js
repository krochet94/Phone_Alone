import { isFoldable } from "../../lib/specs";

// Up to two small labels for a product card, most useful first.
export function productBadges(product) {
  const out = [];
  const stock = Number(product.stock);
  if (stock === 0) out.push({ label: "Out of stock", tone: "muted" });
  else if (stock > 0 && stock <= 5) out.push({ label: `Only ${stock} left`, tone: "warn" });
  if (product.rating >= 4.6 && product.numOfReviews >= 2) out.push({ label: "Top rated", tone: "gold" });
  if (isFoldable(product)) out.push({ label: "Foldable", tone: "plain" });
  return out.slice(0, 2);
}
