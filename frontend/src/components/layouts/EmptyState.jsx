import React from "react";
import "./emptyState.css";

// The empty studio (no phone on the plinth) with a title and any actions.
const EmptyState = ({ title, children, as: Heading = "h2" }) => (
  <div className="empty-state">
    <img src="/images/rooms/empty.webp" alt="" width="180" height="225" />
    <Heading className="h5">{title}</Heading>
    {children}
  </div>
);

export default EmptyState;
