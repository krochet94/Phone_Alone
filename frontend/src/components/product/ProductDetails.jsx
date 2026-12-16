import React, { useEffect, useState } from "react";
import Loader from "../layouts/Loader";
import MetaData from "../layouts/MetaData";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import {
  getProductDetails,
  newReview,
  clearErrors,
} from "../../actions/productActions";
import { addItemToCart } from "../../actions/cartActions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMicrochip,
  faMemory,
  faHdd,
  faMobileAlt,
  faCamera,
  faCog,
} from "@fortawesome/free-solid-svg-icons";
import { Carousel, Modal } from "react-bootstrap";
import ShowMoreText from "react-show-more-text";
import ListReviews from "../review/ListReviews";
import StarPicker from "../review/StarPicker";
import QuantityStepper from "../layouts/QuantityStepper";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";

const ProductDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const NEW_REVIEW_RESET = "NEW_REVIEW_RESET";
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewShow, setReviewShow] = useState(false);
  const { loading, error, product } = useSelector(
    (state) => state.productDetails
  );
  const { error: reviewError, success } = useSelector(
    (state) => state.newReview
  );
  const { user } = useSelector((state) => state.auth);

  const incQuantity = () => setQuantity((q) => Math.min(q + 1, product.stock));
  const decQuantity = () => setQuantity((q) => Math.max(q - 1, 1));

  const addToCart = () => {
    dispatch(addItemToCart(id, quantity));
    toast.success("Item added to cart");
  };

  const reviewHandler = () => {
    const formData = new FormData();
    formData.set("rating", rating);
    formData.set("comment", comment);
    formData.set("productId", id);
    dispatch(newReview(formData));
  };

  useEffect(() => {
    dispatch(getProductDetails(id));
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    if (reviewError) {
      toast.error(reviewError);
      dispatch(clearErrors());
    }
    if (success) {
      toast.success("Review posted successfully");
      dispatch({ type: NEW_REVIEW_RESET });
    }
  }, [dispatch, error, id, reviewError, success]);

  return (
    <>
      {loading ? (
        <>
          <MetaData title="Loading..." />
          <Loader />
        </>
      ) : (
        <>
          <MetaData title={product.name} />
          <div className="container container-fluid">
            <div className="row d-flex justify-content-around mt-5">
              <div className="col-12 col-lg-5">
                <h1 className="product-title">{product.name}</h1>
                <p id="product_id">
                  Brand: {product.brand}
                  <br />
                  Product # {product._id}
                </p>
                <hr />
                <Rating value={product.rating} reviews={product.numOfReviews} />
                <div className="img-fluid mt-3">
                  <Carousel pause="hover">
                    {product.images &&
                      product.images.map((image) => (
                        <Carousel.Item key={image.public_id}>
                          <img
                            className="d-block w-100"
                            src={image.url}
                            alt={product.name}
                          />
                        </Carousel.Item>
                      ))}
                  </Carousel>
                </div>
              </div>
              <div className="col-12 col-lg-5 mt-5">
                <p id="product_price">{formatPrice(product.price)}</p>
                <div className="mt-2 container bg-light border border-dark rounded">
                  <ul className="list-unstyled row ">
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-3">
                      <FontAwesomeIcon
                        icon={faMicrochip}
                        className="col-6 h1" aria-hidden="true"
                      />
                      <div className="col-6">
                        <span>Processor</span>
                        <br />
                        <strong>
                          {product.specs && product.specs.processor}
                        </strong>
                      </div>
                    </li>
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-2">
                      <FontAwesomeIcon icon={faMemory} className="col-6 h1" aria-hidden="true" />
                      <div className="col-6">
                        <span>Memory</span>
                        <br />
                        <strong>{product.specs && `${product.specs.memory} GB`}</strong>
                      </div>
                    </li>
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-2">
                      <FontAwesomeIcon icon={faHdd} className="col-6 h1" aria-hidden="true" />
                      <div className="col-6">
                        <span>Storage</span>
                        <br />
                        <strong>
                          {product.specs && `${product.specs.storage} GB`}
                        </strong>
                      </div>
                    </li>
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-2">
                      <FontAwesomeIcon
                        icon={faMobileAlt}
                        className="col-6 h1" aria-hidden="true"
                      />
                      <div className="col-6">
                        <span>Display</span>
                        <br />
                        <strong>
                          {product.specs && `${product.specs.display}"`}
                        </strong>
                      </div>
                    </li>
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-2">
                      <FontAwesomeIcon icon={faCamera} className="col-6 h1" aria-hidden="true" />
                      <div className="col-6">
                        <span>Camera</span>
                        <br />
                        <strong>
                          {product.specs && product.specs.camera.rear}MP Rear +{" "}
                          {product.specs && product.specs.camera.front}MP front
                        </strong>
                      </div>
                    </li>
                    <li className="col-12 col-lg-6 d-flex justify-content-start align-items-center p-2">
                      <FontAwesomeIcon icon={faCog} className="col-6 h1" aria-hidden="true" />
                      <div className="col-6">
                        <span>OS</span>
                        <br />
                        <strong>{product.specs && product.specs.os}</strong>
                      </div>
                    </li>
                  </ul>
                </div>
                <hr />
                <div className="d-flex align-items-center flex-wrap gap-3">
                  <QuantityStepper
                    value={quantity}
                    max={product.stock}
                    onDecrease={decQuantity}
                    onIncrease={incQuantity}
                  />
                <button
                  type="button"
                  id="cart_btn"
                  className="btn btn-primary"
                  onClick={addToCart}
                  disabled={product.stock === 0}
                >
                  Add to Cart
                </button>
                </div>
                <p className="mt-2">
                  Status:{" "}
                  <span
                    id="stock_status"
                    className={product.stock > 0 ? "greenColor" : "redColor"}
                  >
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </p>

                <hr />

                <h2 className="h5 mt-2">Description</h2>
                <div style={{ textAlign: "justify" }}>
                  <ShowMoreText lines={2} more="More" less="Less">
                    {product.description}
                  </ShowMoreText>
                </div>
                <hr />
                <p id="product_seller" className="mb-3">
                  Sold by: <strong>{product.seller}</strong>
                </p>

                {user ? (
                  <button
                    id="review_btn"
                    type="button"
                    className="btn btn-primary mt-4"
                    onClick={() => {
                      setRating(0);
                      setReviewShow(true);
                    }}
                  >
                    Submit Your Review
                  </button>
                ) : (
                  <div className="alert alert-light border mt-4">
                    <Link to="/login">Login</Link> to post your review
                  </div>
                )}

                <Modal show={reviewShow} onHide={() => setReviewShow(false)}>
                  <Modal.Header closeButton>
                    <Modal.Title>Submit Review</Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    <StarPicker value={rating} onChange={setRating} />

                    <label htmlFor="review" className="form-label mt-3">
                      Your review
                    </label>
                    <textarea
                      name="review"
                      id="review"
                      className="form-control"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                  </Modal.Body>
                  <Modal.Footer>
                    <button
                      type="button"
                      id="review_btn"
                      className="btn btn-primary"
                      onClick={() => {
                        reviewHandler();
                        setReviewShow(false);
                      }}
                      disabled={rating === 0}
                    >
                      Submit
                    </button>
                  </Modal.Footer>
                </Modal>
              </div>
            </div>
          </div>

          {product.reviews && product.reviews.length > 0 && (
            <ListReviews reviews={product.reviews} />
          )}
        </>
      )}
    </>
  );
};

export default ProductDetails;
