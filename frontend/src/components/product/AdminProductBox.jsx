import React from "react";
import { Link } from "react-router";
import CompareToggle from "../../features/compare/CompareToggle";

// What an admin sees in place of the buy box: the storefront is view-only for
// admins, so no cart or wishlist, just the stock and a way to manage the phone.
const AdminProductBox = ({ product }) => (
  <section className="admin-product-box surface" aria-labelledby="admin_box_heading">
    <h2 id="admin_box_heading" className="h6 mb-1">Viewing as admin</h2>
    <p className="small text-muted mb-3">
      Shoppers buy from this page. Admin accounts can look but not buy, save or review.
    </p>
    <p className="mb-3">
      Stock: <strong>{product.stock}</strong>
    </p>
    <div className="buy-row">
      <Link to={`/admin/product/${product._id}`} className="btn btn-primary">
        Manage product
      </Link>
      <Link to="/admin/reviews" className="btn btn-outline-primary">
        Moderate reviews
      </Link>
      <CompareToggle product={product} className="btn btn-outline-primary" withText />
    </div>
  </section>
);

export default AdminProductBox;
