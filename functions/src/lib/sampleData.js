// Sample data that makes the store look lived-in: public reviews from made-up
// customers, the demo account's orders, reviews and address, and older orders
// for the admin dashboard. Everything here is flagged `sample: true`.
//
// Made-up customers have no Firebase Auth account (no password exists for
// them); they are only names on reviews and orders.
//
// Used by scripts/seed.js (catalog reviews, admin history) and by demoReset
// (the demo account's set, restored every hour with dates relative to "now").

const { Timestamp } = require("firebase-admin/firestore");
const { calculateTotals } = require("./pricing");
const catalog = require("../data/products.json");

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const avatar = (name) => ({ public_id: "sample", url: `/images/avatars/${name}.webp` });

const AVATARS = {
  demo: avatar("demo"),
  customer: avatar("customer"),
  admin: avatar("admin"),
};

const DEMO_SHIPPING = {
  address: "27 Mabini Street, Unit 4B",
  city: "Makati",
  postalCode: "1210",
  phoneNo: "+63 917 555 0142",
  country: "Philippines",
};

const CUSTOMER_SHIPPING = {
  address: "88 Orchard Road, #12-04",
  city: "Singapore",
  postalCode: "238839",
  phoneNo: "+65 6555 0199",
  country: "Singapore",
};

// Made-up reviewers: [id, display name].
const REVIEWERS = [
  ["sample-reviewer-1", "Bea Santos"],
  ["sample-reviewer-2", "Marco Reyes"],
  ["sample-reviewer-3", "Hana Kim"],
  ["sample-reviewer-4", "Liam Carter"],
  ["sample-reviewer-5", "Aisha Rahman"],
  ["sample-reviewer-6", "Diego Alvarez"],
  ["sample-reviewer-7", "Mei Tanaka"],
  ["sample-reviewer-8", "Noah Fischer"],
  ["sample-reviewer-9", "Priya Nair"],
  ["sample-reviewer-10", "Jonas Berg"],
];

// Public reviews per catalog id: [reviewer index, rating 1-5, comment].
const PUBLIC_REVIEWS = {
  "apple-iphone-13-pro": [
    [0, 5, "Great cameras and the display is smooth."],
    [3, 4, "Battery easily lasts a day. Wish it charged faster."],
  ],
  "xiaomi-11t-pro": [
    [1, 4, "Charges very fast. Software has some ads."],
    [6, 5, "Full charge while I shower. Screen is gorgeous."],
  ],
  "realme-9-5g-speed": [[2, 4, "Solid phone for the price."]],
  "samsung-galaxy-s21-ultra": [
    [4, 5, "The zoom camera is unreal for concerts."],
    [7, 4, "Big and heavy, but the screen is the best I've used."],
  ],
  "infinix-hot-11s": [[5, 4, "Huge battery, does everything I need."]],
  "poco-x4-gt": [[8, 5, "Games run smooth at 144 Hz. Great value."]],
  "vivo-x70": [[9, 4, "Night photos are really clean."]],
};

const publicReviews = (productId) =>
  (PUBLIC_REVIEWS[productId] || []).map(([who, rating, comment]) => {
    const [id, name] = REVIEWERS[who];
    return { _id: id, user: id, name, rating, comment, sample: true };
  });

// The demo account's own reviews (hidden from the public like any demo review).
const DEMO_REVIEWS = {
  "apple-iphone-se": [5, "Small, light and fast. Touch ID still wins for me."],
  "oppo-reno-10x": [4, "The periscope zoom is fun. Bought it for travel photos."],
  "realme-gt-master": [3, "Good phone, but the back scratches easily."],
};

const demoReviews = (uid, name) =>
  Object.entries(DEMO_REVIEWS).map(([productId, [rating, comment]]) => ({
    productId,
    review: { _id: uid, user: uid, name, rating, comment, demo: true, sample: true },
  }));

const byId = new Map(catalog.map((product) => [product.id, product]));

