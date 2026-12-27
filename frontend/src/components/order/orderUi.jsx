import React from "react";
import { Link } from "react-router";
import { formatDate, formatPrice, plural } from "../../lib/format";
import "./orders.css";

export const STATUSES = ["Processing", "Shipped", "Delivered"];

export const StatusPill = ({ status }) => (
  <span className={`status-pill status-${String(status || "").toLowerCase()}`}>{status}</span>
);

const itemCount = (order) => (order.orderItems || []).reduce((n, i) => n + (Number(i.quantity) || 1), 0);

export const OrderCard = ({ order }) => {
  const items = order.orderItems || [];
  const first = items[0] || {};
  return (
    <li className="order-card">
      <Link to={`/order/${order._id}`} className="order-card-link">
        <img className="order-thumb" src={first.image || undefined} alt="" width="72" height="90" loading="lazy" />
        <div className="order-card-body">
          <p className="order-card-title">
            {first.name}
            {items.length > 1 && <span className="text-muted"> + {plural(items.length - 1, "more phone")}</span>}
          </p>
          <p className="order-card-meta">
            {formatDate(order.createdAt)} · {plural(itemCount(order), "item")}
          </p>
        </div>
        <div className="order-card-side">
          <StatusPill status={order.orderStatus} />
          <span className="order-card-total">{formatPrice(order.totalPrice)}</span>
        </div>
        <span className="visually-hidden">View order details</span>
      </Link>
    </li>
  );
};

// Placed → Paid → Shipped → Delivered, with the date of every step reached.
export const OrderTimeline = ({ order }) => {
  const steps = [
    ["Placed", order.createdAt],
    ["Paid", order.paidAt],
    ["Shipped", order.shippedAt || (order.orderStatus !== "Processing" && order.deliveredAt)],
    ["Delivered", order.deliveredAt],
  ];
  const reached = { Processing: 2, Shipped: 3, Delivered: 4 }[order.orderStatus] || 1;
  return (
    <ol className="order-timeline" aria-label="Order progress">
      {steps.map(([label, date], i) => {
        const done = i < reached;
        return (
          <li key={label} className={done ? "done" : ""}>
            <span className="dot" aria-hidden="true" />
            <span className="label">{label}</span>
            <span className="date">{done ? formatDate(date) || "Done" : "Pending"}</span>
          </li>
        );
      })}
    </ol>
  );
};

export const AddressCard = ({ info, name, title = "Shipping address", children }) => (
  <section className="info-card">
    <h2 className="h6 info-card-title">{title}</h2>
    {info ? (
      <address className="mb-0">
        {name && (
          <>
            <strong>{name}</strong>
            <br />
          </>
        )}
        {info.address}
        <br />
        {info.city} {info.postalCode}
        <br />
        {info.country}
        <br />
        <span className="text-muted">{info.phoneNo}</span>
      </address>
    ) : (
      <p className="text-muted mb-0">No address saved yet.</p>
    )}
    {children}
  </section>
);
