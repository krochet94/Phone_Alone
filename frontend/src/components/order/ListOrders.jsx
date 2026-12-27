import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { myOrders, clearErrors } from "../../actions/orderActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import EmptyState from "../layouts/EmptyState";
import { OrderCard, STATUSES } from "./orderUi";

const ListOrders = () => {
  const dispatch = useDispatch();
  const { loading, error, orders = [] } = useSelector((state) => state.myOrders);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    dispatch(myOrders());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, error]);

  const shown = filter === "All" ? orders : orders.filter((o) => o.orderStatus === filter);
  const count = (status) => orders.filter((o) => o.orderStatus === status).length;

  return (
    <>
      <MetaData title="My Orders" />
      <div className="page-narrow">
        <h1>My Orders</h1>
        {loading ? (
          <Loader />
        ) : orders.length === 0 ? (
          <EmptyState title="No orders yet">
            <p className="text-muted">Every phone is waiting in its own room.</p>
            <Link to="/" className="btn btn-primary">
              Browse phones
            </Link>
          </EmptyState>
        ) : (
          <>
            <ul className="filter-tabs" aria-label="Filter orders by status">
              {["All", ...STATUSES].map((s) => (
                <li key={s}>
                  <button type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                    {s} ({s === "All" ? orders.length : count(s)})
                  </button>
                </li>
              ))}
            </ul>
            {shown.length === 0 ? (
              <p className="text-muted">No {filter.toLowerCase()} orders.</p>
            ) : (
              <ul className="order-list">
                {shown.map((order) => (
                  <OrderCard key={order._id} order={order} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default ListOrders;
