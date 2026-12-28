import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import FindPhonePage from "../features/quiz/FindPhonePage";
import { brandOptions, findPhones, isComplete } from "../features/quiz/score";
import { resetCatalogCache } from "../lib/useCatalog";
import { axeViolations, phone, renderWithProviders } from "./utils";

const specs = (extra) => ({ memory: 8, storage: 128, display: 6.7, refresh: 120, weight: 200, battery: 5000, charging: 30, camera: { rear: 50, front: 12 }, ...extra });
const catalog = [
  phone({ _id: "cheap", name: "Budget Max", brand: "Realme", price: 159, rating: 4, specs: specs({ battery: 6000, charging: 45, memory: 4 }) }),
  phone({ _id: "mid", name: "Pixel Mid", brand: "Google", price: 499, rating: 4.5, specs: specs({ display: 6.3, weight: 186, camera: { rear: 48, front: 13 } }) }),
  phone({ _id: "cam", name: "Honor Cam", brand: "Honor", price: 499, rating: 4.2, specs: specs({ camera: { rear: 200, front: 50 }, memory: 12 }) }),
  phone({ _id: "small", name: "Mini SE", brand: "Apple", price: 599, rating: 4.4, specs: specs({ display: 6.1, weight: 167, battery: 4000, refresh: 60 }) }),
  phone({ _id: "fold", name: "Galaxy Z Fold7", brand: "Samsung", price: 1999, rating: 4.6, specs: specs({ display: 8, memory: 12, camera: { rear: 200, front: 10 } }) }),
  phone({ _id: "flip", name: "Galaxy Z Flip7", brand: "Samsung", price: 1099, rating: 4.3, specs: specs({ display: 6.9, weight: 188 }) }),
  phone({ _id: "ultra", name: "Ultra Pro", brand: "Xiaomi", price: 1299, rating: 4.7, specs: specs({ memory: 16, battery: 5400, charging: 90, camera: { rear: 50, front: 32 } }) }),
];
const ids = (results) => results.map((r) => r.product._id);
const any = { budget: "any", size: "any", brand: "any" };

describe("phone finder scoring", () => {
  it("keeps to the budget and ranks by the priority", () => {
    const r = findPhones(catalog, { ...any, budget: "600", priority: "battery" });
    expect(ids(r)[0]).toBe("cheap");
    expect(r.every((x) => !x.overBudget)).toBe(true);
    expect(r[0].reasons).toEqual(["Within your budget", "6,000 mAh battery, 45 W charging"]);
  });

  it("puts the biggest camera first under the camera priority", () => {
    expect(ids(findPhones(catalog, { ...any, budget: "600", priority: "camera" }))[0]).toBe("cam");
  });

  it("puts foldables first and explains how they fold", () => {
    const r = findPhones(catalog, { ...any, priority: "foldable" });
    expect(ids(r).slice(0, 2).sort()).toEqual(["flip", "fold"]);
    expect(r.find((x) => x.product._id === "flip").reasons).toContain("Flips shut to pocket size");
  });

  it("favours small, light phones for compact and the chosen size", () => {
    expect(ids(findPhones(catalog, { ...any, budget: "600", priority: "compact", size: "small" })).slice(0, 2)).toEqual(["small", "mid"]);
  });

  it("boosts the favourite brand", () => {
    const r = findPhones(catalog, { ...any, budget: "600", priority: "speed", brand: "Google" });
    expect(r[0].product._id).toBe("mid");
    expect(r[0].reasons).toContain("Made by Google");
  });

  it("fills in the cheapest over-budget phones when too few fit", () => {
    const r = findPhones(catalog, { ...any, budget: "250", priority: "speed" });
    expect(ids(r)).toEqual(["cheap", "cam", "mid"]); // same price: the better match first
    expect(r.map((x) => x.overBudget)).toEqual([false, true, true]);
  });

  it("keeps matches between 0 and 100 and handles an empty catalog", () => {
    findPhones(catalog, { ...any, priority: "camera" }).forEach((x) => {
      expect(x.match).toBeGreaterThanOrEqual(0);
      expect(x.match).toBeLessThanOrEqual(100);
    });
    expect(findPhones([], { ...any, priority: "camera" })).toEqual([]);
    expect(isComplete({ budget: "any" })).toBe(false);
    expect(brandOptions(catalog).map((o) => o.value).slice(0, 3)).toEqual(["any", "Apple", "Google"]);
  });
});

describe("Find my phone page", () => {
  beforeEach(() => {
    resetCatalogCache();
    vi.spyOn(axios, "get").mockResolvedValue({ data: { products: catalog } });
  });

  it("asks four questions and shows three matches", async () => {
    const { container } = renderWithProviders(<FindPhonePage />, { route: "/find" });
    expect(await screen.findByText("Question 1 of 4")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    const next = () => screen.getByRole("button", { name: /Next|Show my matches/ });
    expect(next()).toBeDisabled();
    await userEvent.click(screen.getByLabelText(/Under \$600/));
    await userEvent.click(next());
    await userEvent.click(screen.getByLabelText(/Battery/));
    await userEvent.click(next());
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText(/Battery/)).toBeChecked();
    await userEvent.click(next());
    await userEvent.click(screen.getByLabelText(/Any size/));
    await userEvent.click(next());
    await userEvent.click(screen.getByLabelText(/No preference/));
    await userEvent.click(screen.getByRole("button", { name: "Show my matches" }));

    expect(screen.getByRole("heading", { name: "Your best matches" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").filter((li) => li.className === "quiz-result")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Budget Max" })).toHaveAttribute("href", "/product/cheap");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
  });

  it("opens straight on the results from a shared link", async () => {
    renderWithProviders(<FindPhonePage />, { route: "/find?budget=any&priority=foldable&size=any&brand=any" });
    expect(await screen.findByRole("link", { name: "Galaxy Z Fold7" })).toBeInTheDocument();
  });
});
