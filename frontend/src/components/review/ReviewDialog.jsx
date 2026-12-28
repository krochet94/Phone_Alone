import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import StarPicker from "./StarPicker";
import { DEMO_REVIEWS } from "../../lib/demo";

// Star picker and comment box; `onSubmit({ rating, comment })`.
const ReviewDialog = ({ show, onHide, onSubmit, isDemo }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const submit = () => {
    onSubmit({ rating, comment });
    onHide();
  };
  return (
    <Modal show={show} onHide={onHide} onExited={() => setRating(0)} aria-labelledby="review_title">
      <Modal.Header closeButton>
        <Modal.Title id="review_title">Submit Review</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isDemo && (
          <p className="small text-muted" role="note">
            {DEMO_REVIEWS}
          </p>
        )}
        <StarPicker value={rating} onChange={setRating} />
        <label htmlFor="review" className="form-label mt-3">
          Your review
        </label>
        <textarea name="review" id="review" className="form-control" value={comment}
          onChange={(e) => setComment(e.target.value)} />
      </Modal.Body>
      <Modal.Footer>
        <button type="button" id="review_btn" className="btn btn-primary" onClick={submit} disabled={rating === 0}>
          Submit
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ReviewDialog;
