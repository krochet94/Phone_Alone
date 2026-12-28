import React, { useEffect } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { allOrders, updateOrder, getOrderDetails, clearErrors } from "../../actions/orderActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { formatDate } from "../../lib/format";
import { useMarkTried } from "../../lib/tried";
import StatusChip from "./StatusChip";
import StatusStepper from "./StatusStepper";
import OrderSummary from "./OrderSummary";
import { nextStatuses } from "./orderStatus";
import { shortId } from "./orderTable";
import "./adminTable.css";
import "./processOrder.css";

// Payment state and the buttons that move the order to its next status.
const StatusPanel = ({ order, busy, onMove }) => {
  const paid = order.paymentInfo?.status === "succeeded";
  const next = nextStatuses(order.orderStatus);
  return (
    <>
      <section className="process-card" aria-labelledby="process-payment">
        <h2 id="process-payment" className="process-card-title">Payment</h2>
        <p className={`process-paid ${paid ? "is-paid" : "is-unpaid"}`}>{paid ? "Paid" : "Not paid"}</p>
        {order.paymentInfo?.id && (
          <p className="small text-muted text-break mb-0">Payment ID: {order.paymentInfo.id}</p>
        )}
      </section>
      <section className="process-card" aria-labelledby="process-status">
        <h2 id="process-status" className="process-card-title">Update status</h2>
        {next.length ? (
          <div className="d-grid gap-2">
            {next.map((status) => (
              <button key={status} type="button" className="btn btn-primary" disabled={busy} onClick={() => onMove(status)}>
                Mark as {status}
              </button>
            ))}
          </div>
        ) : (
          <p className="mb-0 text-muted">Delivered orders are final.</p>
        )}
      </section>
    </>
  );
};

const ProcessOrder = () => {
  useMarkTried("admin-order");
  const dispatch = useDispatch();
  const { id } = useParams();
  const { loading, order = {} } = useSelector((state) => state.orderDetails);
  const { error, isUpdated, loading: busy } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(getOrderDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    if (isUpdated) {
      toast.success("Order status updated");
      dispatch({ type: "UPDATE_ORDER_RESET" });
      dispatch(getOrderDetails(id));
      dispatch(allOrders());
    }
  }, [dispatch, error, isUpdated, id]);

  const onMove = (status) => {
    const formData = new FormData();
    formData.set("status", status);
    dispatch(updateOrder(id, formData));
  };

  const ready = order._id === id;
  return (
    <>
      <MetaData title={`Order ${shortId(id)} - Admin`} />
      <div className="admin-page">
        <Link to="/admin/orders" className="process-back">← All orders</Link>
        {loading && !ready ? (
          <Loader />
        ) : (
          <>
            <div className="process-head">
              <h1 className="m-0">Order {shortId(order._id)}</h1>
              <StatusChip status={order.orderStatus} />
              <span className="text-muted">Placed {formatDate(order.createdAt) || "—"}</span>
            </div>
            <StatusStepper order={order} />
            <div className="process-grid">
              <div>
                <OrderSummary order={order} />
              </div>
              <div>
                <StatusPanel order={order} busy={busy} onMove={onMove} />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ProcessOrder;
