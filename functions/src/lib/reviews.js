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

module.exports = { reviewTotals };
