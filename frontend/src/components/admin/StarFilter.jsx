import React from "react";
import Rating from "../layouts/Rating";
import { plural } from "../../lib/format";
import { barPercent } from "./reviewFeed";

// Average, totals and a star distribution whose bars filter the feed.
const StarFilter = ({ summary, stars, onStars }) => {
  const max = Math.max(0, ...summary.counts.map((c) => c.count));
  return (
    <section className="review-summary" aria-label="Ratings summary">
      <div className="review-average">
        <span className="review-average-number">{summary.average.toFixed(1)}</span>
        <Rating value={summary.average} />
        <span className="review-average-note">
          {plural(summary.total, "review")}
          {summary.hidden > 0 && ` · ${summary.hidden} demo, not counted`}
        </span>
      </div>
      <div className="review-stars" role="group" aria-label="Filter by stars">
        <button
          type="button"
          className="review-star-all"
          aria-pressed={stars === 0}
          onClick={() => onStars(0)}
        >
          All stars
        </button>
        {summary.counts.map(({ stars: n, count }) => (
          <button
            key={n}
            type="button"
            className={`review-star-row${n <= 2 ? " is-low" : ""}`}
            aria-pressed={stars === n}
            aria-label={`${n} stars: ${count}`}
            onClick={() => onStars(stars === n ? 0 : n)}
          >
            <span className="review-star-label" aria-hidden="true">{n}★</span>
            <span className="review-star-bar" aria-hidden="true">
              <span style={{ width: `${barPercent(count, max)}%` }} />
            </span>
            <span className="review-star-count" aria-hidden="true">{count}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default StarFilter;
