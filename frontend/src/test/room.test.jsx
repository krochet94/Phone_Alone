import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Product from "../components/product/Product";
import { roomStyle, textOn } from "../lib/room";
import { axeViolations } from "./utils";

const phone = {
  _id: "p1",
  name: "Vivo X70",
  brand: "Vivo",
  price: 640,
  rating: 4,
  numOfReviews: 1,
  images: [{ public_id: "rooms/vivo-x70-back", url: "/images/rooms/vivo-x70-back.webp" }],
  room: { wall: "#F0C24B", floor: "#C8932A" },
};

describe("room colours", () => {
  it("picks text that reaches AA contrast on the floor colour", () => {
    expect(textOn("#211A33")).toBe("#fff");
    expect(textOn("#5E1A26")).toBe("#fff");
    expect(textOn("#C8932A")).toBe("#211A33"); // butter floor is too light for white
    expect(textOn("#BE6A80")).toBe("#211A33");
  });

  it("falls back to the default room for admin-added phones", () => {
    expect(roomStyle({ name: "No room" })).toEqual({
      "--wall": "#3A3052",
      "--floor": "#211A33",
      "--on-floor": "#fff",
    });
    expect(roomStyle({ room: { wall: "red", floor: "url(x)" } })["--wall"]).toBe("#3A3052");
  });
});

describe("Product room card", () => {
  it("is one link named after the phone, in its own room colours", async () => {
    const { container } = render(
      <MemoryRouter>
        <ul>
          <Product product={phone} />
        </ul>
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Vivo X70" })).toHaveAttribute("href", "/product/p1");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    const room = container.querySelector(".room");
    expect(room.style.getPropertyValue("--wall")).toBe("#F0C24B");
    expect(room.style.getPropertyValue("--on-floor")).toBe("#211A33");
    expect(await axeViolations(container)).toEqual([]);
  });
});
