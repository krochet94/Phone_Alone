import React from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash, faTrash } from "@fortawesome/free-solid-svg-icons";
import Rating from "../layouts/Rating";
import { formatDate } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { isLow } from "./reviewFeed";

const initials = (name) =>
  String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// One review in the admin feed: the phone in its room, the reviewer, stars,
// date and comment, with a delete button.
const ReviewCard = ({ review, onDelete }) => {
  const { product = {} } = review;
  const date = formatDate(review.createdAt);
  return (
    <li className={`review-card${isLow(review) ? " is-low" : ""}`}>
      <span className="product-thumb review-thumb" style={roomStyle(product)}>
        {product.picture && <img src={product.picture} alt="" loading="lazy" />}
      </span>
      <div className="review-body">
        <div className="review-head">
          <h2 className="review-phone">
            <Link to={`/admin/product/${product._id}`}>{product.name || product._id}</Link>
            <span className="product-brand">{product.brand || "No brand"}</span>
          </h2>
          {date ? <time dateTime={review.createdAt}>{date}</time> : <span className="review-undated">No date</span>}
        </div>
        <div className="review-meta">
          <span className="review-avatar" aria-hidden="true">{initials(review.name)}</span>
          <span className="review-name">{review.name || "Anonymous"}</span>
          <Rating value={review.rating} />
          {review.demo && (
            <span className="review-chip">
              <FontAwesomeIcon icon={faEyeSlash} className="me-1" />
              Demo, hidden from shoppers
            </span>
          )}
        </div>
        <p className="review-comment">{review.comment}</p>
      </div>
      <button
        type="button"
        className="btn btn-sm btn-outline-danger review-delete"
        aria-label={`Delete ${review.name || "this"} review of ${product.name || "this phone"}`}
        title="Delete review"
        onClick={() => onDelete(review)}
      >
        <FontAwesomeIcon icon={faTrash} />
      </button>
    </li>
  );
};

export default ReviewCard;
