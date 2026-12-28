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
  "samsung-galaxy-s25-ultra": [
    [0, 5, "The anti-glare screen is a game changer at the beach."],
    [3, 4, "Superb zoom and battery. It is big, so get a grippy case."],
    [7, 5, "S Pen for quick notes in meetings, can't go back now."],
  ],
  "google-pixel-9a": [
    [1, 5, "Best camera I've had for under $500. Night Sight is magic."],
    [5, 4, "Seven years of updates sold me. Bezels are a bit thick."],
  ],
  "nothing-phone-3a": [
    [2, 5, "The lights on the back still make me smile. Clean software."],
    [8, 4, "Periscope zoom at this price is wild. Speakers are average."],
  ],
  "apple-iphone-17-pro": [
    [4, 5, "Video is stunning and it never gets hot while gaming."],
    [9, 4, "Love the orange. Heavier than my old Pro."],
  ],
  "samsung-galaxy-a16-5g": [
    [6, 4, "Bought it for my mum. Big clear screen, easy to use."],
    [1, 3, "Fine for calls and chats, slows down with heavy games."],
  ],
  "xiaomi-15-ultra": [[3, 5, "Feels like carrying a real camera. Leica colours are lovely."]],
  "tecno-spark-30-pro": [[5, 4, "Great screen for the money. Lots of preinstalled apps though."]],
  "oneplus-13r": [
    [7, 5, "Two days of battery and charges in 40 minutes."],
    [0, 4, "Fast and smooth. Camera is good, not great."],
  ],
  "motorola-razr-2025": [[2, 4, "The outside screen is all I use for quick replies."]],
  "poco-x7-pro": [
    [8, 5, "Genshin at high settings without stutter. Insane value."],
    [4, 4, "Battery is a beast. HyperOS has some bloat to remove."],
  ],
  "infinix-hot-50-pro-plus": [[9, 4, "So thin and light. Camera is okay in daylight."]],
  "samsung-galaxy-z-fold7": [[6, 5, "Replaced my tablet. Finally thin enough to pocket."]],
  "honor-400": [[1, 4, "Portraits look professional. Charging is quick."]],
  "apple-iphone-16e": [[2, 4, "Simple, fast and the battery outlasts my old 13."]],
  "realme-c75": [[5, 4, "Survived a drop in a puddle. Battery lasts forever."]],
  "oppo-find-x8-pro": [[0, 5, "The 6x zoom got me concert shots from the back row."]],
  "vivo-x200-pro": [[7, 5, "Telephoto portraits are the best I've seen on a phone."]],
  "google-pixel-10-pro": [[4, 4, "Magnetic charging is handy. Zoom is impressive."]],
  "samsung-galaxy-a56-5g": [[3, 4, "Feels premium for a mid-ranger. Good battery."]],
  "samsung-galaxy-z-flip7": [[8, 5, "Selfies with the main camera from the cover screen. Fun!"]],
};

// A steady made-up age for a sample review: 1 to 90 days, from its product id
// and place, so a re-seed spreads the dates the same way.
function reviewAgeMs(productId, index) {
  let hash = index * 31;
  for (const ch of productId) hash = (hash * 33 + ch.charCodeAt(0)) % 100003;
  return (1 + (hash % 90)) * DAY + (hash % 24) * HOUR;
}

const publicReviews = (productId, now = Date.now()) =>
  (PUBLIC_REVIEWS[productId] || []).map(([who, rating, comment], index) => {
    const [id, name] = REVIEWERS[who];
    const createdAt = Timestamp.fromMillis(now - reviewAgeMs(productId, index));
    return { _id: id, user: id, name, rating, comment, createdAt, sample: true };
  });

// The demo account's own reviews (hidden from the public like any demo review).
const DEMO_REVIEWS = {
  "samsung-galaxy-z-flip7": [5, "Folds into my smallest bag. The cover screen does almost everything."],
  "poco-x7-pro": [4, "Crazy fast for the price. Took a while to remove the extra apps."],
  "apple-iphone-16e": [3, "Solid phone, but I miss having a zoom lens."],
};

const demoReviews = (uid, name, now = Date.now()) =>
  Object.entries(DEMO_REVIEWS).map(([productId, [rating, comment]], index) => ({
    productId,
    review: {
      _id: uid,
      user: uid,
      name,
      rating,
      comment,
      createdAt: Timestamp.fromMillis(now - (2 + index * 4) * DAY),
      demo: true,
      sample: true,
    },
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
  { lines: [["nothing-phone-3a", 1]], ageMs: 2 * HOUR, status: "Processing" },
  { lines: [["google-pixel-9a", 1], ["samsung-galaxy-a16-5g", 1]], ageMs: 2 * DAY, status: "Shipped" },
  { lines: [["samsung-galaxy-z-flip7", 1]], ageMs: 12 * DAY, status: "Delivered" },
  { lines: [["poco-x7-pro", 1]], ageMs: 34 * DAY, status: "Delivered" },
  { lines: [["apple-iphone-16e", 2]], ageMs: 80 * DAY, status: "Delivered" },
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

// Phones the demo account has saved, restored every hour.
const DEMO_WISHLIST = ["google-pixel-10-pro", "samsung-galaxy-z-flip7", "nothing-phone-3a"];

module.exports = {
  AVATARS,
  DEMO_SHIPPING,
  DEMO_WISHLIST,
  CUSTOMER_SHIPPING,
  REVIEWERS,
  publicReviews,
  demoReviews,
  demoOrders,
  historyOrders,
};
