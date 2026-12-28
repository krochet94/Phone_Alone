import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Home from "../components/Home";
import { axeViolations, phone, renderWithProviders } from "./utils";

const catalog = {
  success: true,
  productCount: 2,
  filteredProductCount: 2,
  resPerPage: 8,
  brands: ["Samsung", "Apple"],
  products: [phone(), phone({ _id: "p2", name: "iPhone SE", brand: "Apple", price: 429, rating: 4, numOfReviews: 1 })],
};

const mockCatalog = (data = catalog) => vi.spyOn(axios, "get").mockResolvedValue({ data });
const lastUrl = () => axios.get.mock.calls.at(-1)[0];

describe("Home catalog", () => {
  it("lists products as cards that link to their page", async () => {
    mockCatalog();
    renderWithProviders(<Home />);

    const list = await screen.findByRole("list", { name: "" });
    const cards = within(list).getAllByRole("listitem");
    expect(cards).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Galaxy S21" })).toHaveAttribute("href", "/product/p1");
    expect(screen.getByText("$429.00")).toBeInTheDocument();
    expect(screen.getByText("2 found")).toBeInTheDocument();
  });

  it("offers the brands the API returns, not a hard-coded list", async () => {
    mockCatalog();
    renderWithProviders(<Home />);
    await screen.findByRole("link", { name: "Galaxy S21" });

    const brand = screen.getByLabelText("Brand");
    expect(within(brand).getAllByRole("option").map((o) => o.textContent)).toEqual([
      "All brands",
      "Samsung",
      "Apple",
    ]);

    await userEvent.selectOptions(brand, "Apple");
    expect(lastUrl()).toContain("&brand=Apple&");
  });

  it("filters by the 0-5 star rating the API stores", async () => {
    mockCatalog();
    renderWithProviders(<Home />);
    await screen.findByRole("link", { name: "Galaxy S21" });

    await userEvent.selectOptions(screen.getByLabelText("Minimum rating"), "4+ stars");
    expect(lastUrl()).toContain("rating[gte]=4&");
  });

  it("searches by the keyword in the URL", async () => {
    mockCatalog();
    renderWithProviders(<Home />, { route: "/search/galaxy", path: "/search/:keyword" });

    expect(await screen.findByRole("heading", { name: /results for .galaxy./i })).toBeInTheDocument();
    expect(lastUrl()).toContain("keyword=galaxy");
  });

  it("explains an empty result and lets the shopper clear filters", async () => {
    mockCatalog({ ...catalog, filteredProductCount: 0, products: [] });
    renderWithProviders(<Home />);
    await screen.findByText("No phones match these filters.");

    await userEvent.selectOptions(screen.getByLabelText("Minimum memory (RAM)"), "8 GB+");
    await userEvent.click(await screen.findByRole("button", { name: "Clear filters" }));
    expect(screen.getByLabelText("Minimum memory (RAM)")).toHaveValue("0");
  });

  it("has no detectable accessibility violations", async () => {
    mockCatalog();
    const { container } = renderWithProviders(<Home />);
    await screen.findByRole("link", { name: "Galaxy S21" });
    expect(await axeViolations(container)).toEqual([]);
  });

  it("sorts and applies quick presets", async () => {
    mockCatalog();
    renderWithProviders(<Home />);
    await screen.findByRole("link", { name: "Galaxy S21" });

    await userEvent.selectOptions(screen.getByLabelText("Sort by"), "Price: low to high");
    expect(lastUrl()).toContain("&sort=price-asc");

    const foldables = screen.getByRole("button", { name: "Foldables" });
    await userEvent.click(foldables);
    expect(foldables).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Foldables and flips only")).toBeChecked();
    expect(lastUrl()).toContain("&foldable=1");

    await userEvent.click(screen.getByRole("button", { name: "Big battery" }));
    expect(foldables).toHaveAttribute("aria-pressed", "false");
    expect(lastUrl()).toContain("specs.battery[gte]=5500");
    expect(lastUrl()).not.toContain("foldable");
  });

  it("labels cards with stock and rating badges", async () => {
    mockCatalog({
      ...catalog,
      products: [phone({ stock: 3, rating: 4.8, numOfReviews: 5 }), phone({ _id: "p2", name: "Gone", stock: 0 })],
    });
    renderWithProviders(<Home />);
    expect(await screen.findByText("Only 3 left")).toBeInTheDocument();
    expect(screen.getByText("Top rated", { selector: ".room-badge" })).toBeInTheDocument();
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
  });

  it("shows placeholder cards while loading", () => {
    vi.spyOn(axios, "get").mockReturnValue(new Promise(() => {}));
    renderWithProviders(<Home />);
    expect(screen.getByText("Loading phones")).toHaveAttribute("role", "status");
  });
});
