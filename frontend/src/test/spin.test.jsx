import React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SpinViewer from "../features/spin/SpinViewer";
import { framePosition, hasSpin, spinUrl, wrapFrame } from "../features/spin/spin";
import { axeViolations, phone, renderWithProviders } from "./utils";

const pixel = phone({ _id: "google-pixel-9a", name: "Pixel 9a", images: [{ url: "/images/rooms/google-pixel-9a-back.webp" }] });

// jsdom never loads images: settle each new Image() on the next tick.
let outcome = "load";
const RealImage = globalThis.Image;
beforeEach(() => {
  outcome = "load";
  globalThis.Image = class {
    set src(v) {
      this._src = v;
      setTimeout(() => (outcome === "load" ? this.onload?.() : this.onerror?.()), 0);
    }
  };
});
afterEach(() => {
  globalThis.Image = RealImage;
});

describe("360 viewer helpers", () => {
  it("only offers the view for seeded phones", () => {
    expect(hasSpin(pixel)).toBe(true);
    expect(hasSpin(phone({ images: [{ url: "https://res.cloudinary.com/x.jpg" }] }))).toBe(false);
    expect(hasSpin(phone({ images: [] }))).toBe(false);
  });

  it("wraps frames and maps them onto the strip", () => {
    expect(wrapFrame(12)).toBe(0);
    expect(wrapFrame(-1)).toBe(11);
    expect(framePosition(0)).toBe("0% 0");
    expect(framePosition(11)).toBe("100% 0");
    expect(spinUrl("a b")).toBe("/images/spin/a%20b.webp");
  });
});

describe("SpinViewer", () => {
  it("loads the strip on open and turns with keys, buttons and drag", async () => {
    renderWithProviders(<SpinViewer product={pixel} />);
    await userEvent.click(screen.getByRole("button", { name: "360° view" }));
    const stage = await screen.findByRole("slider", { name: "Turn Pixel 9a" });
    expect(stage.style.backgroundImage).toContain("/images/spin/google-pixel-9a.webp");
    expect(stage).toHaveAttribute("aria-valuetext", "0 degrees");

    stage.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(stage).toHaveAttribute("aria-valuenow", "60");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(stage).toHaveAttribute("aria-valuenow", "330");
    await userEvent.click(screen.getByRole("button", { name: "Turn right" }));
    expect(stage).toHaveAttribute("aria-valuenow", "0");

    fireEvent.pointerDown(stage, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(stage, { clientX: 172, pointerId: 1 });
    fireEvent.pointerUp(stage, { pointerId: 1 });
    expect(stage).toHaveAttribute("aria-valuenow", "90");
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("says so when the strip is missing", async () => {
    outcome = "error";
    renderWithProviders(<SpinViewer product={pixel} />);
    await userEvent.click(screen.getByRole("button", { name: "360° view" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("could not be loaded");
  });
});
