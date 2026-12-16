import React from "react";
import { Link } from "react-router";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";

// The whole card is one link (the title's ::after stretches over it), so
// keyboard users get a single tab stop per product.
const Product = ({ product }) => {
  const imageUrl = product?.images?.[0]?.url || "/images/logo.png";

  return (
    <li className="col">
      <article className="product-card">
        <div className="product-card-image">
          <img src={imageUrl} alt="" loading="lazy" />
        </div>
        <div className="product-card-body">
          <p className="product-card-brand">{product.brand}</p>
          <h3 className="product-card-title">
            <Link to={`/product/${product._id}`} className="stretched-link">
              {product.name}
            </Link>
          </h3>
          <Rating value={product.rating} reviews={product.numOfReviews} />
          <p className="product-card-price">{formatPrice(product.price)}</p>
        </div>
      </article>
    </li>
  );
};

export default Product;
