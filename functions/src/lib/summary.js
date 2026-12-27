// The light product shape for lists that need every phone at once (compare,
// wishlist, the phone finder, related phones): no reviews, no description.
const { serializeDoc } = require("./serialize");

function productSummary(snap) {
  const p = serializeDoc(snap);
  return {
    _id: p._id,
    name: p.name,
    brand: p.brand,
    price: p.price,
    rating: p.rating || 0,
    numOfReviews: p.numOfReviews || 0,
    stock: p.stock,
    specs: p.specs || {},
    images: (p.images || []).slice(0, 2),
    room: p.room || null,
    createdAt: p.createdAt,
  };
}

module.exports = { productSummary };
