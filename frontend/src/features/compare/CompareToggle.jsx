import React from "react";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCodeCompare } from "@fortawesome/free-solid-svg-icons";
import { MAX_COMPARE, toggleCompare, useCompareIds } from "./compareStore";
import "./compare.css";

// Adds a phone to (or takes it out of) the comparison list.
const CompareToggle = ({ product, className = "card-action", withText = false }) => {
  const ids = useCompareIds();
  const on = ids.includes(product._id);
  const click = (e) => {
    e.preventDefault();
    if (!toggleCompare(product._id)) toast.error(`You can compare up to ${MAX_COMPARE} phones. Remove one first.`);
  };
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      aria-label={withText ? undefined : `Compare ${product.name}`}
      title={on ? "Remove from compare" : "Add to compare"}
      onClick={click}
    >
      <FontAwesomeIcon icon={faCodeCompare} />
      {withText && <span className="ms-2">{on ? "In compare" : "Compare"}</span>}
    </button>
  );
};

export default CompareToggle;
