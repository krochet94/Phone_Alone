import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";
import axios from "axios";
import { createOrder, clearErrors } from "../../actions/orderActions";
import { clearCart } from "../../actions/cartActions";
import { errorMessage } from "../../lib/api";
import MetaData from "../layouts/MetaData";
import CheckoutSteps from "./CheckoutSteps";
import "../../App.css";

//style for Card Elements
const options = {
  style: {
    base: { fontSize: "16px" },
    invalid: { color: "#9e2146" },
  },
};

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { cartItems, shippingInfo } = useSelector((state) => state.cart);
  const { error } = useSelector((state) => state.newOrder);
  const orderInfo = JSON.parse(sessionStorage.getItem("orderInfo") || "null");

  // Only ids and quantities go to the server; it looks up prices itself.
  const orderItems = cartItems.map((item) => ({
    product: item.product,
    quantity: item.quantity,
  }));

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);

    try {
      const { data } = await axios.post("/api/v1/payment/process", { orderItems });

      const result = await stripe.confirmCardPayment(data.client_secret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: { name: user.name, email: user.email },
        },
      });

      if (result.error) {
        toast.error(result.error.message);
        setPaying(false);
        return;
      }
      if (result.paymentIntent.status !== "succeeded") {
        toast.error("The payment was not completed. Please try again.");
        setPaying(false);
        return;
      }

      const created = await dispatch(
        createOrder({
          orderItems,
          shippingInfo,
          paymentInfo: { id: result.paymentIntent.id },
        })
      );
      if (created) {
        dispatch(clearCart());
        navigate("/success");
      } else {
        setPaying(false);
      }
    } catch (err) {
      setPaying(false);
      toast.error(errorMessage(err));
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, error]);

  return (
    <>
      <MetaData title="Payment" />
      <CheckoutSteps shipping confirmOrder payment />
      <div className="row wrapper">
        <div className="col-10 col-lg-5">
          <form className="shadow-lg" onSubmit={submitHandler}>
            <h1 className="mb-4">Card Info</h1>
            <p className="text-muted small">
              Test mode: use card 4242 4242 4242 4242, any future date and any CVC.
            </p>
            <div className="form-group">
              <label htmlFor="card_num_field">Card Number</label>
              <CardNumberElement id="card_num_field" className="form-control" options={options} />
            </div>

            <div className="form-group">
              <label htmlFor="card_exp_field">Card Expiry</label>
              <CardExpiryElement id="card_exp_field" className="form-control" options={options} />
            </div>

            <div className="form-group">
              <label htmlFor="card_cvc_field">Card CVC</label>
              <CardCvcElement id="card_cvc_field" className="form-control" options={options} />
            </div>

            <button id="pay_btn" type="submit" className="btn w-100 py-3" disabled={paying || !stripe}>
              {paying ? "Processing..." : `Pay - $${orderInfo ? Number(orderInfo.totalPrice).toFixed(2) : ""}`}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Payment;
