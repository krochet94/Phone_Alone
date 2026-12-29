import React from "react";
import { Link } from "react-router";
import MetaData from "../layouts/MetaData";
import "../../App.css";

const OrderSuccess = () => {
  return (
    <>
      <MetaData title="Order Success" />
      <div className="row justify-content-center">
        <div className="col-11 col-md-6 mt-5 text-center">
          <img
            className="my-5 img-fluid d-block mx-auto rounded"
            src="/images/rooms/nothing-phone-3a-front.webp"
            alt=""
            width="200"
            height="250"
          />

          <h2>Your Order has been placed successfully.</h2>

          <Link to="/orders/me" id="view_btn"
            className="btn mt-4">Go to Orders</Link>
        </div>
      </div>
    </>
  );
};

export default OrderSuccess;
