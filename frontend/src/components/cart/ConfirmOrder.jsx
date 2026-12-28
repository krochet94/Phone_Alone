import React from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import MetaData from "../layouts/MetaData";
import CheckoutSteps from "./CheckoutSteps";
import { formatPrice } from "../../lib/format";
import { orderPrices } from "../../lib/orderPrices";

const ShippingInfo = ({ name, shippingInfo }) => (
  <>
    <h4 className="mb-3">Shipping Info</h4>
    <p>
      <b>Name:</b> {name}
    </p>
    <p>
      <b>Phone:</b> {shippingInfo.phoneNo}
    </p>
    <p className="mb-4">
      <b>Address:</b>{" "}
      {`${shippingInfo.address}, ${shippingInfo.city},  ${shippingInfo.postalCode}, ${shippingInfo.country}`}
    </p>
  </>
);

const ConfirmItem = ({ item }) => (
  <>
    <hr />
    <div className="cart-item my-1">
      <div className="row">
        <div className="col-4 col-lg-2">
          <img src={item.image} alt={item.name} height="45" width="65" />
        </div>
        <div className="col-5 col-lg-6">
          <Link to={`/product/${item.product}`}>{item.name}</Link>
        </div>
        <div className="col-4 col-lg-4 mt-4 mt-lg-0">
          <p>
            {item.quantity} x {formatPrice(item.price)} = <b>{formatPrice(item.quantity * item.price)}</b>
          </p>
        </div>
      </div>
    </div>
    <hr />
  </>
);

const SummaryLine = ({ label, value }) => (
  <p>
    {label}: <span className="order-summary-values">{formatPrice(value)}</span>
  </p>
);

// Last check before paying: shipping details, the cart and the totals. The
// totals go to Payment through sessionStorage ("orderInfo").
const ConfirmOrder = () => {
  const navigate = useNavigate();
  const { cartItems, shippingInfo } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = orderPrices(cartItems);

  const proceedToPayment = () => {
    const data = { itemsPrice: itemsPrice.toFixed(2), shippingPrice, taxPrice, totalPrice };
    sessionStorage.setItem("orderInfo", JSON.stringify(data));
    navigate("/payment");
  };

  return (
    <>
      <MetaData title="Confirm Order" />
      <CheckoutSteps shipping confirmOrder />
      <div className="container container-fluid">
        <div className="row d-flex justify-content-between">
          <div className="col-12 col-lg-8 mt-5 order-confirm">
            <ShippingInfo name={user && user.name} shippingInfo={shippingInfo} />
            <hr />
            <h4 className="mt-4">Your Cart Items:</h4>
            {cartItems.map((item) => (
              <ConfirmItem key={item.product} item={item} />
            ))}
          </div>

          <div className="col-12 col-lg-3 my-4">
            <div id="order_summary">
              <h4>Order Summary</h4>
              <hr />
              <SummaryLine label="Subtotal" value={itemsPrice} />
              <SummaryLine label="Shipping" value={shippingPrice} />
              <SummaryLine label="Tax" value={taxPrice} />
              <hr />
              <SummaryLine label="Total" value={totalPrice} />
              <hr />
              <button id="checkout_btn" className="btn btn-primary w-100" onClick={proceedToPayment}>
                Proceed to Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfirmOrder;
