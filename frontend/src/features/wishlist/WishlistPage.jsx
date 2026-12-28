import React from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import MetaData from "../../components/layouts/MetaData";
import Loader from "../../components/layouts/Loader";
import EmptyState from "../../components/layouts/EmptyState";
import Rating from "../../components/layouts/Rating";
import { addItemToCart } from "../../actions/cartActions";
import { errorMessage } from "../../lib/api";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { toggleWishlist } from "./wishlistSlice";
import "./wishlist.css";

const SavedPhone = ({ product }) => {
  const dispatch = useDispatch();
  const inStock = product.stock > 0;

  const remove = async () => {
    const result = await dispatch(toggleWishlist(product));
    if (result.error) toast.error(result.payload);
  };

  const moveToCart = async () => {
    try {
      await dispatch(addItemToCart(product._id, 1));
    } catch (error) {
      toast.error(errorMessage(error));
      return;
    }
    await remove();
    toast.success(`${product.name} moved to your cart`);
  };

  return (
    <li className="wishlist-item">
      <div className="wishlist-thumb" style={roomStyle(product)}>
        <img src={product.images?.[0]?.url || "/images/rooms/empty.webp"} alt="" width="88" height="110" />
      </div>
      <div className="wishlist-body">
        <span className="room-brand small">{product.brand}</span>
        <Link to={`/product/${product._id}`} className="fw-semibold">
          {product.name}
        </Link>
        <span>{formatPrice(product.price)}</span>
        <Rating value={product.rating} reviews={product.numOfReviews} />
        {!inStock && <span className="small text-danger">Out of stock</span>}
        <div className="wishlist-buttons">
          <button type="button" className="btn btn-sm btn-primary" onClick={moveToCart} disabled={!inStock}>
            Move to cart<span className="visually-hidden">: {product.name}</span>
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={remove}>
            Remove<span className="visually-hidden"> {product.name}</span>
          </button>
        </div>
      </div>
    </li>
  );
};

// Every phone the shopper saved, with move-to-cart.
const WishlistPage = () => {
  const { products, loaded, error } = useSelector((state) => state.wishlist);

  return (
    <div className="container page">
      <MetaData title="Wishlist" />
      <h1>Wishlist</h1>
      {!loaded ? (
        <Loader />
      ) : error ? (
        <p className="alert alert-danger" role="alert">{error}</p>
      ) : products.length === 0 ? (
        <EmptyState title="No saved phones yet">
          <p className="text-muted">Tap the heart on any phone to keep it here.</p>
          <Link to="/" className="btn btn-primary">Browse phones</Link>
        </EmptyState>
      ) : (
        <>
          <p className="text-muted">
            {products.length} saved {products.length === 1 ? "phone" : "phones"}
          </p>
          <ul className="wishlist-grid">
            {products.map((p) => (
              <SavedPhone key={p._id} product={p} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default WishlistPage;
