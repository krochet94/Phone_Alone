import { describe, expect, it } from "vitest";
import { calculateTotals, toCents } from "../src/lib/pricing.js";
import { filterProducts, paginate, parseRanges } from "../src/lib/productQuery.js";

describe("calculateTotals", () => {
  it("adds 5% tax and a $25 shipping fee for small orders", () => {
    expect(calculateTotals([{ price: 100, quantity: 1 }])).toEqual({
      itemsPrice: 100, shippingPrice: 25, taxPrice: 5, totalPrice: 130,
    });
  });

  it("ships free above $200", () => {
    expect(calculateTotals([{ price: 150, quantity: 2 }]).shippingPrice).toBe(0);
  });

  it("converts to cents without float drift", () => {
    expect(toCents(19.99)).toBe(1999);
  });
});

describe("filterProducts", () => {
  const products = [
    { name: "Galaxy S21", brand: "Samsung", price: 900, rating: 4.5, specs: { memory: 12, storage: 256 } },
    { name: "iPhone SE", brand: "Apple", price: 400, rating: 3.9, specs: { memory: 4, storage: 64 } },
    { name: "Galaxy A52", brand: "Samsung", price: 350, rating: 0, specs: { memory: 6, storage: 128 } },
  ];

  it("matches keywords case-insensitively", () => {
    expect(filterProducts(products, { keyword: "galaxy" }).map((p) => p.name)).toEqual(["Galaxy S21", "Galaxy A52"]);
  });

  it("applies brand and bracket-style ranges together", () => {
    const result = filterProducts(products, { brand: "Samsung", "price[lte]": "500", "specs.memory[gte]": "4" });
    expect(result.map((p) => p.name)).toEqual(["Galaxy A52"]);
  });

  it("ignores unknown fields and non-numeric values", () => {
    expect(parseRanges({ "stock[gte]": "1", "price[gte]": "abc", "rating[gte]": "4" })).toEqual([
      { field: "rating", op: "gte", value: "4" },
    ]);
  });

  it("paginates 8 per page by default", () => {
    const many = Array.from({ length: 10 }, (_, i) => i);
    expect(paginate(many, "2")).toEqual([8, 9]);
    expect(paginate(many, "nope")).toHaveLength(8);
  });
});
