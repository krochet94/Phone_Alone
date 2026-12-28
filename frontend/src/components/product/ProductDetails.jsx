import React, { useEffect, useState } from "react";
import Loader from "../layouts/Loader";
import MetaData from "../layouts/MetaData";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { getProductDetails, newReview, clearErrors } from "../../actions/productActions";
import { addItemToCart } from "../../actions/cartActions";
import { Carousel } from "react-bootstrap";
import ShowMoreText from "react-show-more-text";
import ListReviews from "../review/ListReviews";
import RatingBars from "../review/RatingBars";
import ReviewDialog from "../review/ReviewDialog";
import { DEMO_REVIEWS } from "../../lib/demo";
import QuantityStepper from "../layouts/QuantityStepper";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import CompareToggle from "../../features/compare/CompareToggle";
import WishlistToggle from "../../features/wishlist/WishlistToggle";
import SpinViewer from "../../features/spin/SpinViewer";
import { hasSpin } from "../../features/spin/spin";
import ProductSpecs from "./ProductSpecs";
import RelatedPhones from "./RelatedPhones";
import AdminProductBox from "./AdminProductBox";
import { isAdmin } from "../../lib/roles";
import "./product.css";

// Seeded phones have a back view then a front view.
const VIEW_NAMES = ["back view", "front view"];
const NEW_REVIEW_RESET = "NEW_REVIEW_RESET";

const Showroom = ({ product }) => {
  const many = (product.images?.length || 0) > 1;
  return (
    <div className="showroom-room" style={roomStyle(product)}>
      <Carousel pause="hover" interval={null} indicators={many} controls={many}>
        {(product.images || []).map((image, i) => (
          <Carousel.Item key={image.public_id || image.url}>
            <img className="d-block w-100" src={image.url} width="800" height="1000"
              alt={`${product.name}, ${VIEW_NAMES[i] || `image ${i + 1}`}`} />
          </Carousel.Item>
        ))}
      </Carousel>
      {hasSpin(product) && <SpinViewer product={product} />}
    </div>
  );
};

const BuyBox = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const addToCart = async () => {
    await dispatch(addItemToCart(product._id, quantity));
    toast.success(`${product.name} added to your cart`, { action: { label: "View cart", onClick: () => navigate("/cart") } });
  };
  return (
    <>
      <div className="buy-row">
        <QuantityStepper value={quantity} max={product.stock}
          onDecrease={() => setQuantity((q) => Math.max(q - 1, 1))}
          onIncrease={() => setQuantity((q) => Math.min(q + 1, product.stock))} />
        <button type="button" id="cart_btn" className="btn btn-primary btn-lg" onClick={addToCart} disabled={product.stock === 0}>
          Add to Cart
        </button>
        <WishlistToggle product={product} className="btn btn-outline-primary btn-lg" withText />
        <CompareToggle product={product} className="btn btn-outline-primary btn-lg" withText />
      </div>
      <p className="mt-3 mb-0">
        <span id="stock_status" className={product.stock > 0 ? "greenColor" : "redColor"}>
          {product.stock > 0 ? (product.stock <= 5 ? `In Stock, only ${product.stock} left` : "In Stock") : "Out of Stock"}
        </span>
      </p>
    </>
  );
};

const ProductDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const [reviewShow, setReviewShow] = useState(false);
  const { loading, error, product } = useSelector((state) => state.productDetails);
  const { error: reviewError, success } = useSelector((state) => state.newReview);
  const { user } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const askReview = searchParams.get("review") === "1";
  const isDemo = Boolean(user && user.demo);
  const admin = isAdmin(user);

  // "Review this phone" on a delivered order links here with ?review=1.
  useEffect(() => {
    if (askReview && user && !admin) setReviewShow(true);
  }, [askReview, user, admin]);

  useEffect(() => {
    dispatch(getProductDetails(id));
    if (error || reviewError) {
      toast.error(error || reviewError);
      dispatch(clearErrors());
    }
  }, [dispatch, error, id, reviewError, success]);

  useEffect(() => {
    if (success) {
      toast.success(isDemo ? DEMO_REVIEWS : "Review posted successfully");
      dispatch({ type: NEW_REVIEW_RESET });
    }
  }, [dispatch, success, isDemo]);

  const submitReview = ({ rating, comment }) => {
    const formData = new FormData();
    formData.set("rating", rating);
    formData.set("comment", comment);
    formData.set("productId", id);
    dispatch(newReview(formData));
  };

  if (loading || !product) {
    return (
      <>
        <MetaData title="Loading..." />
        <Loader />
      </>
    );
  }

  const reviews = product.reviews || [];
  return (
    <>
      <MetaData title={product.name} />
      <div className="container page">
        <div className="showroom">
          <Showroom product={product} />
          <div className="showroom-info">
            <p className="room-brand mb-1" id="product_id">
              {product.brand}
              <span className="visually-hidden">, product {product._id}</span>
            </p>
            <h1 className="product-title">{product.name}</h1>
            <Rating value={product.rating} reviews={product.numOfReviews} />
            <p id="product_price">{formatPrice(product.price)}</p>
            {admin ? <AdminProductBox product={product} /> : <BuyBox product={product} />}

            <h2 className="h5 mt-4">Specs</h2>
            <ProductSpecs specs={product.specs} />
            <p className="small text-muted mt-2">Specs are approximate.</p>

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

            {admin ? null : user ? (
              <button id="review_btn" type="button" className="btn btn-primary mt-4" onClick={() => setReviewShow(true)}>
                Submit Your Review
              </button>
            ) : (
              <div className="alert alert-light border mt-4">
                <Link to="/login">Login</Link> to post your review
              </div>
            )}
            <ReviewDialog show={reviewShow} onHide={() => setReviewShow(false)} onSubmit={submitReview} isDemo={isDemo} />
          </div>
        </div>

        {reviews.length > 0 && (
          <>
            <RatingBars rating={product.rating} reviews={reviews} />
            <ListReviews reviews={reviews} />
          </>
        )}
        <RelatedPhones product={product} />
      </div>
    </>
  );
};

export default ProductDetails;
