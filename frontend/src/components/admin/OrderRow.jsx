import React from "react";
import { Link } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faTrash } from "@fortawesome/free-solid-svg-icons";
import { formatDate, formatPrice, plural } from "../../lib/format";
import StatusChip from "./StatusChip";
import { itemCount, shortId } from "./orderTable";

// One order in the admin table. Below 576px the cells stack into a card; each
// cell's data-label names it there.
const OrderRow = ({ order, onDelete }) => {
  const user = order.user || {};
  const number = shortId(order._id);
  return (
    <tr>
      <th scope="row" data-label="Order">
        <Link to={`/admin/order/${order._id}`} className="order-number" title={order._id}>
          {number}
        </Link>
      </th>
      <td data-label="Customer" className="admin-wide">
        <span className="d-block fw-semibold">{user.name || "Unknown customer"}</span>
        {user.email && <span className="d-block small text-muted text-break">{user.email}</span>}
      </td>
      <td data-label="Date" className="text-nowrap">{formatDate(order.createdAt) || "—"}</td>
      <td data-label="Items">{plural(itemCount(order), "item")}</td>
      <td data-label="Amount" className="text-lg-end tabular">{formatPrice(order.totalPrice)}</td>
      <td data-label="Status"><StatusChip status={order.orderStatus} /></td>
      <td data-label="Actions" className="admin-row-actions">
        <Link
          to={`/admin/order/${order._id}`}
          className="btn btn-sm btn-outline-primary"
          aria-label={`Open order ${number}`}
        >
          <FontAwesomeIcon icon={faEye} />
        </Link>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          aria-label={`Delete order ${number}`}
          onClick={() => onDelete(order)}
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </td>
    </tr>
  );
};

export default OrderRow;
