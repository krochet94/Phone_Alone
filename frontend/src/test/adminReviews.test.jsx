import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import ProductReviews from "../components/admin/ProductReviews";
import {
  barPercent,
  filterReviews,
  forProduct,
  productOptions,
  starSummary,
} from "../components/admin/reviewFeed";
import { axeViolations, phone, renderWithProviders } from "./utils";

const s25 = { _id: "s25", name: "Galaxy S25", brand: "Samsung", picture: "/s25.webp", room: null };
const p9a = { _id: "p9a", name: "Pixel 9a", brand: "Google", picture: "", room: null };
const reviews = [
  { _id: "u1", user: "u1", name: "Bea Santos", rating: 5, comment: "Lovely zoom", createdAt: "2026-12-20T10:00:00.000Z", product: s25 },
  { _id: "u2", user: "u2", name: "Marco Reyes", rating: 2, comment: "Battery drains fast", createdAt: "2026-12-26T10:00:00.000Z", product: s25 },
  { _id: "u3", user: "u3", name: "Hana Kim", rating: 4, comment: "Clean software", product: p9a },
  { _id: "demo", user: "demo", name: "Demo Shopper", rating: 1, comment: "Testing", createdAt: "2026-12-27T10:00:00.000Z", demo: true, product: p9a },
];
const products = [phone({ _id: "s25", name: "Galaxy S25" }), phone({ _id: "p9a", name: "Pixel 9a" }), phone({ _id: "ip16", name: "iPhone 16" })];
const admin = {
  auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } },
  products: { products },
};

describe("reviews feed rules", () => {
  const ids = (list) => list.map((r) => r._id);

  it("sorts by date with undated last, by stars and by phone", () => {
    expect(ids(filterReviews(reviews))).toEqual(["demo", "u2", "u1", "u3"]);
    expect(ids(filterReviews(reviews, { sort: "oldest" }))).toEqual(["u1", "u2", "demo", "u3"]);
    expect(ids(filterReviews(reviews, { sort: "lowest" }))).toEqual(["demo", "u2", "u3", "u1"]);
    expect(ids(filterReviews(reviews, { sort: "highest" }))).toEqual(["u1", "u3", "u2", "demo"]);
    expect(ids(filterReviews(reviews, { sort: "phone" }))).toEqual(["u2", "u1", "demo", "u3"]);
  });

  it("filters by stars, words and phone", () => {
    expect(ids(filterReviews(reviews, { stars: 2 }))).toEqual(["u2"]);
    expect(ids(filterReviews(reviews, { query: "battery" }))).toEqual(["u2"]);
    expect(ids(filterReviews(reviews, { query: "pixel hana" }))).toEqual(["u3"]);
    expect(ids(forProduct(reviews, "p9a"))).toEqual(["u3", "demo"]);
    expect(forProduct(reviews, "")).toHaveLength(4);
  });

  it("summarises stars without counting demo reviews in the average", () => {
    const summary = starSummary(reviews);
    expect(summary.counts.map((c) => c.count)).toEqual([1, 1, 0, 1, 1]);
    expect(summary).toMatchObject({ total: 4, hidden: 1 });
    expect(summary.average).toBeCloseTo(11 / 3);
    expect(starSummary([]).average).toBe(0);
    expect(barPercent(1, 4)).toBe(25);
    expect(barPercent(3, 0)).toBe(0);
  });

  it("offers every phone A–Z with its review count", () => {
    expect(productOptions(reviews, products).map((o) => `${o.name} ${o.count}`)).toEqual([
      "Galaxy S25 2",
      "iPhone 16 0",
      "Pixel 9a 2",
    ]);
    expect(productOptions(reviews, []).map((o) => o._id)).toEqual(["s25", "p9a"]);
  });
});

describe("Reviews page", () => {
  let get;
  beforeEach(() => {
    get = vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/admin/reviews")) return { data: { reviews } };
      return { data: { products } };
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const renderPage = (route = "/admin/reviews") =>
    renderWithProviders(<ProductReviews />, { route, path: "/admin/reviews", state: admin });

  it("shows every review as a card with phone, reviewer, stars, date and demo flag", async () => {
    const { container } = renderPage();
    const feed = await screen.findByRole("list");
    expect(get).toHaveBeenCalledWith("/api/v1/admin/reviews");
    expect(within(feed).getAllByRole("listitem")).toHaveLength(4);
    const first = within(feed).getAllByRole("listitem")[0];
    expect(within(first).getByRole("link", { name: "Pixel 9a" })).toHaveAttribute("href", "/admin/product/p9a");
    expect(within(first).getByText("Demo, hidden from shoppers")).toBeInTheDocument();
    expect(within(first).getByRole("img", { name: "Rated 1 out of 5" })).toBeInTheDocument();
    expect(screen.getByText("Dec 26, 2026")).toBeInTheDocument();
    expect(screen.getByText("No date")).toBeInTheDocument();
    expect(screen.getByText(/1 demo, not counted/)).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("pre-selects the phone from ?product= and filters by stars and search", async () => {
    renderPage("/admin/reviews?product=s25");
    await screen.findByRole("list");
    expect(screen.getByLabelText("Phone")).toHaveValue("s25");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "2 stars: 1" }));
    expect(screen.getByRole("button", { name: "2 stars: 1" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "All stars" }));
    await userEvent.type(screen.getByLabelText("Search"), "zoom");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Showing 1 of 2 reviews")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Phone"), "ip16");
    expect(screen.getByText("No reviews for this phone yet.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByLabelText("Phone")).toHaveValue("");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("deletes a review only after confirming, then reloads the feed", async () => {
    const del = vi.spyOn(axios, "delete").mockResolvedValue({ data: { success: true } });
    renderPage();
    await screen.findByRole("list");
    const button = screen.getByRole("button", { name: "Delete Marco Reyes review of Galaxy S25" });
    await userEvent.click(button);
    const dialog = await screen.findByRole("dialog", { name: "Delete Marco Reyes's review?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(del).not.toHaveBeenCalled();
    await userEvent.click(button);
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(del).toHaveBeenCalledWith("/api/v1/reviews?id=u2&productId=s25");
    await vi.waitFor(() =>
      expect(get.mock.calls.filter(([u]) => u.includes("/admin/reviews"))).toHaveLength(2)
    );
    expect(get).toHaveBeenCalledWith("/api/v1/admin/products");
  });
});
