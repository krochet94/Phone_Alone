const { HttpError } = require("./http");

const BRANDS = [
  "Samsung", "Apple", "Google", "Xiaomi", "OnePlus", "Oppo", "Vivo", "Honor",
  "Motorola", "Nothing", "Sony", "Huawei", "Realme", "Poco", "Nokia", "Infinix",
  "Tecno", "Lenovo", "LG", "Asus", "ZTE", "Others",
];
const NETWORKS = ["4G", "5G"];
const ORDER_STATUSES = ["Processing", "Shipped", "Delivered"];
const ROLES = ["user", "admin"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = (message) => {
  throw new HttpError(message, 400);
};

function requireString(value, label, max = 2000) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) fail(`Please enter ${label}`);
  if (text.length > max) fail(`${label} cannot exceed ${max} characters`);
  return text;
}

function requireNumber(value, label, { min = 0, max = Infinity } = {}) {
  const n = Number(value);
  if (value === "" || value === null || value === undefined || Number.isNaN(n)) {
    fail(`Please enter ${label}`);
  }
  if (n < min || n > max) fail(`${label} must be between ${min} and ${max}`);
  return n;
}

function requireEmail(value) {
  const email = requireString(value, "your email", 254).toLowerCase();
  if (!EMAIL_RE.test(email)) fail("Please enter a valid email");
  return email;
}

// Extra specs shown on the product page. Optional, so older admin forms and
// products keep working; present values are checked and kept on edit.
function optionalSpecs(specs) {
  const extra = {};
  const num = (key, label, max) => {
    if (specs[key] === undefined || specs[key] === null || specs[key] === "") return;
    extra[key] = requireNumber(specs[key], label, { min: 1, max });
  };
  num("battery", "battery capacity in mAh", 20000);
  num("charging", "charging speed in W", 500);
  num("refresh", "refresh rate in Hz", 240);
  num("weight", "weight in grams", 1000);
  if (specs.network !== undefined && specs.network !== "") {
    if (!NETWORKS.includes(specs.network)) fail("Network must be 4G or 5G");
    extra.network = specs.network;
  }
  return extra;
}

// Product payload from the admin forms (specs arrive as a JSON string).
function parseProduct(body) {
  let specs = body.specs;
  if (typeof specs === "string") {
    try {
      specs = JSON.parse(specs);
    } catch {
      fail("Product specs are not valid JSON");
    }
  }
  specs = specs || {};
  const brand = requireString(body.brand, "product brand", 30);
  if (!BRANDS.includes(brand)) fail("Please select brand name");

  return {
    name: requireString(body.name, "product name", 100),
    brand,
    price: requireNumber(body.price, "product price", { max: 999999 }),
    description: requireString(body.description, "product description", 5000),
    seller: requireString(body.seller, "product seller", 100),
    stock: Math.floor(requireNumber(body.stock, "product stock", { max: 99999 })),
    specs: {
      processor: requireString(specs.processor, "processor details", 100),
      memory: requireNumber(specs.memory, "RAM size in GB", { max: 64 }),
      storage: requireNumber(specs.storage, "storage size in GB", { max: 4096 }),
      display: requireNumber(specs.display, "display size", { max: 20 }),
      camera: {
        front: requireNumber(specs.camera && specs.camera.front, "front camera MP", { max: 500 }),
        rear: requireNumber(specs.camera && specs.camera.rear, "rear camera MP", { max: 500 }),
      },
      os: requireString(specs.os, "operating system details", 100),
      ...optionalSpecs(specs),
    },
  };
}

function parseImages(images) {
  if (images === undefined || images === null || images === "") return undefined;
  const list = Array.isArray(images) ? images : [images];
  if (list.length > 6) fail("A product can have at most 6 images");
  return list;
}

function parseShippingInfo(info = {}) {
  return {
    address: requireString(info.address, "your address", 200),
    city: requireString(info.city, "your city", 100),
    phoneNo: requireString(String(info.phoneNo ?? ""), "your phone number", 30),
    postalCode: requireString(String(info.postalCode ?? ""), "your postal code", 20),
    country: requireString(info.country, "your country", 100),
  };
}

// Cart lines: only product ids and quantities are trusted from the client.
function parseCartLines(items) {
  if (!Array.isArray(items) || items.length === 0) fail("Your cart is empty");
  if (items.length > 50) fail("Too many items in one order");
  const merged = new Map();
  for (const item of items) {
    const id = requireString(String(item.product ?? ""), "a product id", 128);
    const quantity = requireNumber(item.quantity, "a quantity", { min: 1, max: 100 });
    if (!Number.isInteger(quantity)) fail("Quantity must be a whole number");
    merged.set(id, (merged.get(id) || 0) + quantity);
  }
  return [...merged].map(([product, quantity]) => ({ product, quantity }));
}

module.exports = {
  BRANDS,
  NETWORKS,
  ORDER_STATUSES,
  ROLES,
  requireString,
  requireNumber,
  requireEmail,
  parseProduct,
  parseImages,
  parseShippingInfo,
  parseCartLines,
};
