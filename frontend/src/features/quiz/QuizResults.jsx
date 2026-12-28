import React from "react";
import { Link } from "react-router";
import MetaData from "../../components/layouts/MetaData";
import EmptyState from "../../components/layouts/EmptyState";
import Rating from "../../components/layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { findPhones } from "./score";
import { useMarkTried } from "../../lib/tried";
import "./quiz.css";

// The top three matches with the reasons each one fits.
const QuizResults = ({ products, answers, onRestart }) => {
  const results = findPhones(products, answers);
  useMarkTried("quiz");
  return (
    <div className="quiz">
      <MetaData title="Your phone matches" />
      <h1 className="h3">Your best matches</h1>
      <p className="text-muted">Ranked on your answers. Specs are approximate.</p>
      {results.length === 0 ? (
        <EmptyState title="No phones to match yet" />
      ) : (
        <ol className="quiz-results">
          {results.map(({ product, match, reasons, overBudget }, i) => (
            <li key={product._id} className="quiz-result" style={roomStyle(product)}>
              <div className="quiz-thumb">
                <img src={product.images?.[0]?.url || "/images/rooms/empty.webp"} alt="" width="120" height="150" />
              </div>
              <div>
                <span className="quiz-match">{match}% match</span>
                {i === 0 && <span className="ms-2 small fw-semibold">Top pick</span>}
                <h2 className="h5 mt-2 mb-1">
                  <Link to={`/product/${product._id}`}>{product.name}</Link>
                </h2>
                <p className="mb-1">
                  {formatPrice(product.price)}
                  {overBudget && <span className="small text-muted"> (a little over budget)</span>}
                </p>
                <Rating value={product.rating} reviews={product.numOfReviews} />
                {reasons.length > 0 && (
                  <ul className="small">
                    {reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="quiz-nav">
        <button type="button" className="btn btn-outline-secondary" onClick={onRestart}>
          Start over
        </button>
        <Link to="/" className="btn btn-primary">Browse all phones</Link>
      </div>
    </div>
  );
};

export default QuizResults;
