import React from "react";
import MetaData from "../layouts/MetaData";
import CheckoutSteps from "./CheckoutSteps";

// Shown on /payment when no Stripe publishable key is set. Keeps the step bar
// so the shopper can go back to Confirm order or Shipping.
const PaymentsDisabled = () => (
  <>
    <MetaData title="Payment" />
    <CheckoutSteps shipping confirmOrder payment />
    <div className="container page">
      <div className="empty-state">
        <h1 className="page-title">Payments are not configured</h1>
        <p>Set VITE_STRIPE_PUBLISHABLE_KEY (and the API's STRIPE_SECRET_KEY) to enable checkout.</p>
      </div>
    </div>
  </>
);

export default PaymentsDisabled;
