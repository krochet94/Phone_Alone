import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Route } from "react-router";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import AdminLayout from "../components/admin/AdminLayout";
import NewProduct from "../components/admin/NewProduct";
import UpdateProduct from "../components/admin/UpdateProduct";
import { EMPTY_PRODUCT, formFromProduct, productFormData } from "../components/admin/productFormValues";
import { axeViolations, phone, renderWithProviders } from "./utils";

const saved = phone({
  _id: "p9a",
  name: "Pixel 9a",
  brand: "Google",
  price: 499,
  stock: 40,
  seller: "Google Store",
  description: "Small and bright.",
  specs: { processor: "Tensor G4", memory: 8, camera: { rear: 48 } },
  images: [{ url: "/images/p9a.webp" }],
});
const admin = { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } };

describe("product form values", () => {
  it("fills from a product and builds the multipart body", () => {
    const form = formFromProduct(saved);
    expect(form.name).toBe("Pixel 9a");
    expect(form.specs.processor).toBe("Tensor G4");
    expect(form.specs.camera).toEqual({ front: 0, rear: 48 });
    expect(formFromProduct({}).brand).toBe(EMPTY_PRODUCT.brand);
    const data = productFormData(form, ["data:image/png;base64,AAA"]);
    expect(data.get("price")).toBe("499");
    expect(JSON.parse(data.get("specs")).memory).toBe(8);
    expect(data.getAll("images")).toEqual(["data:image/png;base64,AAA"]);
    expect(productFormData(form).getAll("images")).toEqual([]);
  });
});

describe("New and Update product pages", () => {
  beforeEach(() => {
    vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/brands")) return { data: { brands: ["Apple", "Google", "Samsung"] } };
      if (url.includes("/product/p9a")) return { data: { product: saved } };
      if (url.includes("/admin/orders")) return { data: { orders: [], totalAmount: 0 } };
      return { data: { products: [] } };
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const renderAt = (route) =>
    renderWithProviders(null, {
      route,
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/admin/product" element={<NewProduct />} />
          <Route path="/admin/product/:id" element={<UpdateProduct />} />
          <Route path="/admin/products" element={<p>All products</p>} />
        </Route>
      ),
      state: admin,
    });

  it("New Product shows the shared form with the spec fields", async () => {
    const { container } = renderAt("/admin/product");
    expect(await screen.findByRole("heading", { name: "New Product" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Specs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create product" })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("Update Product fills the form and saves the changes", async () => {
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { success: true } });
    const { container } = renderAt("/admin/product/p9a");
    const name = await screen.findByLabelText("Name");
    expect(name).toHaveValue("Pixel 9a");
    expect(screen.getByLabelText("Processor")).toHaveValue("Tensor G4");
    expect(screen.getByRole("img", { name: "Current product picture" })).toHaveAttribute("src", "/images/p9a.webp");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.clear(name);
    await userEvent.type(name, "Pixel 9a Pro");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][0]).toBe("/api/v1/admin/product/p9a");
    expect(put.mock.calls[0][1].get("name")).toBe("Pixel 9a Pro");
    expect(await screen.findByTestId("location")).toHaveTextContent("/admin/products");
  });
});
