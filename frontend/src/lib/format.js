const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (value) => usd.format(Number(value) || 0);

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

// ISO strings from the API (Firestore timestamps) to "Dec 28, 2026"; "" when missing.
export const formatDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? day.format(date) : "";
};
