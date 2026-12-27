import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { myOrders } from "../../actions/orderActions";
import { formatDate, formatPrice } from "../../lib/format";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import Avatar from "../layouts/Avatar";
import Rating from "../layouts/Rating";
import { OrderCard } from "../order/orderUi";
import { DemoNote } from "./DemoNotice";
import AddressEditor from "./AddressEditor";

const useMyReviews = () => {
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    let live = true;
    axios
      .get("/api/v1/me/reviews")
      .then(({ data }) => live && setReviews(data.reviews))
      .catch(() => live && setReviews([]));
    return () => {
      live = false;
    };
  }, []);
  return reviews;
};

const MyReviews = ({ reviews }) => (
  <section className="info-card">
    <h2 className="h6 info-card-title">My reviews</h2>
    {reviews === null ? (
      <p className="text-muted mb-0">Loading…</p>
    ) : reviews.length === 0 ? (
      <p className="text-muted mb-0">No reviews yet. Delivered phones can be reviewed from the order page.</p>
    ) : (
      <ul className="review-list">
        {reviews.map((r) => (
          <li key={r.product._id}>
            <img className="order-thumb" src={r.product.image || undefined} alt="" width="48" height="60" loading="lazy" />
            <div>
              <Link to={`/product/${r.product._id}`} className="fw-semibold">
                {r.product.name}
              </Link>{" "}
              {r.hidden && <span className="only-you">Only you see this</span>}
              <Rating value={r.rating} />
              <p className="mb-0 small">{r.comment}</p>
            </div>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const Stats = ({ orders, reviews }) => {
  const spent = orders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);
  const items = [
    [orders.length, "Orders"],
    [formatPrice(spent), "Spent"],
    [reviews === null ? "…" : reviews.length, "Reviews"],
  ];
  return (
    <div className="stat-row">
      {items.map(([value, label]) => (
        <div className="stat" key={label}>
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
        </div>
      ))}
    </div>
  );
};

const Profile = () => {
  const dispatch = useDispatch();
  const { loading, user } = useSelector((state) => state.auth);
  const { orders = [] } = useSelector((state) => state.myOrders);
  const reviews = useMyReviews();

  useEffect(() => {
    dispatch(myOrders());
  }, [dispatch]);

  if (loading || !user) return <Loader />;
  const isAdmin = user.role === "admin";

  return (
    <>
      <MetaData title="Your Profile" />
      <div className="page-narrow">
        <section className="info-card profile-head">
          <Avatar src={user.avatar?.url} alt="" className="avatar-lg" width="96" height="96" />
          <div className="flex-grow-1">
            <h1 className="h3 mb-1">{user.name}</h1>
            <p className="mb-0 text-muted">{user.email}</p>
            <p className="mb-0 small text-muted">
              {isAdmin ? "Admin" : "Customer"}
              {formatDate(user.createdAt) && ` · Joined ${formatDate(user.createdAt)}`}
            </p>
          </div>
          {!user.demo && (
            <div className="d-flex flex-column gap-2">
              <Link to="/me/update" id="edit_profile" className="btn btn-sm btn-primary">
                Edit profile
              </Link>
              <Link to="/password/update" className="btn btn-sm btn-outline-primary">
                Change password
              </Link>
            </div>
          )}
        </section>
        {user.demo && <DemoNote />}

        <Stats orders={orders} reviews={reviews} />

        <div className="row g-3 mb-3">
          <div className="col-md-5">
            <AddressEditor user={user} />
          </div>
          <div className="col-md-7">
            <MyReviews reviews={reviews} />
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-baseline mt-4">
          <h2 className="h5">Latest orders</h2>
          <Link to="/orders/me">All orders</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-muted">No orders yet.</p>
        ) : (
          <ul className="order-list">
            {orders.slice(0, 3).map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default Profile;
