import React from "react";
import { plural } from "../../lib/format";

// Ratings are 0 to 5. The stars are drawn in CSS; screen readers get the number.
const Rating = ({ value = 0, reviews }) => {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const rounded = Math.round(rating * 10) / 10;

  return (
    <div className="ratings">
      <div className="rating-outer" role="img" aria-label={`Rated ${rounded} out of 5`}>
        <div className="rating-inner" style={{ width: `${(rating / 5) * 100}%` }}></div>
      </div>
      {reviews !== undefined && <span className="no_of_reviews">({plural(reviews, "review")})</span>}
    </div>
  );
};

export default Rating;
