import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { toast } from "sonner";
import Product from "../components/product/Product";
import Header from "../components/layouts/Header";
import WishlistPage from "../features/wishlist/WishlistPage";
import { axeViolations, phone, renderWithProviders } from "./utils";

vi.mock("sonner", () => {
  const toast = vi.fn();
  toast.error = vi.fn();
  toast.success = vi.fn();
  return { toast };
});

const alpha = phone({ _id: "a", name: "Alpha", price: 300, stock: 4 });
const beta = phone({ _id: "b", name: "Beta", price: 900, stock: 0 });
const user = { _id: "u1", name: "Ana", role: "user" };
const signedIn = (wishlist = {}) => ({
  auth: { loading: false, isAuthenticated: true, user },
  wishlist: { ids: [], products: [], loaded: true, error: null, ...wishlist },
});

beforeEach(() => {
  vi.restoreAllMocks();
  toast.mockReset();
  toast.error.mockReset();
  toast.success.mockReset();
});

describe("wishlist", () => {
  it("asks guests to log in instead of saving", async () => {
    const put = vi.spyOn(axios, "put");
    renderWithProviders(<ul><Product product={alpha} /></ul>, { state: { auth: { loading: false } } });
    await userEvent.click(screen.getByRole("button", { name: "Save Alpha" }));
    expect(put).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith("Log in to save phones to your wishlist", expect.objectContaining({ action: expect.any(Object) }));
  });

  it("saves a phone from the card and fills the heart", async () => {
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { ids: ["a"], products: [alpha] } });
    const { store } = renderWithProviders(<ul><Product product={alpha} /></ul>, { state: signedIn() });
    const heart = screen.getByRole("button", { name: "Save Alpha" });
    await userEvent.click(heart);
    expect(put).toHaveBeenCalledWith("/api/v1/me/wishlist/a");
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(store.getState().wishlist.ids).toEqual(["a"]);
  });

  it("puts the heart back when the save fails", async () => {
    vi.spyOn(axios, "put").mockRejectedValue({ response: { status: 403, data: { message: "Not for demo" } } });
    const { store } = renderWithProviders(<ul><Product product={alpha} /></ul>, { state: signedIn() });
    await userEvent.click(screen.getByRole("button", { name: "Save Alpha" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Not for demo"));
    expect(store.getState().wishlist.ids).toEqual([]);
  });

  it("shows the saved count in the header", () => {
    renderWithProviders(<Header />, { state: { ...signedIn({ ids: ["a", "b"] }), cart: { cartItems: [], shippingInfo: {} } } });
    expect(screen.getByRole("link", { name: "Wishlist, 2 saved phones" })).toHaveAttribute("href", "/wishlist");
  });

  it("lists saved phones and moves one to the cart", async () => {
    vi.spyOn(axios, "get").mockResolvedValue({ data: { product: { ...alpha, images: [{ url: "/a.webp" }] } } });
    vi.spyOn(axios, "delete").mockResolvedValue({ data: { ids: ["b"], products: [beta] } });
    const { store, container } = renderWithProviders(<WishlistPage />, {
      state: signedIn({ ids: ["a", "b"], products: [alpha, beta] }),
    });
    expect(screen.getByText("2 saved phones")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Move to cart: Beta" })).toBeDisabled();
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Move to cart: Alpha" }));
    await waitFor(() => expect(store.getState().wishlist.ids).toEqual(["b"]));
    expect(store.getState().cart.cartItems).toEqual([expect.objectContaining({ product: "a", quantity: 1 })]);
    expect(toast.success).toHaveBeenCalledWith("Alpha moved to your cart");
  });

  it("shows an empty state with nothing saved", () => {
    renderWithProviders(<WishlistPage />, { state: signedIn() });
    expect(screen.getByRole("heading", { name: "No saved phones yet" })).toBeInTheDocument();
  });
});
