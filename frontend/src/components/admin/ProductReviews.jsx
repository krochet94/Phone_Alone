import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import {
  getProductReviews,
  deleteReview,
  clearErrors,
} from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import SimpleTable from "../layouts/SimpleTable";
import { useConfirm } from "../layouts/ConfirmDialog";
import "../../App.css";

const ProductReviews = () => {
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const [params] = useSearchParams();
  const linkedId = params.get("product") || "";
  const [productId, setProductId] = useState(linkedId);
  const DELETE_REVIEW_RESET = "DELETE_REVIEW_RESET";
  const { error, reviews } = useSelector((state) => state.productReviews);
  const { isDeleted } = useSelector((state) => state.review);

  const setReviews = () => {
    const data = {
      columns: [
        {
          label: "Review ID",
          field: "id",
          sort: "asc",
        },
        {
          label: "Rating",
          field: "rating",
          sort: "asc",
        },
        {
          label: "Comment",
          field: "comment",
          sort: "asc",
        },
        {
          label: "User",
          field: "user",
          sort: "asc",
        },
        {
          label: "Actions",
          field: "actions",
        },
      ],
      rows: [],
    };

    reviews.forEach((review) => {
      data.rows.push({
        id: review._id,
        rating: review.rating,
        comment: review.comment,
        user: review.name,
        actions: (
          <>
            <button
              className="btn btn-danger py-1 px-2 ms-2"
              aria-label={`Delete review by ${review.name}`}
              onClick={async () => {
                if (await confirm({ title: "Delete this review?", body: "The product rating is recalculated.", confirmLabel: "Delete" })) {
                  dispatch(deleteReview(review._id, productId));
                }
              }}
            >
              <FontAwesomeIcon icon={faTrash} />
            </button>
          </>
        ),
      });
    });

    return data;
  };

  // Opened from All Products (?product=<id>): load that phone's reviews.
  useEffect(() => {
    if (linkedId) dispatch(getProductReviews(linkedId));
  }, [dispatch, linkedId]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
      dispatch({ type: DELETE_REVIEW_RESET });
    }
    if (isDeleted) {
      toast.success("Review deleted succesfully...");
      dispatch({ type: DELETE_REVIEW_RESET });
      dispatch(getProductReviews(productId));
    }
  }, [dispatch, error, isDeleted, productId]);

  return (
    <>
      <MetaData title="All Product Reviews - Admin" />
      {confirmDialog}
      <div className="admin-page">
        <div className="row justify-content-center mt-5">
          <div className="col-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (productId !== "") {
                  dispatch(getProductReviews(productId));
                }
              }}
            >
              <div className="form-group">
                <label htmlFor="productId_field">Enter Product ID</label>
                <input
                  type="text"
                  id="productId_field"
                  className="form-control"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                />
              </div>

              <button
                id="search_button"
                type="submit"
                className="btn btn-primary w-100 py-2"
              >
                SEARCH
              </button>
            </form>
          </div>
        </div>

        {reviews && reviews.length > 0 ? (
          <SimpleTable
            data={setReviews()}
            className="px-3"
          />
        ) : (
          <p className="mt-5 text-center">No reviews yet.</p>
        )}
      </div>
    </>
  );
};

export default ProductReviews;
