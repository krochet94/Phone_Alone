const FREE_SHIPPING_OVER = 200;
const SHIPPING_FEE = 25;
const TAX_RATE = 0.05;

const round2 = (n) => Math.round(n * 100) / 100;

// Single source of truth for order totals. The client shows the same numbers,
// but the server never trusts prices sent by the browser.
function calculateTotals(lines) {
  const itemsPrice = round2(
    lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  );
  const shippingPrice = itemsPrice > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const taxPrice = round2(itemsPrice * TAX_RATE);
  const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
}

const toCents = (amount) => Math.round(amount * 100);

module.exports = { calculateTotals, toCents };
