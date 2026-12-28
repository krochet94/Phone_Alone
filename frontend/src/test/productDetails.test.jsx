import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import axios from "axios";
import ProductDetails from "../components/product/ProductDetails";
import { ratingCounts } from "../components/review/RatingBars";
import { relatedPhones } from "../components/product/related";
import { resetCatalogCache } from "../lib/useCatalog";
import { axeViolations, phone, renderWithProviders } from "./utils";

const specs = { processor: "Tensor G4", memory: 8, storage: 128, display: 6.3, camera: { rear: 48, front: 13 }, os: "Android 15", battery: 5100 };
const pixel = phone({
  _id: "pixel", name: "Pixel 9a", brand: "Google", price: 499, stock: 3, rating: 4.5, numOfReviews: 2, specs,
  description: "A phone.", seller: "PhoneAlone",
  images: [{ public_id: "b", url: "/images/rooms/pixel-back.webp" }, { public_id: "f", url: "/images/rooms/pixel-front.webp" }],
  reviews: [{ _id: "r1", name: "Ana", rating: 5, comment: "Great" }, { _id: "r2", name: "Ben", rating: 4, comment: "Good" }],
});
const catalog = [
  pixel,
  phone({ _id: "pro", name: "Pixel 10 Pro", brand: "Google", price: 999 }),
  phone({ _id: "near", name: "Nothing 3a", brand: "Nothing", price: 450 }),
  phone({ _id: "far", name: "Fold", brand: "Samsung", price: 1999 }),
];

beforeEach(() => {
  resetCatalogCache();
  vi.spyOn(axios, "get").mockImplementation(async (url) =>
    url.includes("/summary") ? { data: { products: catalog } } : { data: { product: pixel } }
  );
});

describe("product page", () => {
  it("shows grouped specs, rating bars, related phones and the 360 button", async () => {
    const { container } = renderWithProviders(<ProductDetails />, {
      route: "/product/pixel", path: "/product/:id", state: { auth: { loading: false } },
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Pixel 9a" })).toBeInTheDocument();
    const battery = screen.getByRole("heading", { name: "Battery" }).closest("section");
    expect(within(battery).getByText("5,100 mAh")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^Charging/ })).not.toBeInTheDocument();
    expect(screen.getByText("In Stock, only 3 left")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "360° view" })).toBeInTheDocument();

    const bars = screen.getAllByRole("listitem").filter((li) => li.textContent.startsWith("5 star"));
    expect(bars[0]).toHaveTextContent("1 review (50%)");

    const related = await screen.findByRole("region", { name: "You might also like" });
    expect(within(related).getAllByRole("link").map((a) => a.textContent)).toEqual(["Pixel 10 Pro", "Nothing 3a"]);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("counts stars and picks related phones", () => {
    expect(ratingCounts([{ rating: 4.6 }, { rating: 1 }, { rating: 0 }])).toEqual({ 5: 1, 4: 0, 3: 0, 2: 0, 1: 2 });
    expect(relatedPhones(pixel, catalog).map((p) => p._id)).toEqual(["pro", "near"]);
    expect(relatedPhones({}, catalog)).toEqual([]);
  });
});
