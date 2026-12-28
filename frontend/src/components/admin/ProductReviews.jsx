import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getAllReviews, getAdminProducts, deleteReview, clearErrors } from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { useConfirm } from "../layouts/ConfirmDialog";
import { plural } from "../../lib/format";
import ReviewToolbar from "./ReviewToolbar";
import StarFilter from "./StarFilter";
import ReviewCard from "./ReviewCard";
import { DEFAULT_FILTERS, filterReviews, forProduct, productOptions, reviewKey, starSummary } from "./reviewFeed";
import "./productTable.css";
import "./reviewFeed.css";

const emptyText = (all, ofProduct) => {
  if (all.length === 0) return "No reviews yet.";
  if (ofProduct.length === 0) return "No reviews for this phone yet.";
  return "No reviews match these filters.";
};

// Admin reviews feed: every review with its phone. `?product=<id>` (from All
// Products) picks one phone; the picker keeps the URL in step.
const ProductReviews = () => {
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const [params, setParams] = useSearchParams();
  const product = params.get("product") || "";
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { loading, error, reviews = [] } = useSelector((state) => state.productReviews);
  const { error: deleteError, isDeleted } = useSelector((state) => state.review);
  const { products = [] } = useSelector((state) => state.products);

  const options = useMemo(() => productOptions(reviews, products), [reviews, products]);
  const ofProduct = useMemo(() => forProduct(reviews, product), [reviews, product]);
  const summary = useMemo(() => starSummary(ofProduct), [ofProduct]);
  const shown = useMemo(() => filterReviews(ofProduct, filters), [ofProduct, filters]);

  useEffect(() => {
    dispatch(getAllReviews());
  }, [dispatch]);

  useEffect(() => {
    if (error || deleteError) {
      toast.error(error || deleteError);
      dispatch(clearErrors());
    }
    if (isDeleted) {
      toast.success("Review deleted");
      dispatch({ type: "DELETE_REVIEW_RESET" });
      dispatch(getAllReviews());
      dispatch(getAdminProducts()); // ratings and the sidebar badge
    }
  }, [dispatch, error, deleteError, isDeleted]);

  const onProduct = (id) => setParams(id ? { product: id } : {}, { replace: true });

  const onDelete = async (review) => {
    const ok = await confirm({
      title: `Delete ${review.name || "this"}'s review?`,
      body: `${review.product?.name || "The phone"}'s rating is recalculated.`,
      confirmLabel: "Delete",
    });
    if (ok) dispatch(deleteReview(review._id || review.user, review.product._id));
  };

  const clear = () => {
    setFilters(DEFAULT_FILTERS);
    onProduct("");
  };

  return (
    <>
      <MetaData title="Reviews - Admin" />
      {confirmDialog}
      <div className="admin-page">
        <h1 className="my-4">Reviews</h1>
        <ReviewToolbar product={product} onProduct={onProduct} options={options} filters={filters} onChange={setFilters} />
        {loading && reviews.length === 0 ? (
          <Loader />
        ) : (
          <div className="review-layout">
            <StarFilter summary={summary} stars={filters.stars} onStars={(stars) => setFilters({ ...filters, stars })} />
            <div>
              <p className="product-count" aria-live="polite">
                Showing {shown.length} of {plural(ofProduct.length, "review")}
              </p>
              {shown.length > 0 ? (
                <ul className="review-feed">
                  {shown.map((r) => (
                    <ReviewCard key={reviewKey(r)} review={r} onDelete={onDelete} />
                  ))}
                </ul>
              ) : (
                <div className="product-empty review-empty">
                  <p className="mb-2">{emptyText(reviews, ofProduct)}</p>
                  {reviews.length > 0 && (
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={clear}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProductReviews;
