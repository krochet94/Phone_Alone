import React from "react";
import { Link } from "react-router";
import MetaData from "../layouts/MetaData";
import CheckoutSteps from "./CheckoutSteps";

// Shown on /payment when the build has no Stripe publishable key
// (VITE_STRIPE_PUBLISHABLE_KEY; the API also needs STRIPE_SECRET_KEY), e.g. on
// the local emulators. Keeps the step bar so the shopper can go back to
// Confirm order or Shipping. The copy is for visitors, not developers.
const PaymentsDisabled = () => (
  <>
    <MetaData title="Payment" />
    <CheckoutSteps shipping confirmOrder payment />
    <div className="container page">
      <div className="empty-state">
        <h1 className="page-title">Payment is switched off here</h1>
        <p>This copy of PhoneAlone has no payment provider set up, so orders can't be paid for. Your cart is saved.</p>
        <Link to="/cart" className="btn btn-outline-primary">
          Back to cart
        </Link>
      </div>
    </div>
  </>
);

export default PaymentsDisabled;