function orderItems(lines) {
  return lines.map(([id, quantity]) => {
    const product = byId.get(id);
    if (!product) throw new Error(`sampleData: unknown catalog id ${id}`);
    return {
      product: id,
      name: product.name,
      price: product.price,
      image: product.images[0].url,
      quantity,
    };
  });
}

// Status timestamps follow from the order's age: shipped a day after paying,
// delivered three days after that.
function sampleOrder({ id, user, lines, ageMs, status, shippingInfo, now }) {
  const items = orderItems(lines);
  const at = (ms) => Timestamp.fromMillis(now - ms);
  return {
    id,
    data: {
      user: user.uid,
      userName: user.name,
      userEmail: user.email,
      orderItems: items,
      shippingInfo,
      ...calculateTotals(items),
      paymentInfo: { id, status: "succeeded" },
      paidAt: at(ageMs),
      createdAt: at(ageMs),
      orderStatus: status,
      ...(status !== "Processing" ? { shippedAt: at(ageMs - DAY) } : {}),
      ...(status === "Delivered" ? { deliveredAt: at(ageMs - 4 * DAY) } : {}),
      sample: true,
    },
  };
}

const DEMO_ORDERS = [
  { lines: [["poco-x4-gt", 1]], ageMs: 2 * HOUR, status: "Processing" },
  { lines: [["vivo-x70", 1], ["infinix-hot-11s", 1]], ageMs: 2 * DAY, status: "Shipped" },
  { lines: [["oppo-reno-10x", 1]], ageMs: 12 * DAY, status: "Delivered" },
  { lines: [["realme-gt-master", 1]], ageMs: 34 * DAY, status: "Delivered" },
  { lines: [["apple-iphone-se", 2]], ageMs: 80 * DAY, status: "Delivered" },
];

const demoOrders = (user, now) =>
  DEMO_ORDERS.map((order, i) =>
    sampleOrder({ ...order, id: `sample-demo-${i + 1}`, user, shippingInfo: DEMO_SHIPPING, now })
  );

// Older orders from made-up customers, spread over about three months, so the
// admin dashboard has sales to show. Seeded once; they never touch stock.
const CITIES = [
  ["Quezon City", "Philippines", "1100"],
  ["Cebu City", "Philippines", "6000"],
  ["Kuala Lumpur", "Malaysia", "50450"],
  ["Jakarta", "Indonesia", "10110"],
  ["Bangkok", "Thailand", "10200"],
  ["Ho Chi Minh City", "Vietnam", "700000"],
];

function historyOrders(now) {
  const ids = catalog.map((product) => product.id);
  const statuses = ["Delivered", "Delivered", "Delivered", "Shipped", "Delivered", "Processing"];
  return Array.from({ length: 20 }, (_, i) => {
    const [reviewerId, name] = REVIEWERS[i % REVIEWERS.length];
    const [city, country, postalCode] = CITIES[i % CITIES.length];
    const lines = [[ids[(i * 7) % ids.length], 1]];
    if (i % 4 === 0) lines.push([ids[(i * 3 + 1) % ids.length], 1]);
    const ageMs = Math.round((90 - i * 4.4) * DAY);
    return sampleOrder({
      id: `sample-history-${String(i + 1).padStart(2, "0")}`,
      user: { uid: reviewerId.replace("reviewer", "customer"), name, email: `${reviewerId}@example.test` },
      lines,
      ageMs,
      status: ageMs < 2 * DAY ? statuses[5] : statuses[i % 5],
      shippingInfo: { address: `${10 + i} Sample Street`, city, postalCode, phoneNo: "+00 000 0000", country },
      now,
    });
  });
}

module.exports = {
  AVATARS,
  DEMO_SHIPPING,
  CUSTOMER_SHIPPING,
  REVIEWERS,
  publicReviews,
  demoReviews,
  demoOrders,
  historyOrders,
};
