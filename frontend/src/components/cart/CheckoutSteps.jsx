import React from "react";
import { Link } from "react-router";

const STEPS = [
  { key: "shipping", label: "Shipping", to: "/shipping" },
  { key: "confirmOrder", label: "Confirm order", to: "/order/confirm" },
  { key: "payment", label: "Payment", to: "/payment" },
];

// Steps already reached are links; the last reached step is the current one.
const CheckoutSteps = (props) => {
  const reached = STEPS.filter((step) => props[step.key]);
  const current = reached.at(-1)?.key;

  return (
    <nav aria-label="Checkout progress" className="checkout-progress">
      <ol>
        {STEPS.map((step, index) => {
          const done = Boolean(props[step.key]);
          const isCurrent = step.key === current;
          const className = `step ${isCurrent ? "step-current" : done ? "step-done" : "step-todo"}`;
          return (
            <li key={step.key} className={className}>
              <span className="step-number" aria-hidden="true">
                {index + 1}
              </span>
              {done && !isCurrent ? (
                <Link to={step.to}>{step.label}</Link>
              ) : (
                <span aria-current={isCurrent ? "step" : undefined}>{step.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CheckoutSteps;
