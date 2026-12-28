import React from "react";
import { statusOf } from "./orderTable";
import { statusTone } from "./orderStatus";

// Coloured pill for an order status (Processing amber, Shipped blue, Delivered green).
const StatusChip = ({ status }) => {
  const label = statusOf({ orderStatus: status });
  return <span className={`status-chip is-${statusTone(label)}`}>{label}</span>;
};

export default StatusChip;
