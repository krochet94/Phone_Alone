const { isDemoReview } = require("./demo");

// A product's public rating and review count. Demo-account reviews are stored
// but never counted, so the public demo login cannot move a product's stars.
function reviewTotals(reviews) {
  const counted = reviews.filter((r) => !isDemoReview(r));
  return {
    numOfReviews: counted.length,
    rating: counted.length === 0 ? 0 : counted.reduce((sum, r) => sum + r.rating, 0) / counted.length,
  };
}

// Flattens serialized products into one review list for the admin feed: each
// review carries a small copy of its phone. Newest first; undated reviews
// (written before reviews had dates) go last.
function reviewFeed(products) {
  return products
    .flatMap((p) =>
      (p.reviews || []).map((review) => ({
        ...review,
        product: {
          _id: p._id,
          name: p.name,
          brand: p.brand || "",
          picture: (p.images && p.images[0] && p.images[0].url) || "",
          room: p.room || null,
        },
      }))
    )
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

module.exports = { reviewFeed, reviewTotals };
