const { isDemoUid, isDemoAdminUid } = require("./demo");

// What the public demo admin may see of real people. Everyone with the demo
// password can open the admin pages, so real visitors' emails, street
// addresses and phone numbers are masked for it. Sample data (made-up
// customers, `sample: true`) and the demo accounts stay readable.
const HIDDEN = "Hidden in the demo";

function maskEmail(email) {
  const [name, domain] = String(email || "").split("@");
  if (!domain) return "";
  return `${name.slice(0, 1)}***@${domain}`;
}

const isDemoViewer = (viewer) => Boolean(viewer && viewer.demoAdmin);
const isDemoAccount = (uid) => isDemoUid(uid) || isDemoAdminUid(uid);

function redactUser(user, viewer) {
  if (!isDemoViewer(viewer) || isDemoAccount(user._id) || user.sample) return user;
  return { ...user, email: maskEmail(user.email), shippingInfo: undefined };
}

function redactOrder(order, viewer) {
  if (!isDemoViewer(viewer) || order.sample || isDemoAccount(order.user && order.user._id)) return order;
  const info = order.shippingInfo || {};
  return {
    ...order,
    user: { ...order.user, email: maskEmail(order.user && order.user.email) },
    shippingInfo: { city: info.city, country: info.country, address: HIDDEN, postalCode: "", phoneNo: HIDDEN },
  };
}

module.exports = { maskEmail, redactUser, redactOrder, HIDDEN };
