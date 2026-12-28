import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Route } from "react-router";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import AdminLayout from "../components/admin/AdminLayout";
import ProductList from "../components/admin/ProductList";
import { brandsOf, filterProducts, lowStockIds, stockPercent } from "../components/admin/productTable";
import { axeViolations, phone, renderWithProviders } from "./utils";

const products = [
  phone({ _id: "s25", name: "Galaxy S25", brand: "Samsung", price: 1299, stock: 2, rating: 4.6, numOfReviews: 5 }),
  phone({ _id: "p9a", name: "Pixel 9a", brand: "Google", price: 499, stock: 40, rating: 4.1, numOfReviews: 9 }),
  phone({ _id: "ip16", name: "iPhone 16", brand: "Apple", price: 799, stock: 0, rating: 0, numOfReviews: 0 }),
];
const admin = { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } };

describe("products table rules", () => {
  it("searches, filters by brand and low stock, and sorts", () => {
    const names = (list) => list.map((p) => p.name);
    expect(names(filterProducts(products))).toEqual(["Galaxy S25", "iPhone 16", "Pixel 9a"]);
    expect(names(filterProducts(products, { query: "pix" }))).toEqual(["Pixel 9a"]);
    expect(names(filterProducts(products, { query: "samsung galaxy" }))).toEqual(["Galaxy S25"]);
    expect(names(filterProducts(products, { brand: "Apple" }))).toEqual(["iPhone 16"]);
    expect(names(filterProducts(products, { lowOnly: true, sort: "stock-asc" }))).toEqual(["iPhone 16", "Galaxy S25"]);
    expect(names(filterProducts(products, { sort: "price-desc" }))).toEqual(["Galaxy S25", "iPhone 16", "Pixel 9a"]);
    expect(names(filterProducts(products, { sort: "reviews-desc" }))).toEqual(["Pixel 9a", "Galaxy S25", "iPhone 16"]);
    expect(brandsOf(products)).toEqual(["Apple", "Google", "Samsung"]);
    expect([...lowStockIds(products)].sort()).toEqual(["ip16", "s25"]);
    expect(stockPercent(10, 40)).toBe(25);
    expect(stockPercent(5, 0)).toBe(0);
  });
});

describe("All Products page", () => {
  let get;
  beforeEach(() => {
    get = vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/admin/orders")) return { data: { orders: [], totalAmount: 0 } };
      if (url.includes("/reviews")) return { data: { reviews: [] } };
      return { data: { products } };
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const renderPage = () =>
    renderWithProviders(null, {
      route: "/admin/products",
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/admin/products" element={<ProductList />} />
        </Route>
      ),
      state: admin,
    });

  it("shows every column, red low stock and the row actions", async () => {
    const { container } = renderPage();
    const table = await screen.findByRole("table", { name: "All products" });
    const row = within(table).getByRole("row", { name: /Galaxy S25/ });
    expect(within(row).getByText("$1,299.00")).toBeInTheDocument();
    expect(within(row).getByText("Samsung")).toBeInTheDocument();
    expect(within(row).getByText("Low")).toBeInTheDocument();
    expect(within(row).getByRole("img", { name: "Rated 4.6 out of 5" })).toBeInTheDocument();
    expect(within(row).getByRole("link", { name: "Edit Galaxy S25" })).toHaveAttribute("href", "/admin/product/s25");
    expect(within(row).getByRole("link", { name: /View Galaxy S25 in store/ })).toHaveAttribute("href", "/product/s25");
    expect(within(row).getByRole("link", { name: "Reviews of Galaxy S25" })).toHaveAttribute("href", "/admin/reviews?product=s25");
    expect(within(table).getByRole("row", { name: /iPhone 16/ })).toHaveTextContent("Out");
    expect(screen.getByRole("link", { name: "New product" })).toHaveAttribute("href", "/admin/product");
    // Products load once, in the layout.
    expect(get.mock.calls.filter(([u]) => u.includes("/admin/products"))).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("filters with search, brand, low stock and clears", async () => {
    renderPage();
    await screen.findByRole("table", { name: "All products" });
    await userEvent.type(screen.getByLabelText("Search"), "pixel");
    expect(screen.getByText("Showing 1 of 3 products")).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText("Search"));
    await userEvent.click(screen.getByRole("switch", { name: /Low stock only/ }));
    expect(screen.getByText("Showing 2 of 3 products")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Brand"), "Google");
    expect(screen.getByText("No products match these filters.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Showing 3 of 3 products")).toBeInTheDocument();
  });

  it("says the catalog is empty, with nothing to clear, when there are no products", async () => {
    get.mockImplementation(async (url) => {
      if (url.includes("/admin/orders")) return { data: { orders: [], totalAmount: 0 } };
      if (url.includes("/reviews")) return { data: { reviews: [] } };
      return { data: { products: [] } };
    });
    renderPage();
    expect(await screen.findByText("No products yet.")).toBeInTheDocument();
    expect(screen.getByText("Showing 0 of 0 products")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });

  it("deletes only after confirming, then reloads the list", async () => {
    const del = vi.spyOn(axios, "delete").mockResolvedValue({ data: { success: true } });
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Delete Pixel 9a" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete Pixel 9a?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(del).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Delete Pixel 9a" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(del).toHaveBeenCalledWith("/api/v1/admin/product/p9a");
    await vi.waitFor(() =>
      expect(get.mock.calls.filter(([u]) => u.includes("/admin/products"))).toHaveLength(2)
    );
  });
});
