import React, { useEffect } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getOrderDetails, clearErrors } from "../../actions/orderActions";
import { addItemToCart } from "../../actions/cartActions";
import { errorMessage } from "../../lib/api";
import { formatDate, formatPrice } from "../../lib/format";
import { useMarkTried } from "../../lib/tried";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { AddressCard, OrderTimeline, StatusPill } from "./orderUi";

const SummaryCard = ({ order }) => {
  const paid = order.paymentInfo?.status === "succeeded";
  const rows = [
    ["Items", order.itemsPrice],
    ["Shipping", order.shippingPrice],
    ["Tax", order.taxPrice],
  ].filter(([, v]) => v !== undefined);
  return (
    <section className="info-card">
      <h2 className="h6 info-card-title">Payment</h2>
      <dl className="mb-0">
        {rows.map(([label, value]) => (
          <div key={label} className="d-flex justify-content-between">
            <dt className="fw-normal">{label}</dt>
            <dd className="mb-1">{formatPrice(value)}</dd>
          </div>
        ))}
        <div className="d-flex justify-content-between fw-bold border-top pt-2 mt-1">
          <dt>Total</dt>
          <dd className="mb-0">{formatPrice(order.totalPrice)}</dd>
        </div>
      </dl>
      <p className={`mt-2 mb-0 small ${paid ? "text-success" : "text-danger"}`}>
        {paid ? "Paid by card" : "Not paid"}
      </p>
    </section>
  );
};

const LineItem = ({ item, delivered }) => {
  const dispatch = useDispatch();
  const buyAgain = async () => {
    try {
      await dispatch(addItemToCart(item.product, 1));
      toast.success(`${item.name} added to your cart`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <li className="line-item">
      <img className="order-thumb" src={item.image || undefined} alt="" width="56" height="70" loading="lazy" />
      <div className="line-item-body">
        <Link to={`/product/${item.product}`} className="fw-semibold">
          {item.name}
        </Link>
        <div className="text-muted small">
          {item.quantity} × {formatPrice(item.price)}
        </div>
        <div className="line-item-actions">
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={buyAgain}>
            Buy again
          </button>
          {delivered && (
            <Link to={`/product/${item.product}?review=1`} className="btn btn-sm btn-outline-secondary">
              Review this phone
            </Link>
          )}
        </div>
      </div>
      <span className="fw-semibold">{formatPrice(item.price * item.quantity)}</span>
    </li>
  );
};

const OrderDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { loading, error, order = {} } = useSelector((state) => state.orderDetails);
  useMarkTried("order");

  useEffect(() => {
    dispatch(getOrderDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, error]);

  if (loading || order._id !== id) return <Loader />;

  return (
    <>
      <MetaData title="Order Details" />
      <div className="page-narrow">
        <Link to="/orders/me" className="small">
          ← All orders
        </Link>
        <div className="d-flex flex-wrap align-items-center gap-3 mt-2">
          <h1 className="mb-0">Order from {formatDate(order.createdAt)}</h1>
          <StatusPill status={order.orderStatus} />
        </div>
        <p className="text-muted small mt-1">Order number {order._id}</p>

        <OrderTimeline order={order} />

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <AddressCard info={order.shippingInfo} name={order.user?.name} />
          </div>
          <div className="col-md-6">
            <SummaryCard order={order} />
          </div>
        </div>

        <section className="info-card">
          <h2 className="h6 info-card-title">Phones in this order</h2>
          <ul className="list-unstyled mb-0">
            {(order.orderItems || []).map((item) => (
              <LineItem key={item.product} item={item} delivered={order.orderStatus === "Delivered"} />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
};

export default OrderDetails;
