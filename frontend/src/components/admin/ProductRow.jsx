import React from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faComments,
  faPencil,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import Rating from "../layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { stockPercent } from "./productTable";

const StockBar = ({ stock, low, maxStock }) => (
  <div className={`stock-cell${low ? " is-low" : ""}`}>
    <span className="stock-count">
      {Number(stock) || 0}
      {low && <span className="stock-flag">{Number(stock) > 0 ? "Low" : "Out"}</span>}
    </span>
    <span className="stock-bar" aria-hidden="true">
      <span style={{ width: `${Math.max(stockPercent(stock, maxStock), 3)}%` }} />
    </span>
  </div>
);

// One phone in the admin All Products table.
const ProductRow = ({ product, low, maxStock, onDelete }) => {
  const { _id: id, name, brand } = product;
  const picture = product.images?.[0]?.url;
  return (
    <tr>
      <td>
        <span className="product-thumb" style={roomStyle(product)}>
          {picture && <img src={picture} alt="" loading="lazy" />}
        </span>
      </td>
      <th scope="row" className="product-name-cell">
        <Link to={`/admin/product/${id}`}>{name}</Link>
        <span className="product-brand">{brand || "No brand"}</span>
      </th>
      <td className="text-end tabular">{formatPrice(product.price)}</td>
      <td>
        <StockBar stock={product.stock} low={low} maxStock={maxStock} />
      </td>
      <td>
        <span className="d-inline-flex align-items-center gap-2">
          <Rating value={product.rating} />
          <span className="tabular">{(Number(product.rating) || 0).toFixed(1)}</span>
        </span>
      </td>
      <td className="text-end tabular">{Number(product.numOfReviews) || 0}</td>
      <td>
        <div className="product-actions">
          <Link to={`/admin/product/${id}`} className="btn btn-sm btn-outline-primary" aria-label={`Edit ${name}`} title="Edit">
            <FontAwesomeIcon icon={faPencil} />
          </Link>
          <Link to={`/product/${id}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary" aria-label={`View ${name} in store (new tab)`} title="View in store">
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
          </Link>
          <Link to={`/admin/reviews?product=${encodeURIComponent(id)}`} className="btn btn-sm btn-outline-primary" aria-label={`Reviews of ${name}`} title="Reviews">
            <FontAwesomeIcon icon={faComments} />
          </Link>
          <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Delete ${name}`} title="Delete" onClick={() => onDelete(product)}>
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default ProductRow;
