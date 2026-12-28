import React from "react";
import Rating from "../layouts/Rating";

// How many reviews gave each star count (ratings round to the nearest star).
export function ratingCounts(reviews = []) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    counts[star] += 1;
  });
  return counts;
}

const RatingBars = ({ rating, reviews = [] }) => {
  const counts = ratingCounts(reviews);
  const total = reviews.length;
  return (
    <div className="rating-summary">
      <div className="rating-summary-score">
        <span className="rating-big">{Number(rating || 0).toFixed(1)}</span>
        <Rating value={rating} reviews={total} />
      </div>
      <ul className="rating-bars list-unstyled mb-0">
        {[5, 4, 3, 2, 1].map((star) => {
          const pct = total ? Math.round((counts[star] / total) * 100) : 0;
          return (
            <li key={star}>
              <span className="rating-bar-label">{star} star</span>
              <span className="rating-bar" aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </span>
              <span className="rating-bar-count">
                {counts[star]}
                <span className="visually-hidden"> {counts[star] === 1 ? "review" : "reviews"} ({pct}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default RatingBars;
