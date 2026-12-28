import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen, faCheck, faHouseChimney, faTruckFast } from "@fortawesome/free-solid-svg-icons";
import { formatDate } from "../../lib/format";
import { statusSteps } from "./orderStatus";

const ICONS = { Processing: faBoxOpen, Shipped: faTruckFast, Delivered: faHouseChimney };
const STATE_TEXT = { done: "done", current: "current step", upcoming: "not yet" };

// Processing → Shipped → Delivered, with the date each step was reached.
const StatusStepper = ({ order }) => (
  <ol className="status-stepper" aria-label="Order progress">
    {statusSteps(order).map((step) => (
      <li
        key={step.label}
        className={`status-step is-${step.state}`}
        aria-current={step.state === "current" ? "step" : undefined}
      >
        <span className="status-step-dot" aria-hidden="true">
          <FontAwesomeIcon icon={step.state === "done" ? faCheck : ICONS[step.label]} />
        </span>
        <span className="status-step-label">{step.label}</span>
        <span className="status-step-date">{formatDate(step.date) || "\u00a0"}</span>
        <span className="visually-hidden">({STATE_TEXT[step.state]})</span>
      </li>
    ))}
  </ol>
);

export default StatusStepper;
