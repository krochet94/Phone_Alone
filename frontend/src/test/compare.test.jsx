import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { toast } from "sonner";
import Product from "../components/product/Product";
import ComparePage from "../features/compare/ComparePage";
import CompareTray from "../features/compare/CompareTray";
import { clearCompare, compareIds, toggleCompare } from "../features/compare/compareStore";
import { resetCatalogCache } from "../lib/useCatalog";
import { winners } from "../lib/specs";
import { axeViolations, phone, renderWithProviders } from "./utils";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const specs = (extra) => ({ processor: "X", memory: 8, storage: 128, display: 6.1, camera: { rear: 50, front: 12 }, os: "Android", ...extra });
const catalog = [
  phone({ _id: "a", name: "Alpha", price: 300, specs: specs({ battery: 5000 }) }),
  phone({ _id: "b", name: "Beta", price: 900, specs: specs({ battery: 4000, memory: 12 }) }),
  phone({ _id: "c", name: "Gamma", price: 500, specs: specs() }),
  phone({ _id: "d", name: "Delta", price: 700, specs: specs() }),
];

beforeEach(() => {
  clearCompare();
  resetCatalogCache();
  toast.error.mockReset();
  vi.spyOn(axios, "get").mockResolvedValue({ data: { products: catalog } });
});

describe("compare", () => {
  it("toggles from the card and stops at three phones", async () => {
    ["a", "b", "c"].forEach(toggleCompare);
    renderWithProviders(<ul><Product product={catalog[3]} /></ul>);
    await userEvent.click(screen.getByRole("button", { name: "Compare Delta" }));
    expect(compareIds()).toEqual(["a", "b", "c"]);
    expect(toast.error).toHaveBeenCalledWith("You can compare up to 3 phones. Remove one first.");
    toggleCompare("a");
    await userEvent.click(screen.getByRole("button", { name: "Compare Delta" }));
    expect(screen.getByRole("button", { name: "Compare Delta" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows a tray with the picked phones and a compare link", async () => {
    ["a", "b"].forEach(toggleCompare);
    renderWithProviders(<CompareTray />);
    const tray = await screen.findByRole("complementary", { name: "Phones to compare" });
    expect(await within(tray).findByText("Alpha")).toBeInTheDocument();
    expect(within(tray).getByRole("link", { name: "Compare (2)" })).toHaveAttribute("href", "/compare");
    await userEvent.click(within(tray).getByRole("button", { name: "Remove Alpha from compare" }));
    expect(compareIds()).toEqual(["b"]);
  });

  it("compares specs side by side and marks the best values", async () => {
    ["a", "b"].forEach(toggleCompare);
    const { container } = renderWithProviders(<ComparePage />);
    const table = await screen.findByRole("table");
    const price = within(table).getByRole("row", { name: /Price/ });
    expect(within(price).getByText("$300.00").closest("td")).toHaveClass("best");
    const battery = within(table).getByRole("row", { name: /Battery 5,000/ });
    expect(within(battery).getByText("5,000 mAh").closest("td")).toHaveClass("best");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("asks for two phones when fewer are picked", async () => {
    renderWithProviders(<ComparePage />);
    expect(await screen.findByRole("heading", { name: "Pick at least two phones" })).toBeInTheDocument();
  });

  it("finds winners only when values differ", () => {
    expect(winners([1, 3, 3], "high")).toEqual([1, 2]);
    expect(winners([5, 5], "high")).toEqual([]);
    expect(winners([200, undefined, 180], "low")).toEqual([2]);
    expect(winners([1, 2], null)).toEqual([]);
  });
});
