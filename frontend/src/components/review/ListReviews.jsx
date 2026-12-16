import React from "react";
import Rating from "../layouts/Rating";

const ListReviews = ({ reviews }) => (
  <section className="mt-5" aria-labelledby="reviews_heading">
    <h2 id="reviews_heading" className="h4">Customer reviews</h2>
    <ul className="list-unstyled">
      {reviews &&
        reviews.map((review) => (
          <li className="review-card surface my-3" key={review._id}>
            <Rating value={review.rating} />
            <p className="review_user">by {review.name}</p>
            <p className="review_comment mb-0">{review.comment}</p>
          </li>
        ))}
    </ul>
  </section>
);

export default ListReviews;
