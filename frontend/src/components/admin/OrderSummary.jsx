import React from "react";
import { Link } from "react-router";
import { formatPrice, plural } from "../../lib/format";

// Customer, shipping address and the ordered phones on the process-order page.
const OrderSummary = ({ order }) => {
  const { shippingInfo = {}, orderItems = [], user = {} } = order;
  const address = [shippingInfo.address, shippingInfo.city, shippingInfo.postalCode, shippingInfo.country]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <section className="process-card" aria-labelledby="process-customer">
        <h2 id="process-customer" className="process-card-title">Customer</h2>
        <dl className="process-facts">
          <dt>Name</dt>
          <dd>{user.name || "Unknown customer"}</dd>
          {user.email && (
            <>
              <dt>Email</dt>
              <dd className="text-break">{user.email}</dd>
            </>
          )}
          <dt>Phone</dt>
          <dd>{shippingInfo.phoneNo || "—"}</dd>
          <dt>Address</dt>
          <dd>{address || "—"}</dd>
        </dl>
      </section>

      <section className="process-card" aria-labelledby="process-items">
        <h2 id="process-items" className="process-card-title">
          Items <span className="text-muted fw-normal">({plural(orderItems.length, "line")})</span>
        </h2>
        <ul className="process-items">
          {orderItems.map((item) => (
            <li key={item.product}>
              <img src={item.image} alt="" width="56" height="56" />
              <Link to={`/product/${item.product}`} className="process-item-name">{item.name}</Link>
              <span className="text-muted">{plural(Number(item.quantity) || 1, "piece")}</span>
              <span className="tabular fw-semibold">{formatPrice(item.price * (Number(item.quantity) || 1))}</span>
            </li>
          ))}
        </ul>
        <p className="process-total">
          <span>Total</span>
          <span className="tabular">{formatPrice(order.totalPrice)}</span>
        </p>
      </section>
    </>
  );
};

export default OrderSummary;
