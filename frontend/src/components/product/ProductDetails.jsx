import React, { useEffect, useState } from "react";
import Loader from "../layouts/Loader";
import MetaData from "../layouts/MetaData";
import { Link, useParams, useSearchParams } from "react-router";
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
import { DEMO_REVIEWS } from "../../lib/demo";
import QuantityStepper from "../layouts/QuantityStepper";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import CompareToggle from "../../features/compare/CompareToggle";
import WishlistToggle from "../../features/wishlist/WishlistToggle";
import SpinViewer from "../../features/spin/SpinViewer";
import { hasSpin } from "../../features/spin/spin";

// Seeded phones have a back view then a front view.
const VIEW_NAMES = ["back view", "front view"];

const SPECS = [
  ["Processor", faMicrochip, (s) => s.processor],
  ["Memory", faMemory, (s) => `${s.memory} GB`],
  ["Storage", faHdd, (s) => `${s.storage} GB`],
  ["Display", faMobileAlt, (s) => `${s.display}"`],
  ["Camera", faCamera, (s) => `${s.camera?.rear} MP rear, ${s.camera?.front} MP front`],
  ["OS", faCog, (s) => s.os],
];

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
  const [searchParams] = useSearchParams();
  const askReview = searchParams.get("review") === "1";

  // "Review this phone" on a delivered order links here with ?review=1.
  useEffect(() => {
    if (askReview && user) setReviewShow(true);
  }, [askReview, user]);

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
  }, [dispatch, error, id, reviewError, success]);

  const isDemo = Boolean(user && user.demo);
  useEffect(() => {
    if (success) {
      toast.success(isDemo ? DEMO_REVIEWS : "Review posted successfully");
      dispatch({ type: NEW_REVIEW_RESET });
    }
  }, [dispatch, success, isDemo]);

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
          <div className="container page">
            <div className="showroom">
              <div className="showroom-room" style={roomStyle(product)}>
                <Carousel pause="hover" interval={null} indicators={(product.images?.length || 0) > 1}
                  controls={(product.images?.length || 0) > 1}>
                  {product.images &&
                    product.images.map((image, i) => (
                      <Carousel.Item key={image.public_id}>
                        <img
                          className="d-block w-100"
                          src={image.url}
                          alt={`${product.name}, ${VIEW_NAMES[i] || `image ${i + 1}`}`}
                          width="800"
                          height="1000"
                        />
                      </Carousel.Item>
                    ))}
                </Carousel>
                {hasSpin(product) && <SpinViewer product={product} />}
              </div>

              <div className="showroom-info">
                <p className="room-brand mb-1" id="product_id">
                  {product.brand}
                  <span className="visually-hidden">, product {product._id}</span>
                </p>
                <h1 className="product-title">{product.name}</h1>
                <Rating value={product.rating} reviews={product.numOfReviews} />
                <p id="product_price">{formatPrice(product.price)}</p>

                <div className="buy-row">
                  <QuantityStepper
                    value={quantity}
                    max={product.stock}
                    onDecrease={decQuantity}
                    onIncrease={incQuantity}
                  />
                  <button
                    type="button"
                    id="cart_btn"
                    className="btn btn-primary btn-lg"
                    onClick={addToCart}
                    disabled={product.stock === 0}
                  >
                    Add to Cart
                  </button>
                  <WishlistToggle product={product} className="btn btn-outline-primary btn-lg" withText />
                  <CompareToggle product={product} className="btn btn-outline-primary btn-lg" withText />
                </div>
                <p className="mt-3 mb-0">
                  <span
                    id="stock_status"
                    className={product.stock > 0 ? "greenColor" : "redColor"}
                  >
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </p>

                <h2 className="h5 mt-4">Specs</h2>
                <dl className="spec-grid">
                  {SPECS.map(([label, icon, value]) => (
                    <div key={label}>
                      <FontAwesomeIcon icon={icon} aria-hidden="true" />
                      <dt>{label}</dt>
                      <dd>{product.specs ? value(product.specs) : ""}</dd>
                    </div>
                  ))}
                </dl>

                <h2 className="h5 mt-4">Description</h2>
                <div className="description">
                  <ShowMoreText lines={3} more="More" less="Less">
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
                    {isDemo && (
                      <p className="small text-muted" role="note">
                        {DEMO_REVIEWS}
                      </p>
                    )}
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
