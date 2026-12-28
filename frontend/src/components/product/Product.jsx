import React from "react";
import { Link } from "react-router";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import CompareToggle from "../../features/compare/CompareToggle";
import WishlistToggle from "../../features/wishlist/WishlistToggle";
import { productBadges } from "./badges";
import "../catalog/catalog.css";

// One phone, one room. The whole card is one link (the title's ::after
// stretches over it), so keyboard users get a single tab stop per product.
const Product = ({ product }) => {
  const imageUrl = product?.images?.[0]?.url || "/images/rooms/empty.webp";
  const badges = productBadges(product);

  return (
    <li className="room-cell">
      <article className="room" style={roomStyle(product)}>
        <div className="card-actions">
          <WishlistToggle product={product} />
          <CompareToggle product={product} />
        </div>
        {badges.length > 0 && (
          <p className="room-badges">
            {badges.map((b) => (
              <span key={b.label} className={`room-badge room-badge-${b.tone}`}>{b.label}</span>
            ))}
          </p>
        )}
        <div className="room-view">
          <img src={imageUrl} alt="" loading="lazy" width="800" height="1000" />
        </div>
        <div className="room-tag">
          <p className="room-brand">{product.brand}</p>
          <h3 className="room-name">
            <Link to={`/product/${product._id}`} className="stretched-link">
              {product.name}
            </Link>
          </h3>
          <p className="room-price">{formatPrice(product.price)}</p>
          <Rating value={product.rating} reviews={product.numOfReviews} />
        </div>
      </article>
    </li>
  );
};

export default Product;
