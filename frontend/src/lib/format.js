const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (value) => usd.format(Number(value) || 0);

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
