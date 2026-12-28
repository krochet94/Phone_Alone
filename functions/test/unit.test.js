import { describe, expect, it } from "vitest";
import { calculateTotals, toCents } from "../src/lib/pricing.js";
import sample from "../src/lib/sampleData.js";
import { parseProduct } from "../src/lib/validate.js";
import { reviewFeed } from "../src/lib/reviews.js";
import catalog from "../src/data/products.json";
import { filterProducts, paginate, parseRanges, sortProducts } from "../src/lib/productQuery.js";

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

  it("keeps only foldables and filters by battery", () => {
    const more = [...products, { name: "Galaxy Z Flip7", price: 1099, specs: { battery: 4300 } }, { name: "Big", price: 200, specs: { battery: 6000 } }];
    expect(filterProducts(more, { foldable: "1" }).map((p) => p.name)).toEqual(["Galaxy Z Flip7"]);
    expect(filterProducts(more, { "specs.battery[gte]": "5500" }).map((p) => p.name)).toEqual(["Big"]);
  });

  it("sorts by price and rating, and keeps the given order otherwise", () => {
    const names = (sort) => sortProducts(products, sort).map((p) => p.name);
    expect(names("price-asc")).toEqual(["Galaxy A52", "iPhone SE", "Galaxy S21"]);
    expect(names("price-desc")).toEqual(["Galaxy S21", "iPhone SE", "Galaxy A52"]);
    expect(names("rating")).toEqual(["Galaxy S21", "iPhone SE", "Galaxy A52"]);
    expect(names("bogus")).toEqual(["Galaxy S21", "iPhone SE", "Galaxy A52"]);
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

describe("sample data", () => {
  const ids = new Set(catalog.map((p) => p.id));

  it("gives every catalog product a unique id", () => {
    expect(ids.size).toBe(catalog.length);
    catalog.forEach((p) => expect(p.id).toMatch(/^[a-z0-9-]+$/));
  });

  it("only points at products that exist, with sample flags and valid ratings", () => {
    const demo = sample.demoOrders({ uid: "u", name: "Demo", email: "d@x.test" }, Date.now());
    const history = sample.historyOrders(Date.now());
    expect(history).toHaveLength(20);
    for (const { data } of [...demo, ...history]) {
      expect(data.sample).toBe(true);
      data.orderItems.forEach((item) => expect(ids.has(item.product)).toBe(true));
    }
    for (const { productId, review } of sample.demoReviews("u", "Demo")) {
      expect(ids.has(productId)).toBe(true);
      expect(review).toMatchObject({ demo: true, sample: true });
    }
    for (const id of ids) {
      sample.publicReviews(id).forEach((r) => {
        expect(r.rating).toBeGreaterThanOrEqual(1);
        expect(r.rating).toBeLessThanOrEqual(5);
        expect(r.user).toMatch(/^sample-reviewer-/);
      });
    }
  });
});

describe("reviewFeed", () => {
  it("flattens reviews with their phone, newest first and undated last", () => {
    const products = [
      { _id: "a", name: "A", brand: "Apple", images: [{ url: "/a.webp" }], room: { wall: "#fff" }, reviews: [
        { _id: "u1", rating: 5, createdAt: "2026-12-01T00:00:00.000Z" },
        { _id: "u2", rating: 2 },
      ] },
      { _id: "b", name: "B", reviews: [{ _id: "u3", rating: 4, createdAt: "2026-12-20T00:00:00.000Z" }] },
      { _id: "c", name: "C" },
    ];
    const feed = reviewFeed(products);
    expect(feed.map((r) => r._id)).toEqual(["u3", "u1", "u2"]);
    expect(feed[1].product).toEqual({ _id: "a", name: "A", brand: "Apple", picture: "/a.webp", room: { wall: "#fff" } });
    expect(feed[0].product).toMatchObject({ brand: "", picture: "", room: null });
  });

  it("dates sample reviews in the past, the same way on every seed", () => {
    const now = Date.UTC(2026, 11, 28);
    const id = catalog[0].id;
    const first = sample.publicReviews(id, now).map((r) => r.createdAt.toMillis());
    expect(sample.publicReviews(id, now).map((r) => r.createdAt.toMillis())).toEqual(first);
    for (const ms of first) expect(ms).toBeLessThan(now);
    for (const { review } of sample.demoReviews("u", "Demo", now)) expect(review.createdAt.toMillis()).toBeLessThan(now);
  });
});

describe("parseProduct optional specs", () => {
  const base = {
    name: "P", brand: "Google", price: 1, description: "d", seller: "s", stock: 1,
    specs: { processor: "X", memory: 8, storage: 128, display: 6.3, camera: { front: 10, rear: 50 }, os: "Android" },
  };

  it("keeps battery, charging, refresh, weight and network when given", () => {
    const product = parseProduct({ ...base, specs: { ...base.specs, battery: "5000", charging: 45, refresh: 120, weight: 190, network: "5G" } });
    expect(product.specs).toMatchObject({ battery: 5000, charging: 45, refresh: 120, weight: 190, network: "5G" });
  });

  it("leaves them out when missing and rejects bad values", () => {
    expect(parseProduct(base).specs.battery).toBeUndefined();
    expect(() => parseProduct({ ...base, specs: { ...base.specs, network: "6G" } })).toThrow(/4G or 5G/);
    expect(() => parseProduct({ ...base, specs: { ...base.specs, refresh: 999 } })).toThrow();
  });

  it("checks every seeded product against the admin rules", () => {
    for (const p of catalog) expect(() => parseProduct(p)).not.toThrow();
  });
});
