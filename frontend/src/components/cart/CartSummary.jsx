import React from "react";
import { formatPrice } from "../../lib/format";

// Units and estimated total beside the cart, with the Check out button.
const CartSummary = ({ cartItems, onCheckout }) => {
  const totalUnits = cartItems.reduce((acc, item) => acc + Number(item.quantity), 0);
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.quantity * item.price, 0);
  return (
    <section id="order_summary" className="surface" aria-labelledby="summary_heading">
      <h2 id="summary_heading" className="h5">Order summary</h2>
      <dl className="summary-list">
        <div>
          <dt>Units</dt>
          <dd>{totalUnits}</dd>
        </div>
        <div className="summary-total">
          <dt>Estimated total</dt>
          <dd>{formatPrice(itemsPrice)}</dd>
        </div>
      </dl>
      <button type="button" id="checkout_btn" className="btn btn-primary w-100" onClick={onCheckout}>
        Check out
      </button>
    </section>
  );
};

export default CartSummary;
