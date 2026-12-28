// Order status rules shared by the orders table and the process-order stepper.
// The API accepts the same three statuses and refuses changes after Delivered.
export const STATUSES = ["Processing", "Shipped", "Delivered"];

// The date field the API stamps when an order reaches each status.
const STAMPS = { Processing: "createdAt", Shipped: "shippedAt", Delivered: "deliveredAt" };

// 0 for Processing, 1 for Shipped, 2 for Delivered; unknown counts as Processing.
export const stepIndex = (status) => Math.max(0, STATUSES.indexOf(String(status || "")));

// Statuses an order can still move to (skipping ahead is allowed, going back is not).
export const nextStatuses = (status) => STATUSES.slice(stepIndex(status) + 1);

// CSS modifier for the status chip.
export const statusTone = (status) => String(STATUSES[stepIndex(status)]).toLowerCase();

// One entry per step for the stepper: done, current or upcoming, plus its date.
export const statusSteps = (order = {}) => {
  const current = stepIndex(order.orderStatus);
  return STATUSES.map((label, i) => ({
    label,
    state: i < current ? "done" : i === current ? "current" : "upcoming",
    date: i <= current ? order[STAMPS[label]] || "" : "",
  }));
};
