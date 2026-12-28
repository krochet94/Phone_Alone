// Totals shown on Confirm order and Payment before the shopper pays. The API
// recomputes them from the catalog (functions/src/lib/pricing.js, same rules)
// and never trusts these numbers.
export const FREE_SHIPPING_OVER = 200;
export const SHIPPING_FEE = 25;
export const TAX_RATE = 0.05;

const round2 = (n) => Number(n.toFixed(2));

export const orderPrices = (cartItems) => {
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const shippingPrice = itemsPrice > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const taxPrice = round2(TAX_RATE * itemsPrice);
  const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};
