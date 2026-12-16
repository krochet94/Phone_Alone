import React from "react";

// Real buttons (keyboard and screen-reader friendly) around a read-only count.
const QuantityStepper = ({ value, onDecrease, onIncrease, max, label = "Quantity" }) => {
  const lower = label.charAt(0).toLowerCase() + label.slice(1);

  return (
    <div className="stockCounter" role="group" aria-label={label}>
      <button
        type="button"
        className="btn minus"
        onClick={onDecrease}
        disabled={value <= 1}
        aria-label={`Decrease ${lower}`}
      >
        &minus;
      </button>
      <output className="count" aria-live="polite" aria-label={label}>
        {value}
      </output>
      <button
        type="button"
        className="btn plus"
        onClick={onIncrease}
        disabled={max !== undefined && value >= max}
        aria-label={`Increase ${lower}`}
      >
        +
      </button>
    </div>
  );
};

export default QuantityStepper;
